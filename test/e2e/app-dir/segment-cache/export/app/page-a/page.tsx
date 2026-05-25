import { Suspense } from 'react'
import { PageAClient } from './client'

export default function PageAPage() {
  return (
    <Suspense>
      <PageAClient />
    </Suspense>
  )
}
