import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import CampoTexto from '../../components/CampoTexto'
import { Carregando } from '../../components/MensagensEstado'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { destinoSeguro } from '../../lib/destino'

function Login() {
  const { entrar, carregando, estaAutenticado } = useAutenticacao()
  const [parametros] = useSearchParams()
  const voltarPara = destinoSeguro(parametros.get('voltarPara'))

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState(null)
  const [errosCampos, setErrosCampos] = useState({})

  if (carregando) {
    return <Carregando texto="Verificando sessão..." />
  }

  // Quem já está logado (ou acabou de entrar) vai direto para o destino.
  if (estaAutenticado) {
    return <Navigate to={voltarPara} replace />
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    setEnviando(true)
    setErro(null)
    setErrosCampos({})
    try {
      await entrar(email.trim(), senha)
      // Com a sessão iniciada, o <Navigate> acima leva ao destino.
    } catch (e) {
      const campos = obterErrosDosCampos(e)
      setErrosCampos(campos)
      // 401 código 6: "E-mail ou senha inválidos." (sem dizer qual dos dois está errado)
      if (Object.keys(campos).length === 0) setErro(obterMensagemErro(e))
      setEnviando(false)
    }
  }

  const sufixoDestino = parametros.get('voltarPara')
    ? `?voltarPara=${encodeURIComponent(voltarPara)}`
    : ''

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <h1 className="titulo-pagina">Entrar</h1>

        {voltarPara !== '/' && (
          <div className="alert alert-info border-2 border-info" role="status">
            Entre na sua conta para continuar.
          </div>
        )}

        <form className="rg-card p-3 p-md-4" onSubmit={enviar} noValidate>
          {erro && <div className="alert alert-danger" role="alert">{erro}</div>}

          <CampoTexto
            id="email"
            rotulo="E-mail"
            tipo="email"
            valor={email}
            aoMudar={setEmail}
            erro={errosCampos.email}
            autoComplete="email"
            autoFocus
          />
          <CampoTexto
            id="senha"
            rotulo="Senha"
            tipo="password"
            valor={senha}
            aoMudar={setSenha}
            erro={errosCampos.senha}
            autoComplete="current-password"
          />

          <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="text-center mt-3">
          Ainda não tem conta? <Link to={`/cadastro${sufixoDestino}`} className="fw-bold">Cadastre-se</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
