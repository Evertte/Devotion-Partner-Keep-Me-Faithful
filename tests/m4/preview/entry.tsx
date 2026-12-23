import { createRoot } from 'react-dom/client'
import { Welcome } from 'src/features/journey/Welcome'
createRoot(document.getElementById('app')!).render(
  <Welcome id="ama" offline={false} begin={() => {}} back={() => {}} />,
)
