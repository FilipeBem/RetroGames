import { useCallback, useEffect, useState } from 'react'
import { obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import { plataformaApi } from '../../api/servicos'
import CampoTexto from '../../components/CampoTexto'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'

const VAZIO = { nome: '', fabricante: '', anoLancamento: '' }

// Administração de plataformas (Aula 8, etapa 4): lista, inclusão, alteração e exclusão.
function Plataforma() {
  const [plataformas, setPlataformas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroLista, setErroLista] = useState(null)
  const [emEdicao, setEmEdicao] = useState(null) // plataforma sendo editada, ou null para incluir
  const [form, setForm] = useState(VAZIO)
  const [errosCampos, setErrosCampos] = useState({})
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErroLista(null)
    try {
      setPlataformas(await plataformaApi.listar())
    } catch (e) {
      setErroLista(obterMensagemErro(e))
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const limparFormulario = () => {
    setEmEdicao(null)
    setForm(VAZIO)
    setErrosCampos({})
    setErro(null)
  }

  const editar = (plataforma) => {
    setEmEdicao(plataforma)
    setForm({
      nome: plataforma.nome,
      fabricante: plataforma.fabricante,
      anoLancamento: String(plataforma.anoLancamento),
    })
    setErrosCampos({})
    setErro(null)
  }

  const salvar = async (evento) => {
    evento.preventDefault()
    setEnviando(true)
    setErro(null)
    setErrosCampos({})
    // Os campos do formulário devolvem texto: converte o número antes de enviar.
    const dados = { nome: form.nome, fabricante: form.fabricante, anoLancamento: Number(form.anoLancamento) }
    try {
      if (emEdicao) {
        await plataformaApi.alterar(emEdicao.id, dados)
      } else {
        await plataformaApi.inserir(dados)
      }
      limparFormulario()
      await carregar()
    } catch (e) {
      const campos = obterErrosDosCampos(e)
      setErrosCampos(campos)
      // Regras de negócio (por exemplo, nome repetido) chegam como uma mensagem só.
      if (Object.keys(campos).length === 0) setErro(obterMensagemErro(e))
    } finally {
      setEnviando(false)
    }
  }

  const excluir = async (plataforma) => {
    if (!window.confirm(`Excluir a plataforma "${plataforma.nome}"? Esta ação não pode ser desfeita.`)) return
    setErro(null)
    try {
      await plataformaApi.excluir(plataforma.id)
      if (emEdicao?.id === plataforma.id) limparFormulario()
      await carregar()
    } catch (e) {
      // Plataforma com jogos: a API responde 409 (código 102) e ela continua na lista.
      setErro(obterMensagemErro(e))
    }
  }

  return (
    <>
      <h1 className="titulo-pagina">Plataformas</h1>

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <form className="rg-card p-3 p-md-4" onSubmit={salvar} noValidate>
            <h2 className="h5 mb-3">{emEdicao ? `Editar "${emEdicao.nome}"` : 'Nova plataforma'}</h2>
            {erro && <div className="alert alert-danger" role="alert">{erro}</div>}
            <CampoTexto id="nome" rotulo="Nome" valor={form.nome} aoMudar={(v) => setForm({ ...form, nome: v })}
              erro={errosCampos.nome} maxLength={80} />
            <CampoTexto id="fabricante" rotulo="Fabricante" valor={form.fabricante}
              aoMudar={(v) => setForm({ ...form, fabricante: v })} erro={errosCampos.fabricante} maxLength={80} />
            <CampoTexto id="anoLancamento" rotulo="Ano de lançamento" tipo="number" valor={form.anoLancamento}
              aoMudar={(v) => setForm({ ...form, anoLancamento: v })} erro={errosCampos.anoLancamento} />
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary flex-fill" disabled={enviando}>
                {enviando ? 'Salvando...' : 'Salvar'}
              </button>
              {emEdicao && (
                <button type="button" className="btn btn-outline-dark" onClick={limparFormulario}>Cancelar</button>
              )}
            </div>
          </form>
        </div>

        <div className="col-12 col-lg-8">
          {carregando && <Carregando texto="Carregando plataformas..." />}
          {!carregando && erroLista && <MensagemErro mensagem={erroLista} aoTentarNovamente={carregar} />}
          {!carregando && !erroLista && plataformas.length === 0 && (
            <EstadoVazio titulo="Nenhuma plataforma cadastrada">
              <p>Use o formulário para incluir a primeira.</p>
            </EstadoVazio>
          )}
          {!carregando && !erroLista && plataformas.length > 0 && (
            <div className="rg-card table-responsive">
              <table className="table rg-tabela align-middle">
                <thead>
                  <tr>
                    <th scope="col" className="ps-3">Nome</th>
                    <th scope="col">Fabricante</th>
                    <th scope="col">Ano</th>
                    <th scope="col" className="text-end pe-3">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {plataformas.map((p) => (
                    <tr key={p.id}>
                      <td className="ps-3 fw-bold">{p.nome}</td>
                      <td>{p.fabricante}</td>
                      <td>{p.anoLancamento}</td>
                      <td className="text-end pe-3 text-nowrap">
                        <button type="button" className="btn btn-outline-dark btn-sm me-2" onClick={() => editar(p)}>Editar</button>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => excluir(p)}>Excluir</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Plataforma
