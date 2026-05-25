import path from 'path'
import type * as Playwright from 'playwright'
import { FileRef, isNextStart, nextTestSetup } from 'e2e-utils'
import { createRouterAct } from 'router-act'
import { createReadStream } from 'fs'
import fs from 'fs-extra'
import { createServer } from 'http'
import type { Server } from 'http'
import { retry, stopApp } from 'next-test-utils'

const sharedAppDir = path.join(__dirname, 'app')
const sharedNextConfig = path.join(__dirname, 'next.config.js')

function createNextConfig(prefetchInlining: boolean | undefined) {
  if (prefetchInlining === undefined) {
    return new FileRef(sharedNextConfig)
  }

  const experimental = `
  experimental: {
    prefetchInlining: ${prefetchInlining},
  },`

  return `/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',${experimental}
}

module.exports = nextConfig
`
}

async function startStaticExportServer(dir: string) {
  const app = createServer(async (req, res) => {
    const requestUrl = new URL(req.url ?? '/', 'http://localhost')

    if (
      requestUrl.pathname === '/redirect-search' &&
      requestUrl.search === ''
    ) {
      res.writeHead(302, { Location: '/redirect-search?bar=server' })
      res.end()
      return
    }

    if (requestUrl.pathname.startsWith('/rewrite-search')) {
      res.setHeader('x-nextjs-rewritten-query', 'bar=server')
    }

    const pathname = requestUrl.pathname
    const pathnameWithoutLeadingSlash = path.posix
      .normalize(pathname)
      .replace(/^\/+/, '')

    const candidates =
      pathnameWithoutLeadingSlash === ''
        ? ['index.html']
        : path.extname(pathnameWithoutLeadingSlash) !== ''
          ? [pathnameWithoutLeadingSlash]
          : [
              `${pathnameWithoutLeadingSlash}.html`,
              path.join(pathnameWithoutLeadingSlash, 'index.html'),
            ]

    for (const candidate of candidates) {
      const filePath = path.join(dir, candidate)
      if (
        (await fs.pathExists(filePath)) &&
        (await fs.stat(filePath)).isFile()
      ) {
        if (req.method === 'HEAD') {
          res.end()
        } else {
          createReadStream(filePath).pipe(res)
        }
        return
      }
    }

    res.statusCode = 404
    if (req.method === 'HEAD') {
      res.end()
    } else {
      createReadStream(path.join(dir, '404.html')).pipe(res)
    }
  })

  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve))
  const address = app.address()
  if (address === null || typeof address === 'string') {
    throw new Error('Expected static export server to listen on a TCP port')
  }
  return { app, port: address.port }
}

async function expectPathAndSearch(browser, expected: string) {
  await retry(async () => {
    expect(
      await browser.eval(
        () => window.location.pathname + window.location.search
      )
    ).toBe(expected)
  })
}

async function expectSearchParam(browser, expected: string) {
  await retry(async () => {
    expect(
      await browser.eval(() =>
        document.getElementById('search-param-value')?.getAttribute('data-bar')
      )
    ).toBe(expected)
  })
}

async function expectIssue92187SearchParams(
  browser,
  expected: { foo: string; test: string }
) {
  await retry(async () => {
    expect(
      await browser.eval(() => {
        const element = document.getElementById('search-param-value')
        return {
          foo: element?.getAttribute('data-foo'),
          test: element?.getAttribute('data-test'),
        }
      })
    ).toEqual(expected)
  })
}

async function prefetchRoute(
  browser,
  page: Playwright.Page,
  act: ReturnType<typeof createRouterAct>,
  href: string
) {
  const routerRequestUrls: string[] = []
  const onRequest = (request: Playwright.Request) => {
    const headers = request.headers()
    if (headers.rsc !== undefined || headers['next-action'] !== undefined) {
      routerRequestUrls.push(request.url())
    }
  }
  page.on('request', onRequest)
  try {
    await act(async () => {
      const linkToggle = await browser.elementByCss(
        `[data-link-accordion="${href}"]`
      )
      await linkToggle.click()
    })
  } finally {
    page.off('request', onRequest)
  }

  expect(
    routerRequestUrls.some((requestUrl) => {
      const pathname = new URL(requestUrl).pathname
      return pathname === href || pathname.startsWith(`${href}/`)
    })
  ).toBe(true)
}

if (!isNextStart) {
  describe('same-page-search-param-navigation', () => {
    test('static export test should not run during dev test run', () => {})
  })
} else {
  describe.each([
    {
      name: 'prefetchInlining default',
      prefetchInlining: undefined,
    },
    {
      name: 'prefetchInlining disabled',
      prefetchInlining: false,
    },
  ])('same-page-search-param-navigation ($name)', ({ prefetchInlining }) => {
    const { next } = nextTestSetup({
      files: {
        app: new FileRef(sharedAppDir),
        'next.config.js': createNextConfig(prefetchInlining),
      },
      skipStart: true,
    })
    let appPort: number
    let server: Server

    beforeAll(async () => {
      await next.build()

      const staticExportServer = await startStaticExportServer(
        path.join(next.testDir, 'out')
      )
      server = staticExportServer.app
      appPort = staticExportServer.port
    })

    afterAll(async () => {
      if (server) {
        stopApp(server)
      }
    })

    it('updates the URL and useSearchParams after replace from an initial search', async () => {
      let act!: ReturnType<typeof createRouterAct>
      let page!: Playwright.Page
      const browser = await next.browser('/prefetch/foo?bar=aaa', {
        baseUrl: appPort,
        beforePageLoad(p: Playwright.Page) {
          page = p
          act = createRouterAct(p)
        },
      })

      await expectPathAndSearch(browser, '/prefetch/foo?bar=aaa')
      await expectSearchParam(browser, 'aaa')

      await prefetchRoute(browser, page, act, '/prefetch/foo')
      await browser.elementById('replace-bbb').click()

      await expectPathAndSearch(browser, '/prefetch/foo?bar=bbb')
      await expectSearchParam(browser, 'bbb')
    })

    it('updates the URL and useSearchParams after push from an initial search', async () => {
      let act!: ReturnType<typeof createRouterAct>
      let page!: Playwright.Page
      const browser = await next.browser('/prefetch/foo?bar=aaa', {
        baseUrl: appPort,
        beforePageLoad(p: Playwright.Page) {
          page = p
          act = createRouterAct(p)
        },
      })

      await expectPathAndSearch(browser, '/prefetch/foo?bar=aaa')
      await expectSearchParam(browser, 'aaa')

      await prefetchRoute(browser, page, act, '/prefetch/foo')
      await browser.elementById('push-bbb').click()

      await expectPathAndSearch(browser, '/prefetch/foo?bar=bbb')
      await expectSearchParam(browser, 'bbb')
    })

    it('adds search params from an initially searchless URL', async () => {
      let act!: ReturnType<typeof createRouterAct>
      let page!: Playwright.Page
      const browser = await next.browser('/prefetch/foo', {
        baseUrl: appPort,
        beforePageLoad(p: Playwright.Page) {
          page = p
          act = createRouterAct(p)
        },
      })

      await expectPathAndSearch(browser, '/prefetch/foo')
      await expectSearchParam(browser, '')

      await prefetchRoute(browser, page, act, '/prefetch/foo')
      await browser.elementById('replace-bbb').click()

      await expectPathAndSearch(browser, '/prefetch/foo?bar=bbb')
      await expectSearchParam(browser, 'bbb')
    })

    it('does not reuse a real redirect entry for a different requested search', async () => {
      let act!: ReturnType<typeof createRouterAct>
      let page!: Playwright.Page
      const browser = await next.browser('/', {
        baseUrl: appPort,
        beforePageLoad(p: Playwright.Page) {
          page = p
          act = createRouterAct(p)
        },
      })

      await prefetchRoute(browser, page, act, '/redirect-search')
      await browser.elementById('push-redirect-search-client').click()

      await expectPathAndSearch(browser, '/redirect-search?bar=client')
      await expectSearchParam(browser, 'client')
    })

    it('keeps requested canonical search when only rendered search is rewritten', async () => {
      let act!: ReturnType<typeof createRouterAct>
      let page!: Playwright.Page
      const browser = await next.browser('/', {
        baseUrl: appPort,
        beforePageLoad(p: Playwright.Page) {
          page = p
          act = createRouterAct(p)
        },
      })

      await prefetchRoute(browser, page, act, '/rewrite-search')
      await browser.elementById('push-rewrite-search-client').click()

      await expectPathAndSearch(browser, '/rewrite-search?bar=client')
      await expectSearchParam(browser, 'client')
    })

    it('updates a same-page replace without an extra Link prefetch', async () => {
      const browser = await next.browser('/foo?bar=aaa', {
        baseUrl: appPort,
      })

      await expectPathAndSearch(browser, '/foo?bar=aaa')
      await expectSearchParam(browser, 'aaa')

      await browser.elementById('replace-bbb').click()

      await expectPathAndSearch(browser, '/foo?bar=bbb')
      await expectSearchParam(browser, 'bbb')
    })

    it('does not restore stale search params when replacing to a previously visited static route', async () => {
      const browser = await next.browser('/page-a?foo=bar&test=true', {
        baseUrl: appPort,
      })

      await expectPathAndSearch(browser, '/page-a?foo=bar&test=true')
      await expectIssue92187SearchParams(browser, {
        foo: 'bar',
        test: 'true',
      })

      await browser.elementById('btn-push-path').click()
      await expectPathAndSearch(browser, '/page-b')

      await browser.elementById('btn-replace-to-a').click()
      await expectPathAndSearch(browser, '/page-a')
      await expectIssue92187SearchParams(browser, {
        foo: '',
        test: '',
      })
    })
  })
}
