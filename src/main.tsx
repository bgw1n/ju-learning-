import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { bootStorage, exportAll, importAll } from './lib/storage'

bootStorage()
;(window as unknown as { __juBackup: { exportAll: typeof exportAll; importAll: typeof importAll } }).__juBackup = { exportAll, importAll }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
