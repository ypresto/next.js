import { Suspense } from 'react'

import { SearchParamControls } from '../components/search-param-controls'

export default function Page() {
  return (
    <Suspense>
      <SearchParamControls label="Foo page" />
    </Suspense>
  )
}
