import { Suspense } from 'react'

import { LinkAccordion } from '../../components/link-accordion'
import { SearchParamControls } from '../../components/search-param-controls'

export default function Page() {
  return (
    <Suspense>
      <p>Prefetch foo page</p>
      <LinkAccordion href="/prefetch/foo">Prefetch foo</LinkAccordion>
      <SearchParamControls label="Prefetch foo page" />
    </Suspense>
  )
}
