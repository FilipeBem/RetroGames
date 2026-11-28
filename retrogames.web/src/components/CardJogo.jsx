import { Link } from 'react-router-dom'
import { formatarPreco } from '../lib/formato'
import CapaJogo from './CapaJogo'

// Componente pequeno: só recebe dados por props. Cartão enxuto (heurística 8):
// capa, plataforma, nome, preço e um botão.
function CardJogo({ jogo }) {
  const esgotado = jogo.estoque === 0

  return (
    <article className="rg-card card-jogo h-100 d-flex flex-column">
      <div className="capa position-relative">
        <CapaJogo nome={jogo.nome} plataforma={jogo.nomePlataforma} />
        {esgotado && <span className="rg-selo esgotado position-absolute top-0 end-0 m-2">Esgotado</span>}
      </div>
      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="mb-1"><span className="rg-selo">{jogo.nomePlataforma}</span></div>
        <h2 className="h5 mb-1">{jogo.nome}</h2>
        <div className="text-muted small mb-2">
          {jogo.anoLancamento} · {jogo.descricaoCondicao}
        </div>
        <div className="mb-3 d-flex flex-wrap gap-1">
          {jogo.nomesGeneros.map((genero) => (
            <span key={genero} className="rg-selo cinza">{genero}</span>
          ))}
        </div>
        <div className="mt-auto d-flex justify-content-between align-items-center gap-2">
          <span className="rg-preco">{formatarPreco(jogo.preco)}</span>
          <Link
            to={`/jogos/${jogo.id}`}
            className="btn btn-outline-primary btn-sm stretched-link"
            aria-label={`Ver detalhes de ${jogo.nome}`}
          >
            Ver detalhes
          </Link>
        </div>
      </div>
    </article>
  )
}

export default CardJogo
