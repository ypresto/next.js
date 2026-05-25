import { Suspense } from 'react'

import { SearchParamControls } from '../components/search-param-controls'

export default function Page() {
  return (
    <Suspense>
      <p>Rewrite search page</p>
      <SearchParamControls label="Rewrite search page" />
    </Suspense>
  )
}
