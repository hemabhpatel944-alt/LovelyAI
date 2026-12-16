import { createRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import { HashRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito-sans'
import '@fontsource-variable/jetbrains-mono'
import './styles/base.css'
import App from './App'

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {
    // The app can still run online when service workers are blocked.
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </HashRouter>
  </StrictMode>,
)
