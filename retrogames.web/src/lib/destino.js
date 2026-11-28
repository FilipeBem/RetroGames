// O destino depois do login vem da URL (?voltarPara=...). Só aceita caminhos do próprio site:
// "/carrinho" vale; "https://outro-site.com" ou "//outro-site.com" não (evita redirecionar o usuário para fora).
export function destinoSeguro(valor) {
  if (typeof valor === 'string' && valor.startsWith('/') && !valor.startsWith('//') && !valor.startsWith('/\\')) {
    return valor
  }
  return '/'
}
