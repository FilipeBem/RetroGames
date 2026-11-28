const formatadorPreco = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const formatadorData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const formatadorHora = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
})

// 199.9 -> "R$ 199,90"
export function formatarPreco(valor) {
  return formatadorPreco.format(valor)
}

// "2026-11-22T22:48:00Z" -> "22/11/2026 às 19:48" (no fuso do navegador)
export function formatarDataHora(iso) {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) {
    return ''
  }
  return `${formatadorData.format(data)} às ${formatadorHora.format(data)}`
}

// 1 -> "1 unidade", 3 -> "3 unidades"
export function formatarUnidades(quantidade) {
  return `${quantidade} ${quantidade === 1 ? 'unidade' : 'unidades'}`
}
