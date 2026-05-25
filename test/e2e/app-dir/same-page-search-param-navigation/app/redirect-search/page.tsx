import { Suspense } from 'react'

import { SearchParamControls } from '../components/search-param-controls'

export default function Page() {
  return (
    <Suspense>
      <p>Redirect search page</p>
      <SearchParamControls label="Redirect search page" />
    </Suspense>
  )
}
