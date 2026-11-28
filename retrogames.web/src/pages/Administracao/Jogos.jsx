import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { obterMensagemErro } from '../../api/erros'
import { jogoApi } from '../../api/servicos'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'
import Paginacao from '../../components/Paginacao'
import { formatarPreco } from '../../lib/formato'

const TAMANHO_PAGINA = 10

// Administração de jogos (Aula 8, etapa 5): a lista mostra também os inativos (RN04).
function Jogos() {
  const [busca, setBusca] = useState('')
  const [termo, setTermo] = useState('')
  const [pagina, setPagina] = useState(1)
  const [resultado, setResultado] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [erroAcao, setErroAcao] = useState(null)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const filtros = { incluirInativos: true, pagina, tamanhoPagina: TAMANHO_PAGINA }
      if (termo) filtros.busca = termo
      setResultado(await jogoApi.listar(filtros))
    } catch (e) {
      setErro(obterMensagemErro(e))
    } finally {
      setCarregando(false)
    }
  }, [termo, pagina])

  useEffect(() => {
    carregar()
  }, [carregar])

  const desativar = async (jogo) => {
    if (!window.confirm(`Desativar "${jogo.nome}"? Ele sai do catálogo, mas continua nos pedidos antigos.`)) return
    setErroAcao(null)
    try {
      await jogoApi.desativar(jogo.id)
      await carregar()
    } catch (e) {
      setErroAcao(obterMensagemErro(e))
    }
  }

  const buscar = (evento) => {
    evento.preventDefault()
    setPagina(1)
    setTermo(busca.trim())
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="titulo-pagina mb-0">Jogos</h1>
        <Link to="/admin/jogos/novo" className="btn btn-primary">Novo jogo</Link>
      </div>

      <form className="d-flex gap-2 mb-3" onSubmit={buscar} role="search">
        <label htmlFor="busca-admin" className="visually-hidden">Buscar por nome</label>
        <input id="busca-admin" type="search" className="form-control" placeholder="Buscar por nome"
          value={busca} onChange={(e) => setBusca(e.target.value)} />
        <button type="submit" className="btn btn-primary">Buscar</button>
      </form>

      {erroAcao && <div className="alert alert-danger" role="alert">{erroAcao}</div>}
      {carregando && <Carregando texto="Carregando jogos..." />}
      {!carregando && erro && <MensagemErro mensagem={erro} aoTentarNovamente={carregar} />}
      {!carregando && !erro && resultado && resultado.itens.length === 0 && (
        <EstadoVazio titulo="Nenhum jogo encontrado"><p>Tente outra busca ou inclua um jogo novo.</p></EstadoVazio>
      )}

      {!carregando && !erro && resultado && resultado.itens.length > 0 && (
        <>
          <div className="rg-card table-responsive">
            <table className="table rg-tabela align-middle">
              <thead>
                <tr>
                  <th scope="col" className="ps-3">Nome</th>
                  <th scope="col">Plataforma</th>
                  <th scope="col" className="text-end">Preço</th>
                  <th scope="col" className="text-end">Estoque</th>
                  <th scope="col">Situação</th>
                  <th scope="col" className="text-end pe-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {resultado.itens.map((j) => (
                  <tr key={j.id}>
                    <td className="ps-3 fw-bold">{j.nome}</td>
                    <td>{j.nomePlataforma}</td>
                    <td className="text-end text-nowrap">{formatarPreco(j.preco)}</td>
                    <td className="text-end">{j.estoque}</td>
                    <td>
                      <span className={`badge ${j.ativo ? 'text-bg-success' : 'text-bg-secondary'}`}>
                        {j.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="text-end pe-3 text-nowrap">
                      <Link to={`/admin/jogos/${j.id}/editar`} className="btn btn-outline-dark btn-sm me-2">Editar</Link>
                      {j.ativo && (
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => desativar(j)}>
                          Desativar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacao pagina={resultado.pagina} totalPaginas={resultado.totalPaginas}
            aoMudar={(n) => setPagina(n)} />
        </>
      )}
    </>
  )
}

export default Jogos
