import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Reset only reloads so opening a shared section or project still works.
if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  const restoration = history.scrollRestoration
  history.scrollRestoration = 'manual'
  const home = new URL(location.href)
  home.searchParams.delete('work')
  home.hash = 'home'
  history.replaceState(null, '', home)
  window.scrollTo({ top: 0, behavior: 'instant' })
  window.addEventListener('pageshow', () => {
    history.scrollRestoration = restoration
  }, { once: true })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Analytics />
    <SpeedInsights />
  </StrictMode>,
)
