import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Before the app, so Android's one-time install event is caught before React renders.
import './lib/install.ts'
import App from './App.tsx'

const root = document.getElementById('root')
if (!root) throw new Error('index.html is missing #root')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
