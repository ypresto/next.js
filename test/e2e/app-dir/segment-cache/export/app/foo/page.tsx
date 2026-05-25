import { Suspense } from 'react'
import { FooClient } from './client'

export default function FooPage() {
  return (
    <Suspense>
      <FooClient />
    </Suspense>
  )
}
