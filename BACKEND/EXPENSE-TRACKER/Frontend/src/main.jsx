import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './shared/styles/index.scss'
import App from './App.jsx'
import { AuthProvider } from './feature/Auth/context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
        <App />
    </AuthProvider>
  </StrictMode>,
)
