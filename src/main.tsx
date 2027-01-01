import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { bootStorage, exportAll, importAll } from './lib/storage'
import { loadManifests, speechDebug } from './lib/speech'

bootStorage()
void loadManifests()
;(window as unknown as { __juBackup: { exportAll: typeof exportAll; importAll: typeof importAll } }).__juBackup = { exportAll, importAll }
;(window as unknown as { __juSpeech: typeof speechDebug }).__juSpeech = speechDebug

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
