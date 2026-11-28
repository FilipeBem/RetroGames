import { createContext } from 'react'

// Carrinho do navegador (C03). Valor: { itens, totalItens, valorTotal, adicionar, alterarQuantidade, remover, atualizarDados, limpar }
export const CarrinhoContext = createContext(null)
