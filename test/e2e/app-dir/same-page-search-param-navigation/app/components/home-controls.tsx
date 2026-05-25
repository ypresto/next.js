'use client'

import { useRouter } from 'next/navigation'
import { LinkAccordion } from './link-accordion'

export function HomeControls() {
  const router = useRouter()

  function push(href: string) {
    router.push(new URL(href, window.location.href).toString())
  }

  return (
    <>
      <p>Home page</p>
      <ul>
        <li>
          <LinkAccordion href="/redirect-search">Redirect search</LinkAccordion>
        </li>
        <li>
          <LinkAccordion href="/rewrite-search">Rewrite search</LinkAccordion>
        </li>
      </ul>
      <button
        id="push-redirect-search-client"
        onClick={() => push('/redirect-search?bar=client')}
      >
        push redirect client
      </button>
      <button
        id="push-rewrite-search-client"
        onClick={() => push('/rewrite-search?bar=client')}
      >
        push rewrite client
      </button>
    </>
  )
}
