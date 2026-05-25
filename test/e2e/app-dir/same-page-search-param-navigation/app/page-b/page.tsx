'use client'

import { Suspense, useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

function PageBContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [locationHref, setLocationHref] = useState('')

  useEffect(() => {
    setLocationHref(window.location.href)
  }, [])

  return (
    <>
      <p id="page-label">Page B</p>
      <p id="pathname-value">{pathname}</p>
      <p id="search-param-value">{searchParams.toString() || '(empty)'}</p>
      <p id="location-href-value">{locationHref}</p>
      <button id="btn-replace-to-a" onClick={() => router.replace('/page-a')}>
        router.replace('/page-a')
      </button>
    </>
  )
}

export default function Page() {
  return (
    <Suspense>
      <PageBContent />
    </Suspense>
  )
}
