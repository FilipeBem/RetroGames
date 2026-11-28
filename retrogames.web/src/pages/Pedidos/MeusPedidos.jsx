import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { obterMensagemErro } from '../../api/erros'
import { pedidoApi } from '../../api/servicos'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'
import { formatarDataHora, formatarPreco } from '../../lib/formato'

// A situação aparece sempre em texto; a cor só reforça.
const CLASSE_SITUACAO = {
  1: 'text-bg-warning',
  2: 'text-bg-success',
  3: 'text-bg-primary',
  4: 'text-bg-danger',
}

// C05: pedidos do cliente logado, do mais recente para o mais antigo.
function MeusPedidos() {
  const local = useLocation()
  const navegar = useNavigate()
  const [pedidos, setPedidos] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  // Vem de "Confirmar pedido": mostra o aviso uma vez e limpa o estado do histórico (o F5 não repete).
  const [pedidoCriado] = useState(() => local.state?.pedidoCriado ?? null)
  const limparEstadoDoHistorico = useCallback(() => {
    navegar(local.pathname, { replace: true, state: null })
  }, [navegar, local.pathname])

  useEffect(() => {
    if (pedidoCriado) limparEstadoDoHistorico()
  }, [pedidoCriado, limparEstadoDoHistorico])

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro(null)

    pedidoApi
      .listarMeus()
      .then((dados) => {
        if (ativo) setPedidos(dados)
      })
      .catch((e) => {
        if (ativo) setErro(obterMensagemErro(e))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [tentativa])

  return (
    <>
      <h1 className="titulo-pagina">Meus pedidos</h1>

      {pedidoCriado && (
        <div className="alert alert-success border-2 border-success" role="status">
          <strong>Pedido nº {pedidoCriado} realizado!</strong> Ele aparece abaixo como Pendente.
        </div>
      )}

      {carregando && <Carregando texto="Carregando seus pedidos..." />}

      {!carregando && erro && (
        <MensagemErro mensagem={erro} aoTentarNovamente={() => setTentativa((t) => t + 1)} />
      )}

      {!carregando && !erro && pedidos && pedidos.length === 0 && (
        <EstadoVazio titulo="Você ainda não fez nenhum pedido">
          <p>Quando você finalizar uma compra, ela aparece aqui.</p>
          <Link to="/" className="btn btn-primary">Ver o catálogo</Link>
        </EstadoVazio>
      )}

      {!carregando && !erro && pedidos && pedidos.length > 0 && (
        <ul className="list-unstyled d-grid gap-4 mb-0">
          {pedidos.map((pedido) => (
            <li key={pedido.id}>
              <article className="rg-card" aria-labelledby={`pedido-${pedido.id}`}>
                <header className="p-3 d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom border-2 border-dark bg-light">
                  <div>
                    <h2 id={`pedido-${pedido.id}`} className="h5 mb-0">Pedido nº {pedido.id}</h2>
                    <div className="text-muted small">{formatarDataHora(pedido.data)}</div>
                  </div>
                  <span className={`badge fs-6 ${CLASSE_SITUACAO[pedido.idSituacaoPedido] ?? 'text-bg-secondary'}`}>
                    {pedido.descricaoSituacao}
                  </span>
                </header>

                <div className="table-responsive">
                  <table className="table rg-tabela align-middle">
                    <caption className="visually-hidden">Itens do pedido nº {pedido.id}</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="ps-3">Jogo</th>
                        <th scope="col" className="text-end">Qtd.</th>
                        <th scope="col" className="text-end">Preço pago</th>
                        <th scope="col" className="text-end pe-3">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedido.itens.map((item) => (
                        <tr key={item.idJogo}>
                          <td className="ps-3 fw-bold">
                            <Link to={`/jogos/${item.idJogo}`} className="text-decoration-none">{item.nomeJogo}</Link>
                          </td>
                          <td className="text-end">{item.quantidade}</td>
                          <td className="text-end text-nowrap">{formatarPreco(item.valorUnitario)}</td>
                          <td className="text-end text-nowrap pe-3">{formatarPreco(item.valorUnitario * item.quantidade)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <footer className="p-3 d-flex justify-content-between align-items-baseline border-top border-2 border-dark">
                  <span className="fw-bold">Total</span>
                  <span className="rg-preco grande">{formatarPreco(pedido.valorTotal)}</span>
                </footer>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default MeusPedidos
