'use client'

import { useRouter } from 'next/navigation'

export function PageBClient() {
  const router = useRouter()

  return (
    <>
      <div id="page-b">Page B</div>
      <button
        id="router-replace-page-a"
        onClick={() => router.replace('/page-a')}
      >
        Replace page A
      </button>
    </>
  )
}
