import './closeOutside'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import App from './App'
import { CureProvider } from './context/CureContext'
import './index.css'
ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <CureProvider>
        <App />
      </CureProvider>
    </MotionConfig>
  </BrowserRouter>
)
