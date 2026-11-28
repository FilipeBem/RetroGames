// Capa ilustrativa do jogo, desenhada em SVG a partir do nome e da plataforma (a API não guarda imagem).
// Cada plataforma tem sempre as mesmas cores, o que ajuda a reconhecer o console de relance.

const PALETAS = [
  ['#c2185b', '#ffcf33'],
  ['#1565c0', '#18c7bd'],
  ['#2e7d32', '#ffcf33'],
  ['#6a1b9a', '#18c7bd'],
  ['#e65100', '#1a1033'],
  ['#00838f', '#ffcf33'],
  ['#37474f', '#ff7aa8'],
]

function hash(texto) {
  let valor = 0
  for (let i = 0; i < texto.length; i += 1) {
    valor = (valor * 31 + texto.charCodeAt(i)) >>> 0
  }
  return valor
}

function iniciais(nome) {
  const palavras = nome
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
  if (palavras.length === 0) return '?'
  const letras = palavras.length === 1 ? palavras[0].slice(0, 2) : palavras[0][0] + palavras[1][0]
  return letras.toUpperCase()
}

// Decorativa: o nome do jogo já aparece em texto ao lado, por isso fica escondida de leitores de tela.
function CapaJogo({ nome, plataforma }) {
  const [fundo, destaque] = PALETAS[hash(plataforma || nome) % PALETAS.length]
  const deslocamento = hash(nome) % 5

  return (
    <svg className="capa-jogo" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <rect width="160" height="120" fill={fundo} />
      {/* grade de pixels */}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={`h${i}`} x="0" y={i * 12 + 6} width="160" height="1" fill="#ffffff" opacity="0.12" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`v${i}`} x={i * 12 + 6} y="0" width="1" height="120" fill="#ffffff" opacity="0.12" />
      ))}
      {/* blocos decorativos */}
      <rect x={12 + deslocamento * 6} y="12" width="16" height="16" fill={destaque} />
      <rect x={124 - deslocamento * 4} y="20" width="12" height="12" fill="#ffffff" opacity="0.85" />
      <rect x="0" y="92" width="160" height="28" fill="#1a1033" opacity="0.85" />
      <rect x="0" y="92" width="160" height="3" fill={destaque} />
      <text
        x="80"
        y="68"
        textAnchor="middle"
        fontFamily="'Press Start 2P', monospace"
        fontSize="30"
        fill="#fff7e0"
        stroke="#1a1033"
        strokeWidth="1.5"
        paintOrder="stroke"
      >
        {iniciais(nome)}
      </text>
      <text x="80" y="111" textAnchor="middle" fontFamily="'Press Start 2P', monospace" fontSize="7" fill="#fff7e0">
        {(plataforma || 'RETRO').toUpperCase().slice(0, 22)}
      </text>
    </svg>
  )
}

export default CapaJogo
