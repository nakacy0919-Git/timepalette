import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // ←★これが絶対に必要です！
import App from './App.jsx'
import {UiLanguageProvider} from './i18n/UiLanguage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UiLanguageProvider><App /></UiLanguageProvider>
  </StrictMode>,
)