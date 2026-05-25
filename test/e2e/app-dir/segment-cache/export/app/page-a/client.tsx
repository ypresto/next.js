'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export function PageAClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const search = searchParams.toString()

  return (
    <>
      <div id="page-a">Page A</div>
      <div id="page-a-search-params" data-search-params={search}>
        {search}
      </div>
      <button id="router-push-page-b" onClick={() => router.push('/page-b')}>
        Push page B
      </button>
    </>
  )
}
