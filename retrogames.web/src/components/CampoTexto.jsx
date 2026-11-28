import { useState } from 'react'

// Rótulo + campo + mensagem de erro logo abaixo do campo (heurística 9).
// Com tipo="password", acrescenta o botão Mostrar/Ocultar, para quem digitou errado conferir a senha.
function CampoTexto({ id, rotulo, tipo = 'text', valor, aoMudar, erro, ajuda, ...resto }) {
  const [visivel, setVisivel] = useState(false)
  const ehSenha = tipo === 'password'
  const descricoes = [ajuda ? `${id}-ajuda` : null, erro ? `${id}-erro` : null].filter(Boolean).join(' ')

  const campo = (
    <input
      id={id}
      name={id}
      type={ehSenha && visivel ? 'text' : tipo}
      className={`form-control ${erro ? 'is-invalid' : ''}`}
      value={valor}
      onChange={(e) => aoMudar(e.target.value)}
      aria-invalid={erro ? 'true' : undefined}
      aria-describedby={descricoes || undefined}
      {...resto}
    />
  )

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{rotulo}</label>
      {ehSenha ? (
        <div className="input-group has-validation">
          {campo}
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={() => setVisivel((v) => !v)}
            aria-pressed={visivel}
          >
            {visivel ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      ) : (
        campo
      )}
      {ajuda && <div id={`${id}-ajuda`} className="form-text">{ajuda}</div>}
      {erro && (
        <div id={`${id}-erro`} className="invalid-feedback d-block fw-bold">
          {erro}
        </div>
      )}
    </div>
  )
}

export default CampoTexto
