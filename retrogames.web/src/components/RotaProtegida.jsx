import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao'
import { Carregando } from './MensagensEstado'

// Proteger a rota no front-end só melhora a navegação: quem protege de verdade é a API (RS03).
// somenteAdministrador: exige o perfil de administrador; sem ele, volta ao catálogo.
function RotaProtegida({ somenteAdministrador = false }) {
  const { carregando, estaAutenticado, ehAdministrador } = useAutenticacao()
  const local = useLocation()

  // Enquanto o GET eu não responde, ainda não se sabe quem é o usuário (por exemplo, logo após o F5).
  if (carregando) {
    return <Carregando texto="Verificando sessão..." />
  }

  if (!estaAutenticado) {
    const voltarPara = encodeURIComponent(local.pathname + local.search)
    return <Navigate to={`/login?voltarPara=${voltarPara}`} replace />
  }

  if (somenteAdministrador && !ehAdministrador) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default RotaProtegida
