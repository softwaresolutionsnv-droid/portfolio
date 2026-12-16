import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted faces (no third-party origins on the critical path), both as one variable file.
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '@fontsource-variable/martian-mono/wght.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
