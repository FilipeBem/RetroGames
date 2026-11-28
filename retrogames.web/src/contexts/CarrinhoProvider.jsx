import { useCallback, useEffect, useMemo, useState } from 'react'
import { limiteDoItem } from '../lib/carrinho'
import { CarrinhoContext } from './carrinhoContext'

const CHAVE = 'retrogames.carrinho'

function lerDoNavegador() {
  try {
    const bruto = window.localStorage.getItem(CHAVE)
    const lista = bruto ? JSON.parse(bruto) : []
    if (!Array.isArray(lista)) return []
    // Descarta qualquer coisa que não tenha o formato esperado (o localStorage pode ter sido mexido).
    return lista.filter(
      (i) =>
        Number.isInteger(i?.idJogo) &&
        typeof i.nome === 'string' &&
        typeof i.preco === 'number' &&
        Number.isInteger(i.estoque) &&
        Number.isInteger(i.quantidade) &&
        i.quantidade >= 1,
    )
  } catch {
    return []
  }
}

function gravarNoNavegador(itens) {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(itens))
  } catch {
    // Sem localStorage (janela privada, por exemplo), o carrinho vale só até fechar a página.
  }
}

// O carrinho fica só no navegador: a API só fica sabendo da compra quando o pedido é finalizado.
// O localStorage guarda jogos e quantidades, nunca token de sessão (RS01).
// O preço aqui é só para exibir: o preço do pedido vem sempre do banco.
export function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState(lerDoNavegador)

  useEffect(() => {
    gravarNoNavegador(itens)
  }, [itens])

  // Mantém várias abas do mesmo navegador iguais.
  useEffect(() => {
    const aoMudar = (evento) => {
      if (evento.key === CHAVE) setItens(lerDoNavegador())
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  // jogo: dados do GET /Jogo/{id}. Devolve { quantidadeFinal, limitado } para a tela avisar o usuário.
  const adicionar = useCallback(
    (jogo, quantidade) => {
      const existente = itens.find((i) => i.idJogo === jogo.id)
      const base = {
        idJogo: jogo.id,
        nome: jogo.nome,
        nomePlataforma: jogo.nomePlataforma,
        preco: jogo.preco,
        estoque: jogo.estoque,
      }
      const limite = limiteDoItem(base)
      const desejada = (existente?.quantidade ?? 0) + quantidade
      const quantidadeFinal = Math.min(desejada, limite)

      setItens((atuais) =>
        existente
          ? atuais.map((i) => (i.idJogo === jogo.id ? { ...i, ...base, quantidade: quantidadeFinal } : i))
          : [...atuais, { ...base, quantidade: quantidadeFinal }],
      )
      return { quantidadeFinal, limitado: desejada > limite }
    },
    [itens],
  )

  const alterarQuantidade = useCallback((idJogo, quantidade) => {
    setItens((atuais) =>
      atuais.map((i) =>
        i.idJogo === idJogo ? { ...i, quantidade: Math.min(Math.max(1, quantidade), limiteDoItem(i)) } : i,
      ),
    )
  }, [])

  const remover = useCallback((idJogo) => {
    setItens((atuais) => atuais.filter((i) => i.idJogo !== idJogo))
  }, [])

  // Atualiza preço, estoque e nome com o que a API informou (o catálogo pode ter mudado desde que o item entrou).
  const atualizarDados = useCallback((idJogo, dados) => {
    setItens((atuais) =>
      atuais.map((i) => {
        if (i.idJogo !== idJogo) return i
        const atualizado = { ...i, ...dados }
        return { ...atualizado, quantidade: Math.min(atualizado.quantidade, limiteDoItem(atualizado)) }
      }),
    )
  }, [])

  const limpar = useCallback(() => setItens([]), [])

  const valor = useMemo(
    () => ({
      itens,
      totalItens: itens.reduce((soma, i) => soma + i.quantidade, 0),
      valorTotal: itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0),
      adicionar,
      alterarQuantidade,
      remover,
      atualizarDados,
      limpar,
    }),
    [itens, adicionar, alterarQuantidade, remover, atualizarDados, limpar],
  )

  return <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>
}
