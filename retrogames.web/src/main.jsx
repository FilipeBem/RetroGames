import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
import App from './App.jsx'
import { AutenticacaoProvider } from './contexts/AutenticacaoProvider.jsx'
import { CarrinhoProvider } from './contexts/CarrinhoProvider.jsx'

// Desenvolvimento (npm run dev): BrowserRouter, com endereços normais (/jogos/3).
// Versão web compilada (npm run build): HashRouter (/#/jogos/3), para funcionar servida de qualquer pasta
// e dar F5 em qualquer tela sem o servidor precisar conhecer as rotas do React.
const Roteador = import.meta.env.PROD ? HashRouter : BrowserRouter

// Roteador > AutenticacaoProvider > CarrinhoProvider > App
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Roteador>
      <AutenticacaoProvider>
        <CarrinhoProvider>
          <App />
        </CarrinhoProvider>
      </AutenticacaoProvider>
    </Roteador>
  </StrictMode>,
)
