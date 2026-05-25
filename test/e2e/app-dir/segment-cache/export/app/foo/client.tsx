'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export function FooClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const bar = searchParams.get('bar') ?? ''

  function replaceBar(bar: string) {
    const url = new URL(window.location.href)
    url.searchParams.set('bar', bar)
    router.replace(url.toString())
  }

  return (
    <>
      <div id="foo-page">Foo page</div>
      <div id="foo-bar" data-bar={bar}>
        {bar}
      </div>
      <button id="replace-bar-bbb" onClick={() => replaceBar('bbb')}>
        Replace bar
      </button>
    </>
  )
}
