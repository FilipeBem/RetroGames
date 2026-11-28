import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao'
import { useCarrinho } from '../hooks/useCarrinho'
import Logo from './Logo'

function IconeCarrinho() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="9" cy="20" r="1.6" />
      <circle cx="18" cy="20" r="1.6" />
      <path d="M2 3h3l2.4 11.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7H6" />
    </svg>
  )
}

function Layout() {
  const { estaAutenticado, ehAdministrador, usuario, sair } = useAutenticacao()
  const { totalItens } = useCarrinho()
  const navegar = useNavigate()
  const local = useLocation()

  const [menuAberto, setMenuAberto] = useState(false)
  const [adminAberto, setAdminAberto] = useState(false)
  const adminRef = useRef(null)

  // Trocar de página fecha o menu (no celular ele fica aberto depois do clique).
  useEffect(() => {
    setMenuAberto(false)
    setAdminAberto(false)
  }, [local.pathname])

  // Fecha o menu Administração com Esc ou clicando fora.
  useEffect(() => {
    if (!adminAberto) return undefined
    const fora = (e) => {
      if (adminRef.current && !adminRef.current.contains(e.target)) setAdminAberto(false)
    }
    const esc = (e) => {
      if (e.key === 'Escape') setAdminAberto(false)
    }
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', fora)
      document.removeEventListener('keydown', esc)
    }
  }, [adminAberto])

  const aoSair = async () => {
    await sair()
    navegar('/')
  }

  const primeiroNome = usuario?.nome?.split(' ')[0]

  return (
    <div className="d-flex flex-column min-vh-100">
      <a className="pular-conteudo" href="#conteudo">Ir para o conteúdo</a>

      <nav className="navbar navbar-expand-md rg-navbar" data-bs-theme="dark" aria-label="Menu principal">
        <div className="container">
          <Link className="navbar-brand me-4 py-1" to="/" aria-label="RetroGames, ir para o catálogo">
            <Logo />
          </Link>
          <button
            className="navbar-toggler border-2"
            type="button"
            aria-controls="menuPrincipal"
            aria-expanded={menuAberto}
            aria-label="Abrir ou fechar o menu"
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${menuAberto ? 'show' : ''}`} id="menuPrincipal">
            <ul className="navbar-nav me-auto align-items-md-center">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end>Catálogo</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-2" to="/carrinho">
                  <IconeCarrinho />
                  <span>Carrinho</span>
                  <span
                    className="rg-badge-carrinho"
                    aria-label={`${totalItens} ${totalItens === 1 ? 'item' : 'itens'} no carrinho`}
                  >
                    {totalItens}
                  </span>
                </NavLink>
              </li>
              {estaAutenticado && (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/meus-pedidos">Meus pedidos</NavLink>
                </li>
              )}
              {ehAdministrador && (
                <li className="nav-item dropdown rg-menu-admin" ref={adminRef}>
                  <button
                    type="button"
                    className="nav-link dropdown-toggle bg-transparent border-0"
                    aria-expanded={adminAberto}
                    aria-haspopup="true"
                    onClick={() => setAdminAberto((aberto) => !aberto)}
                  >
                    Administração
                  </button>
                  <ul className={`dropdown-menu ${adminAberto ? 'show' : ''}`}>
                    <li><NavLink className="dropdown-item fw-bold" to="/admin/jogos">Jogos</NavLink></li>
                    <li><NavLink className="dropdown-item fw-bold" to="/admin/plataformas">Plataformas</NavLink></li>
                  </ul>
                </li>
              )}
            </ul>

            <div className="d-flex flex-wrap align-items-center gap-2 mt-2 mt-md-0">
              {estaAutenticado ? (
                <>
                  <span className="text-light me-1">Olá, <strong>{primeiroNome}</strong></span>
                  <button type="button" className="btn btn-outline-light btn-sm" onClick={aoSair}>Sair</button>
                </>
              ) : (
                <>
                  <Link className="btn btn-outline-light btn-sm" to="/login">Entrar</Link>
                  <Link className="btn btn-primary btn-sm" to="/cadastro">Cadastre-se</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main id="conteudo" className="container py-4 flex-grow-1" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="rg-rodape py-4 mt-4">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small">
          <Logo />
          <span>Loja de jogos retrô usados · projeto integrador de Gestão do Ciclo de Vida da Aplicação</span>
        </div>
      </footer>
    </div>
  )
}

export default Layout
