'use client'

import { Suspense, useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

function PageAContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [locationHref, setLocationHref] = useState('')

  useEffect(() => {
    setLocationHref(window.location.href)
  }, [])

  return (
    <>
      <p id="page-label">Page A</p>
      <p id="pathname-value">{pathname}</p>
      <p
        id="search-param-value"
        data-foo={searchParams.get('foo') ?? ''}
        data-test={searchParams.get('test') ?? ''}
      >
        {searchParams.toString() || '(empty)'}
      </p>
      <p id="location-href-value">{locationHref}</p>
      <button id="btn-push-path" onClick={() => router.push('/page-b')}>
        router.push('/page-b')
      </button>
    </>
  )
}

export default function Page() {
  return (
    <Suspense>
      <PageAContent />
    </Suspense>
  )
}
