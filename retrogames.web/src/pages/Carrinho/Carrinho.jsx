import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { obterCodigoErro, obterMensagemErro } from '../../api/erros'
import { jogoApi, pedidoApi } from '../../api/servicos'
import CapaJogo from '../../components/CapaJogo'
import { EstadoVazio } from '../../components/MensagensEstado'
import { useCarrinho } from '../../hooks/useCarrinho'
import { limiteDoItem } from '../../lib/carrinho'
import { formatarPreco, formatarUnidades } from '../../lib/formato'

// Códigos da API que indicam que o carrinho está desatualizado (jogo indisponível, estoque insuficiente).
const CODIGOS_CARRINHO_DESATUALIZADO = [110, 111]

// C03 e C04: carrinho (no navegador) e finalização da compra. A rota exige login (RotaProtegida).
function Carrinho() {
  const { itens, totalItens, valorTotal, alterarQuantidade, remover, atualizarDados, limpar } = useCarrinho()
  const navegar = useNavigate()

  const [indisponiveis, setIndisponiveis] = useState(() => new Set())
  const [tentativaSincronizar, setTentativaSincronizar] = useState(0)
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState(null)
  const dialogoRef = useRef(null)
  const itensRef = useRef(itens)
  useEffect(() => {
    itensRef.current = itens
  }, [itens])

  // Ao abrir o carrinho (e depois de uma compra recusada), confere cada jogo na API: o preço, o estoque e
  // a situação podem ter mudado desde que o item entrou no carrinho.
  useEffect(() => {
    let ativo = true
    const lista = itensRef.current

    Promise.allSettled(lista.map((item) => jogoApi.buscarPorId(item.idJogo))).then((resultados) => {
      if (!ativo) return
      const naoDisponiveis = new Set()
      resultados.forEach((resultado, indice) => {
        const idJogo = lista[indice].idJogo
        if (resultado.status === 'fulfilled') {
          const jogo = resultado.value
          atualizarDados(idJogo, {
            nome: jogo.nome,
            nomePlataforma: jogo.nomePlataforma,
            preco: jogo.preco,
            estoque: jogo.estoque,
          })
          if (!jogo.ativo) naoDisponiveis.add(idJogo)
        } else if (resultado.reason?.response?.status === 404) {
          // Jogo inexistente ou inativo (a API responde 404, código 103, para quem não é administrador).
          naoDisponiveis.add(idJogo)
        }
        // Outras falhas (sem conexão, por exemplo): mantém o item como está; a API confere de novo no pedido.
      })
      setIndisponiveis(naoDisponiveis)
    })

    return () => {
      ativo = false
    }
  }, [tentativaSincronizar, atualizarDados])

  // O diálogo de confirmação usa o <dialog> nativo: o navegador cuida do foco e do Esc.
  useEffect(() => {
    const dialogo = dialogoRef.current
    if (!dialogo) return
    if (confirmando && !dialogo.open) dialogo.showModal()
    if (!confirmando && dialogo.open) dialogo.close()
  }, [confirmando])

  const itemComProblema = (item) =>
    indisponiveis.has(item.idJogo) || item.estoque === 0 || item.quantidade > item.estoque
  const existeProblema = itens.some(itemComProblema)

  const finalizar = async () => {
    setEnviando(true)
    setErro(null)
    try {
      // Só jogo e quantidade seguem para a API: o preço é lido do banco.
      const criado = await pedidoApi.criar(itens.map((i) => ({ idJogo: i.idJogo, quantidade: i.quantidade })))
      limpar()
      navegar('/meus-pedidos', { state: { pedidoCriado: criado.id } })
    } catch (e) {
      // Mensagem clara, no lugar certo e com saída (heurística 9). O carrinho continua como estava.
      setErro(obterMensagemErro(e))
      setConfirmando(false)
      setEnviando(false)
      if (CODIGOS_CARRINHO_DESATUALIZADO.includes(obterCodigoErro(e))) {
        setTentativaSincronizar((t) => t + 1)
      }
    }
  }

  if (itens.length === 0) {
    return (
      <>
        <h1 className="titulo-pagina">Carrinho</h1>
        {erro && <div className="alert alert-danger" role="alert">{erro}</div>}
        <EstadoVazio titulo="Seu carrinho está vazio">
          <p>Escolha um jogo no catálogo e use o botão Adicionar ao carrinho.</p>
          <Link to="/" className="btn btn-primary">Ver o catálogo</Link>
        </EstadoVazio>
      </>
    )
  }

  return (
    <>
      <h1 className="titulo-pagina">Carrinho</h1>

      {erro && (
        <div className="alert alert-danger border-2 border-danger" role="alert">
          <strong>Não foi possível finalizar a compra.</strong> {erro} Confira os itens abaixo e tente de novo.
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <ul className="list-unstyled d-grid gap-3 mb-0">
            {itens.map((item) => {
              const limite = limiteDoItem(item)
              const problema = itemComProblema(item)
              const opcoes = Array.from({ length: limite }, (_, i) => i + 1)
              return (
                <li key={item.idJogo} className="rg-card p-3">
                  <div className="d-flex gap-3">
                    <div className="flex-shrink-0 border border-2 border-dark rounded overflow-hidden" style={{ width: 84 }}>
                      <CapaJogo nome={item.nome} plataforma={item.nomePlataforma} />
                    </div>
                    <div className="flex-grow-1">
                      <span className="rg-selo mb-1">{item.nomePlataforma}</span>
                      <h2 className="h6 mb-1">
                        <Link to={`/jogos/${item.idJogo}`} className="text-decoration-none">{item.nome}</Link>
                      </h2>
                      <div className="text-muted small">{formatarPreco(item.preco)} cada</div>
                      {problema && (
                        <div className="mt-2 text-danger fw-bold small" role="alert">
                          {item.estoque === 0 && !indisponiveis.has(item.idJogo)
                            ? 'Este jogo esgotou. Remova-o para continuar.'
                            : 'Este jogo não está mais disponível. Remova-o para continuar.'}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mt-3">
                    <div>
                      <label htmlFor={`qtd-${item.idJogo}`} className="form-label small mb-1">Quantidade</label>
                      <select
                        id={`qtd-${item.idJogo}`}
                        className="form-select form-select-sm"
                        style={{ width: '6rem' }}
                        value={Math.min(item.quantidade, limite)}
                        disabled={problema}
                        onChange={(e) => alterarQuantidade(item.idJogo, Number(e.target.value))}
                      >
                        {opcoes.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                      {item.estoque > 0 && item.estoque < 10 && (
                        <div className="form-text">Estoque: {formatarUnidades(item.estoque)}</div>
                      )}
                    </div>
                    <div className="text-end">
                      <div className="rg-preco mb-2">{formatarPreco(item.preco * item.quantidade)}</div>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => remover(item.idJogo)}
                        aria-label={`Remover ${item.nome} do carrinho`}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <Link to="/" className="btn btn-link px-0 mt-3">← Continuar comprando</Link>
        </div>

        <div className="col-12 col-lg-4">
          <aside className="rg-card rg-resumo p-3 p-md-4" aria-labelledby="titulo-resumo">
            <h2 id="titulo-resumo" className="h5">Resumo do pedido</h2>
            <dl className="d-flex justify-content-between mb-1">
              <dt className="fw-semibold">Itens</dt>
              <dd className="mb-0">{totalItens}</dd>
            </dl>
            <dl className="d-flex justify-content-between align-items-baseline border-top border-2 border-dark pt-2 mb-3">
              <dt>Total</dt>
              <dd className="rg-preco grande mb-0">{formatarPreco(valorTotal)}</dd>
            </dl>
            <button
              type="button"
              className="btn btn-primary w-100"
              disabled={existeProblema}
              onClick={() => setConfirmando(true)}
            >
              Finalizar compra
            </button>
            {existeProblema && (
              <p className="small text-danger fw-bold mt-2 mb-0">
                Remova os itens indisponíveis para finalizar.
              </p>
            )}
          </aside>
        </div>
      </div>

      <dialog
        ref={dialogoRef}
        className="rg-dialogo"
        aria-labelledby="titulo-confirmacao"
        onCancel={(e) => {
          // Esc não fecha enquanto o pedido está sendo enviado.
          if (enviando) e.preventDefault()
        }}
        onClose={() => setConfirmando(false)}
      >
        <div className="p-3 p-md-4">
          <h2 id="titulo-confirmacao" className="h5 mb-3">Confirme o seu pedido</h2>
          <ul className="list-unstyled mb-3">
            {itens.map((item) => (
              <li key={item.idJogo} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                <span>{item.quantidade} × {item.nome}</span>
                <span className="fw-bold text-nowrap">{formatarPreco(item.preco * item.quantidade)}</span>
              </li>
            ))}
          </ul>
          <div className="d-flex justify-content-between align-items-baseline mb-2">
            <span className="fw-bold">Total</span>
            <span className="rg-preco grande">{formatarPreco(valorTotal)}</span>
          </div>
          <p className="small text-muted">
            Os preços são conferidos pela loja no momento da compra. O pedido começa como Pendente.
          </p>
          <div className="d-flex flex-wrap justify-content-end gap-2">
            <button type="button" className="btn btn-outline-dark" onClick={() => setConfirmando(false)} disabled={enviando}>
              Voltar ao carrinho
            </button>
            <button type="button" className="btn btn-primary" onClick={finalizar} disabled={enviando}>
              {enviando ? 'Finalizando...' : 'Confirmar pedido'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}

export default Carrinho
