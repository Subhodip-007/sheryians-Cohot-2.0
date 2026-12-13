import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './shared/styles/index.scss'
import { AuthProvider } from './feature/Auth/context/AuthContext.jsx';
import App from './app/App.jsx';
import { BrowserRouter } from 'react-router-dom';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      
    </AuthProvider>
  </StrictMode>,
)
