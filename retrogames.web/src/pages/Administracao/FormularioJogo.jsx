import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import { condicaoJogoApi, generoApi, jogoApi, plataformaApi } from '../../api/servicos'
import CampoTexto from '../../components/CampoTexto'
import { Carregando, MensagemErro } from '../../components/MensagensEstado'

const VAZIO = {
  nome: '', descricao: '', anoLancamento: '', preco: '', estoque: '',
  idPlataforma: '', idCondicaoJogo: '', idsGeneros: [], ativo: true,
}

// /admin/jogos/novo inclui; /admin/jogos/:id/editar carrega o jogo e altera.
function FormularioJogo() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navegar = useNavigate()

  const [form, setForm] = useState(VAZIO)
  const [plataformas, setPlataformas] = useState([])
  const [condicoes, setCondicoes] = useState([])
  const [generos, setGeneros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const [errosCampos, setErrosCampos] = useState({})
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErroCarga(null)
    Promise.all([
      plataformaApi.listar(),
      condicaoJogoApi.listar(),
      generoApi.listar(),
      editando ? jogoApi.buscarPorId(id) : Promise.resolve(null),
    ])
      .then(([listaPlataformas, listaCondicoes, listaGeneros, jogo]) => {
        if (!ativo) return
        setPlataformas(listaPlataformas)
        setCondicoes(listaCondicoes)
        setGeneros(listaGeneros)
        if (jogo) {
          setForm({
            nome: jogo.nome,
            descricao: jogo.descricao ?? '',
            anoLancamento: String(jogo.anoLancamento),
            preco: String(jogo.preco),
            estoque: String(jogo.estoque),
            idPlataforma: String(jogo.idPlataforma),
            idCondicaoJogo: String(jogo.idCondicaoJogo),
            idsGeneros: jogo.generos.map((g) => g.id),
            ativo: jogo.ativo,
          })
        }
      })
      .catch((e) => {
        if (ativo) setErroCarga(obterMensagemErro(e))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [id, editando, tentativa])

  const alterarGenero = (idGenero, marcado) =>
    setForm((atual) => ({
      ...atual,
      idsGeneros: marcado ? [...atual.idsGeneros, idGenero] : atual.idsGeneros.filter((g) => g !== idGenero),
    }))

  const salvar = async (evento) => {
    evento.preventDefault()
    setEnviando(true)
    setErro(null)
    setErrosCampos({})
    // Os campos do formulário devolvem texto: converte os números antes de enviar.
    const dados = {
      nome: form.nome,
      descricao: form.descricao || null,
      anoLancamento: Number(form.anoLancamento),
      preco: Number(form.preco),
      estoque: Number(form.estoque),
      idPlataforma: Number(form.idPlataforma),
      idCondicaoJogo: Number(form.idCondicaoJogo),
      idsGeneros: form.idsGeneros,
    }
    try {
      if (editando) {
        await jogoApi.alterar(id, { ...dados, ativo: form.ativo })
      } else {
        await jogoApi.inserir(dados)
      }
      navegar('/admin/jogos')
    } catch (e) {
      const campos = obterErrosDosCampos(e)
      setErrosCampos(campos)
      if (Object.keys(campos).length === 0) setErro(obterMensagemErro(e))
      setEnviando(false)
    }
  }

  if (carregando) return <Carregando texto="Carregando formulário..." />
  if (erroCarga) return <MensagemErro mensagem={erroCarga} aoTentarNovamente={() => setTentativa((t) => t + 1)} />

  const muda = (campo) => (valor) => setForm((atual) => ({ ...atual, [campo]: valor }))

  return (
    <>
      <h1 className="titulo-pagina">{editando ? 'Editar jogo' : 'Novo jogo'}</h1>
      <form className="rg-card p-3 p-md-4" onSubmit={salvar} noValidate>
        {erro && <div className="alert alert-danger" role="alert">{erro}</div>}

        <CampoTexto id="nome" rotulo="Nome" valor={form.nome} aoMudar={muda('nome')} erro={errosCampos.nome} maxLength={150} />

        <div className="mb-3">
          <label htmlFor="descricao" className="form-label">Descrição (opcional)</label>
          <textarea id="descricao" className={`form-control ${errosCampos.descricao ? 'is-invalid' : ''}`} rows={3}
            value={form.descricao} onChange={(e) => muda('descricao')(e.target.value)} maxLength={1000} />
          {errosCampos.descricao && <div className="invalid-feedback d-block fw-bold">{errosCampos.descricao}</div>}
        </div>

        <div className="row">
          <div className="col-12 col-md-4">
            <CampoTexto id="anoLancamento" rotulo="Ano de lançamento" tipo="number" valor={form.anoLancamento}
              aoMudar={muda('anoLancamento')} erro={errosCampos.anoLancamento} />
          </div>
          <div className="col-6 col-md-4">
            <CampoTexto id="preco" rotulo="Preço (R$)" tipo="number" step="0.01" valor={form.preco}
              aoMudar={muda('preco')} erro={errosCampos.preco} />
          </div>
          <div className="col-6 col-md-4">
            <CampoTexto id="estoque" rotulo="Estoque" tipo="number" valor={form.estoque}
              aoMudar={muda('estoque')} erro={errosCampos.estoque} />
          </div>
          <div className="col-12 col-md-6 mb-3">
            <label htmlFor="idPlataforma" className="form-label">Plataforma</label>
            <select id="idPlataforma" className={`form-select ${errosCampos.idPlataforma ? 'is-invalid' : ''}`}
              value={form.idPlataforma} onChange={(e) => muda('idPlataforma')(e.target.value)}>
              <option value="">Escolha...</option>
              {plataformas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
            {errosCampos.idPlataforma && <div className="invalid-feedback d-block fw-bold">{errosCampos.idPlataforma}</div>}
          </div>
          <div className="col-12 col-md-6 mb-3">
            <label htmlFor="idCondicaoJogo" className="form-label">Condição</label>
            <select id="idCondicaoJogo" className={`form-select ${errosCampos.idCondicaoJogo ? 'is-invalid' : ''}`}
              value={form.idCondicaoJogo} onChange={(e) => muda('idCondicaoJogo')(e.target.value)}>
              <option value="">Escolha...</option>
              {condicoes.map((c) => <option key={c.id} value={c.id}>{c.descricao}</option>)}
            </select>
            {errosCampos.idCondicaoJogo && <div className="invalid-feedback d-block fw-bold">{errosCampos.idCondicaoJogo}</div>}
          </div>
        </div>

        <fieldset className="mb-3">
          <legend className="form-label fs-6">Gêneros</legend>
          <div className="d-flex flex-wrap gap-3">
            {generos.map((g) => (
              <div className="form-check" key={g.id}>
                <input id={`genero-${g.id}`} type="checkbox" className="form-check-input"
                  checked={form.idsGeneros.includes(g.id)} onChange={(e) => alterarGenero(g.id, e.target.checked)} />
                <label htmlFor={`genero-${g.id}`} className="form-check-label">{g.nome}</label>
              </div>
            ))}
          </div>
          {errosCampos.idsGeneros && <div className="invalid-feedback d-block fw-bold">{errosCampos.idsGeneros}</div>}
        </fieldset>

        {editando && (
          <div className="form-check form-switch mb-3">
            <input id="ativo" type="checkbox" className="form-check-input" role="switch" checked={form.ativo}
              onChange={(e) => muda('ativo')(e.target.checked)} />
            <label htmlFor="ativo" className="form-check-label">Ativo (aparece no catálogo)</label>
          </div>
        )}

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar'}</button>
          <Link to="/admin/jogos" className="btn btn-outline-dark">Cancelar</Link>
        </div>
      </form>
    </>
  )
}

export default FormularioJogo
