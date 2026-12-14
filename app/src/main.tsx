import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { iniciar } from './lib/store'
import './index.css'

iniciar()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
