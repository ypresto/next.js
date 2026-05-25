'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export function SearchParamControls({ label }: { label: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const bar = searchParams.get('bar') ?? ''

  function navigate(method: 'push' | 'replace', nextBar: string) {
    const url = new URL(window.location.href)
    url.searchParams.set('bar', nextBar)
    router[method](url.toString())
  }

  return (
    <>
      <p id="page-label">{label}</p>
      <p id="search-param-value" data-bar={bar}>
        {bar}
      </p>
      <button id="replace-bbb" onClick={() => navigate('replace', 'bbb')}>
        replace bbb
      </button>
      <button id="push-bbb" onClick={() => navigate('push', 'bbb')}>
        push bbb
      </button>
    </>
  )
}
