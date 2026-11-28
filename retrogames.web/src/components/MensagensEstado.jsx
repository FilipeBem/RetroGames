// Toda tela que busca dados trata três estados: carregando, erro e vazio.
// Os três têm o mesmo cuidado visual da loja.

function IconeFantasma({ cor = '#c2185b' }) {
  // Fantasminha em pixels (desenho próprio).
  const linhas = [
    '..XXXXXX..',
    '.XXXXXXXX.',
    'XXXXXXXXXX',
    'XXWWXXWWXX',
    'XXWKXXWKXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XX.XXXX.XX',
    'X..XXXX..X',
  ]
  const cores = { X: cor, W: '#ffffff', K: '#1a1033' }
  return (
    <svg className="icone" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {linhas.flatMap((linha, y) =>
        [...linha].map((letra, x) =>
          cores[letra] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={cores[letra]} /> : null,
        ),
      )}
    </svg>
  )
}

export function Carregando({ texto = 'Carregando...' }) {
  return (
    <div className="rg-estado border-0 bg-transparent" role="status">
      <div className="rg-carregando" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <div className="text-muted fw-bold">{texto}</div>
    </div>
  )
}

export function MensagemErro({ mensagem, aoTentarNovamente }) {
  return (
    <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2 border-2 border-danger" role="alert">
      <span className="fw-bold">{mensagem}</span>
      {aoTentarNovamente && (
        <button type="button" className="btn btn-outline-danger btn-sm" onClick={aoTentarNovamente}>
          Tentar novamente
        </button>
      )}
    </div>
  )
}

// Lista vazia que diz o próximo passo (heurística 10): os filhos trazem o botão ou link.
export function EstadoVazio({ titulo, children }) {
  return (
    <div className="rg-estado">
      <IconeFantasma />
      <h2 className="h5">{titulo}</h2>
      <div className="text-muted">{children}</div>
    </div>
  )
}
