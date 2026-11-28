import { LIMITE_POR_ITEM } from './constantes'

// Quantidade máxima que se pode comprar de um jogo: 10 ou o estoque, o que for menor (no mínimo 1).
export function limiteDoItem(item) {
  return Math.max(1, Math.min(LIMITE_POR_ITEM, item.estoque))
}
