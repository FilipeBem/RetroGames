// Logotipo do RetroGames: um controle de videogame em pixels + o nome. Feito para a loja (não é de terceiros).
export function IconeControle({ tamanho = 40 }) {
  return (
    <svg width={tamanho} height={tamanho * (32 / 48)} viewBox="0 0 48 32" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="42" height="22" rx="9" fill="#c2185b" stroke="#fff7e0" strokeWidth="2.5" />
      <rect x="10" y="14" width="12" height="4" fill="#fff7e0" />
      <rect x="14" y="10" width="4" height="12" fill="#fff7e0" />
      <rect x="29" y="11" width="5" height="5" fill="#ffcf33" />
      <rect x="36" y="16" width="5" height="5" fill="#18c7bd" />
    </svg>
  )
}

function Logo() {
  return (
    <span className="rg-marca">
      <IconeControle />
      <span>
        RETRO<span className="destaque">GAMES</span>
      </span>
    </span>
  )
}

export default Logo
