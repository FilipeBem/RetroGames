import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { obterCodigoErro, obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import CampoTexto from '../../components/CampoTexto'
import { Carregando } from '../../components/MensagensEstado'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { destinoSeguro } from '../../lib/destino'

const CODIGO_EMAIL_JA_CADASTRADO = 106

// C01: cadastro de cliente. A API cria o usuário com perfil Cliente e já inicia a sessão.
function Cadastro() {
  const { cadastrar, carregando, estaAutenticado } = useAutenticacao()
  const [parametros] = useSearchParams()
  const voltarPara = destinoSeguro(parametros.get('voltarPara'))

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState(null)
  const [errosCampos, setErrosCampos] = useState({})

  if (carregando) {
    return <Carregando texto="Verificando sessão..." />
  }

  // Depois do cadastro a sessão já começou: o <Navigate> leva ao destino.
  if (estaAutenticado) {
    return <Navigate to={voltarPara} replace />
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    setErro(null)

    // Prevenção de erro (heurística 5): confere a digitação da senha antes de enviar.
    if (senha !== confirmacao) {
      setErrosCampos({ confirmacao: 'As senhas não são iguais.' })
      return
    }

    setEnviando(true)
    setErrosCampos({})
    try {
      await cadastrar(nome.trim(), email.trim(), senha)
    } catch (e) {
      const campos = obterErrosDosCampos(e)
      if (obterCodigoErro(e) === CODIGO_EMAIL_JA_CADASTRADO) {
        // A mensagem vai embaixo do campo certo, e o usuário vê a saída: entrar na conta existente.
        campos.email = obterMensagemErro(e)
      } else if (Object.keys(campos).length === 0) {
        setErro(obterMensagemErro(e))
      }
      setErrosCampos(campos)
      setEnviando(false)
    }
  }

  const sufixoDestino = parametros.get('voltarPara')
    ? `?voltarPara=${encodeURIComponent(voltarPara)}`
    : ''

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <h1 className="titulo-pagina">Criar conta</h1>

        <form className="rg-card p-3 p-md-4" onSubmit={enviar} noValidate>
          {erro && <div className="alert alert-danger" role="alert">{erro}</div>}

          <CampoTexto
            id="nome"
            rotulo="Nome"
            valor={nome}
            aoMudar={setNome}
            erro={errosCampos.nome}
            autoComplete="name"
            maxLength={100}
            autoFocus
          />
          <CampoTexto
            id="email"
            rotulo="E-mail"
            tipo="email"
            valor={email}
            aoMudar={setEmail}
            erro={errosCampos.email}
            autoComplete="email"
          />
          <CampoTexto
            id="senha"
            rotulo="Senha"
            tipo="password"
            valor={senha}
            aoMudar={setSenha}
            erro={errosCampos.senha}
            ajuda="Use pelo menos 8 caracteres."
            autoComplete="new-password"
          />
          <CampoTexto
            id="confirmacao"
            rotulo="Repita a senha"
            tipo="password"
            valor={confirmacao}
            aoMudar={setConfirmacao}
            erro={errosCampos.confirmacao}
            autoComplete="new-password"
          />

          <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
            {enviando ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="text-center mt-3">
          Já tem conta? <Link to={`/login${sufixoDestino}`} className="fw-bold">Entrar</Link>
        </p>
      </div>
    </div>
  )
}

export default Cadastro
