import { useCallback, useEffect, useMemo, useState } from 'react'
import { autenticacaoApi } from '../api/servicos'
import { PERFIL_ADMINISTRADOR } from '../lib/constantes'
import { AutenticacaoContext } from './autenticacaoContext'

// O cookie de sessão é HttpOnly: o JavaScript não o lê. Para saber quem está logado, o front-end
// pergunta à API (GET /Autenticacao/eu) ao abrir o site e a cada F5. Nada é guardado no localStorage.
export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    autenticacaoApi
      .usuarioAtual()
      .then((dados) => {
        if (ativo) setUsuario(dados)
      })
      .catch(() => {
        // 401 = visitante (normal). Qualquer outra falha também deixa o usuário como visitante.
        if (ativo) setUsuario(null)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [])

  // Disparado pelo interceptor do api.js quando uma rota responde 401 (sessão expirada).
  useEffect(() => {
    const limpar = () => setUsuario(null)
    window.addEventListener('sessao:expirada', limpar)
    return () => window.removeEventListener('sessao:expirada', limpar)
  }, [])

  const entrar = useCallback(async (email, senha) => {
    const dados = await autenticacaoApi.entrar(email, senha)
    setUsuario(dados)
    return dados
  }, [])

  // C01: depois do cadastro a sessão já começou.
  const cadastrar = useCallback(async (nome, email, senha) => {
    const dados = await autenticacaoApi.cadastrar(nome, email, senha)
    setUsuario(dados)
    return dados
  }, [])

  const sair = useCallback(async () => {
    try {
      await autenticacaoApi.sair()
    } catch {
      // Se a sessão já tinha expirado, o resultado é o mesmo: visitante.
    }
    setUsuario(null)
  }, [])

  const valor = useMemo(
    () => ({
      usuario,
      carregando,
      estaAutenticado: usuario !== null,
      ehAdministrador: usuario?.perfil === PERFIL_ADMINISTRADOR,
      entrar,
      cadastrar,
      sair,
    }),
    [usuario, carregando, entrar, cadastrar, sair],
  )

  return <AutenticacaoContext.Provider value={valor}>{children}</AutenticacaoContext.Provider>
}
