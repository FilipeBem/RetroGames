import { useContext } from 'react'
import { AutenticacaoContext } from '../contexts/autenticacaoContext'

// Dá às telas acesso a quem está logado.
export function useAutenticacao() {
  const contexto = useContext(AutenticacaoContext)
  if (!contexto) {
    throw new Error('useAutenticacao precisa estar dentro do AutenticacaoProvider.')
  }
  return contexto
}
