import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jogoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import CapaJogo from '../../components/CapaJogo'
import { Carregando, MensagemErro } from '../../components/MensagensEstado'
import { useCarrinho } from '../../hooks/useCarrinho'
import { limiteDoItem } from '../../lib/carrinho'
import { formatarPreco, formatarUnidades } from '../../lib/formato'

function DetalheJogo() {
  const { id } = useParams() // o número vem da rota /jogos/:id
  const { itens, adicionar } = useCarrinho()
  const [jogo, setJogo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const [quantidade, setQuantidade] = useState(1)
  const [aviso, setAviso] = useState(null) // { texto, tipo } depois de adicionar ao carrinho

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro(null)
    setJogo(null)
    setAviso(null)
    setQuantidade(1)

    jogoApi
      .buscarPorId(id)
      .then((dados) => {
        if (ativo) setJogo(dados)
      })
      .catch((e) => {
        // 404: mostra o errorMessage do envelope ("Jogo não encontrado.") sem quebrar a tela.
        if (ativo) setErro(obterMensagemErro(e))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [id, tentativa])

  const esgotado = jogo?.estoque === 0
  const disponivelParaCompra = jogo ? jogo.ativo && !esgotado : false
  const limite = jogo ? limiteDoItem(jogo) : 1
  const noCarrinho = jogo ? itens.find((i) => i.idJogo === jogo.id)?.quantidade ?? 0 : 0
  const opcoesQuantidade = Array.from({ length: limite }, (_, i) => i + 1)

  const aoAdicionar = (evento) => {
    evento.preventDefault()
    const { quantidadeFinal, limitado } = adicionar(jogo, quantidade)
    setAviso({
      tipo: limitado ? 'warning' : 'success',
      texto: limitado
        ? `Você já tem o máximo possível de ${jogo.nome} no carrinho (${formatarUnidades(quantidadeFinal)}).`
        : `${jogo.nome} foi adicionado ao carrinho (${formatarUnidades(quantidadeFinal)} no total).`,
    })
  }

  return (
    <>
      <Link to="/" className="btn btn-link px-0 mb-3">← Voltar ao catálogo</Link>

      {carregando && <Carregando texto="Carregando jogo..." />}

      {!carregando && erro && (
        <MensagemErro mensagem={erro} aoTentarNovamente={() => setTentativa((t) => t + 1)} />
      )}

      {!carregando && !erro && jogo && (
        <div className="row g-4">
          <div className="col-12 col-md-5 col-lg-4">
            <div className="rg-card">
              <CapaJogo nome={jogo.nome} plataforma={jogo.nomePlataforma} />
            </div>
          </div>

          <div className="col-12 col-md-7 col-lg-8">
            <div className="rg-card p-3 p-md-4">
              <div className="mb-2 d-flex flex-wrap gap-1">
                <span className="rg-selo">{jogo.nomePlataforma}</span>
                {!jogo.ativo && <span className="rg-selo esgotado">Inativo (só o administrador vê)</span>}
              </div>
              <h1 className="h2 mb-1">{jogo.nome}</h1>
              <p className="text-muted mb-3">{jogo.anoLancamento} · {jogo.descricaoCondicao}</p>

              <div className="mb-3 d-flex flex-wrap gap-1">
                {jogo.generos.map((genero) => (
                  <span key={genero.id} className="rg-selo cinza">{genero.nome}</span>
                ))}
              </div>

              <p className="mb-4">{jogo.descricao || 'Sem descrição.'}</p>

              <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                <span className="rg-preco grande">{formatarPreco(jogo.preco)}</span>
                {esgotado ? (
                  <span className="rg-selo esgotado">Esgotado</span>
                ) : (
                  <span className="text-muted">
                    {jogo.estoque <= 3 ? `Restam só ${formatarUnidades(jogo.estoque)}` : `${formatarUnidades(jogo.estoque)} em estoque`}
                  </span>
                )}
              </div>

              {disponivelParaCompra ? (
                <form className="d-flex flex-wrap align-items-end gap-2" onSubmit={aoAdicionar}>
                  <div>
                    <label htmlFor="quantidade" className="form-label mb-1">Quantidade</label>
                    <select
                      id="quantidade"
                      className="form-select"
                      value={quantidade}
                      onChange={(e) => setQuantidade(Number(e.target.value))}
                    >
                      {opcoesQuantidade.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">Adicionar ao carrinho</button>
                </form>
              ) : (
                <button type="button" className="btn btn-primary" disabled>
                  {esgotado ? 'Esgotado' : 'Indisponível para compra'}
                </button>
              )}

              {noCarrinho > 0 && !aviso && (
                <p className="mt-3 mb-0 small text-muted">
                  Você já tem {formatarUnidades(noCarrinho)} deste jogo no <Link to="/carrinho">carrinho</Link>.
                </p>
              )}

              {aviso && (
                <div className={`alert alert-${aviso.tipo} mt-3 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2`} role="status">
                  <span className="fw-bold">{aviso.texto}</span>
                  <Link to="/carrinho" className="btn btn-primary btn-sm">Ver carrinho</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default DetalheJogo
