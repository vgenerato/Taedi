import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource-variable/nunito'
import '@fontsource-variable/dm-sans'
import App from './App.tsx'
import { requestPersistence } from './lib/storage.ts'
import './index.css'

/* Service worker: guarda o app para uso offline e troca de versão sozinho. */
registerSW({ immediate: true })
requestPersistence()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
