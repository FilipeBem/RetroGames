import { useContext } from 'react'
import { CarrinhoContext } from '../contexts/carrinhoContext'

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext)
  if (!contexto) {
    throw new Error('useCarrinho precisa estar dentro do CarrinhoProvider.')
  }
  return contexto
}
