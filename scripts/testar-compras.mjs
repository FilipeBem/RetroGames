// Roda os casos de teste do Módulo de Compras (versão básica, C01 a C05) contra a SUA API e escreve o resultado
// REAL em docs/TESTES_COMPRAS.md. Nada aqui é estimado: cada linha vem da resposta da API.
//
// Uso (na raiz do repositório, com a API rodando e o MySQL ligado, banco com o script 005 executado):
//   node scripts/testar-compras.mjs [url-da-api]        (padrão: http://localhost:5080)
// Exige Node 20 ou mais novo. O script CRIA usuários e pedidos de teste e BAIXA o estoque de um jogo:
// no fim, ele imprime o SQL que desfaz isso (também gravado em database/limpeza_compras.sql).
import { writeFileSync } from 'node:fs'

const BASE = (process.argv[2] ?? 'http://localhost:5080').replace(/\/$/, '')
const SUFIXO = Date.now()
const EMAIL = `teste-${SUFIXO}@retrogames.test`
const EMAIL_2 = `teste2-${SUFIXO}@retrogames.test`
const SENHA = 'senha-de-teste-1'

class Jar {
  constructor() { this.cookies = new Map() }
  guardar(headers) {
    for (const linha of headers.getSetCookie?.() ?? []) {
      const [par, ...atributos] = linha.split(';').map((p) => p.trim())
      const i = par.indexOf('=')
      const nome = par.slice(0, i)
      const valor = par.slice(i + 1)
      const expirado = atributos.some((a) => /^max-age=0$/i.test(a)) ||
        atributos.some((a) => /^expires=/i.test(a) && new Date(a.slice(8)) < new Date())
      if (!valor || expirado) this.cookies.delete(nome)
      else this.cookies.set(nome, valor)
    }
  }
  cabecalho() { return [...this.cookies].map(([n, v]) => `${n}=${v}`).join('; ') }
}

async function req(metodo, caminho, { corpo, jar } = {}) {
  const cabecalhos = {}
  let body
  if (corpo !== undefined) { body = JSON.stringify(corpo); cabecalhos['Content-Type'] = 'application/json' }
  if (jar && jar.cookies.size) cabecalhos.Cookie = jar.cabecalho()
  try {
    const r = await fetch(BASE + caminho, { method: metodo, headers: cabecalhos, body })
    jar?.guardar(r.headers)
    const texto = await r.text()
    let json = null
    try { json = JSON.parse(texto) } catch { /* sem JSON */ }
    return { status: r.status, json, texto, headers: r.headers }
  } catch (e) {
    return { status: 0, json: null, texto: String(e.cause?.code ?? e.message), headers: new Headers() }
  }
}

const linhas = []
function registrar(n, requisito, descricao, esperado, r, ok, extra = '') {
  const codigo = r.json?.responseCode
  const obtido = `${r.status === 0 ? 'sem resposta (' + r.texto + ')' : r.status}` +
    (codigo !== undefined ? ` / responseCode ${codigo}` : '') + (extra ? ` / ${extra}` : '')
  linhas.push({ n, requisito, descricao, esperado, obtido, ok })
  console.log(`${ok ? 'OK    ' : 'FALHA '} #${n} [${requisito}] ${descricao} -> ${obtido}`)
}
const campos = (r) => Object.keys(r.json?.data ?? {})
const dinheiro = (v) => Math.round(Number(v) * 100) / 100

async function estoqueDe(id) {
  const r = await req('GET', `/api/Jogo/${id}`)
  return r.json?.data?.estoque
}

async function main() {
  const anonimo = new Jar()
  const cliente = new Jar()
  const cliente2 = new Jar()
  const baixas = new Map() // idJogo -> quantidade baixada pelo teste

  // Catálogo: escolhe jogos reais para os casos
  const lista = await req('GET', '/api/Jogo?tamanhoPagina=100')
  const jogos = lista.json?.data?.itens ?? []
  if (lista.status !== 200 || jogos.length === 0) {
    console.error('Não consegui ler o catálogo. A API está rodando em ' + BASE + ' e o banco tem dados de exemplo?')
    process.exit(1)
  }
  const comEstoque = jogos.filter((j) => j.estoque >= 3 && j.estoque <= 9)
  const jogoA = comEstoque[0] ?? jogos.find((j) => j.estoque >= 3)
  const jogoB = comEstoque[1] ?? jogos.find((j) => j.estoque >= 3 && j.id !== jogoA?.id)
  const jogoLimite = jogos.find((j) => j.estoque >= 1 && j.estoque <= 9 && j.id !== jogoA?.id && j.id !== jogoB?.id)
  if (!jogoA || !jogoB || !jogoLimite) {
    console.error('O catálogo precisa de 3 jogos ativos com estoque de 1 a 9 (e 2 deles com 3 ou mais). Veja database/002_dados_exemplo.sql.')
    process.exit(1)
  }

  // ---------------- C04: sem sessão
  let r = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: jogoA.id, quantidade: 1 }] }, jar: anonimo })
  registrar(1, 'C04', 'POST /api/Pedido sem login', '401, responseCode 4', r, r.status === 401 && r.json?.responseCode === 4)

  r = await req('GET', '/api/Pedido/meus', { jar: anonimo })
  registrar(2, 'C05', 'GET /api/Pedido/meus sem login', '401, responseCode 4', r, r.status === 401 && r.json?.responseCode === 4)

  // ---------------- C01: cadastro
  r = await req('POST', '/api/Autenticacao/cadastrar', { corpo: { nome: '', email: 'abc', senha: '123' }, jar: new Jar() })
  registrar(3, 'C01', 'Cadastro com nome vazio, e-mail mal formado e senha curta', '400, responseCode 3, campos nome, email e senha em data', r,
    r.status === 400 && r.json?.responseCode === 3 && ['nome', 'email', 'senha'].every((c) => campos(r).includes(c)), `campos: ${campos(r).join(', ')}`)

  r = await req('POST', '/api/Autenticacao/cadastrar', { corpo: { nome: 'Cliente Teste', email: EMAIL, senha: SENHA }, jar: cliente })
  const setCookie = (r.headers.getSetCookie?.() ?? []).find((c) => c.startsWith('retrogames.sessao=')) ?? ''
  const semHash = !/hash/i.test(r.texto) && !r.texto.includes(SENHA)
  registrar(4, 'C01', 'Cadastro válido (sem estar logado)', '201, responseCode 0, cookie de sessão, perfil Cliente, sem hash nem senha na resposta', r,
    r.status === 201 && r.json?.responseCode === 0 && !!setCookie && r.json?.data?.perfil === 'Cliente' && semHash,
    `perfil: ${r.json?.data?.perfil}, cookie: ${!!setCookie}, sem hash/senha: ${semHash}`)

  r = await req('GET', '/api/Autenticacao/eu', { jar: cliente })
  registrar(5, 'C01/C02', 'GET /api/Autenticacao/eu logo após o cadastro', '200, a sessão já começou (perfil Cliente)', r,
    r.status === 200 && r.json?.data?.perfil === 'Cliente' && r.json?.data?.email?.toLowerCase() === EMAIL)

  r = await req('POST', '/api/Autenticacao/cadastrar', { corpo: { nome: 'Outro', email: EMAIL.toUpperCase(), senha: SENHA }, jar: new Jar() })
  registrar(6, 'C01', 'Cadastro com e-mail já usado (maiúsculas/minúsculas não importam)', '409, responseCode 106', r, r.status === 409 && r.json?.responseCode === 106)

  r = await req('POST', '/api/Plataforma', { corpo: { nome: 'x', fabricante: 'x', anoLancamento: 2000 }, jar: cliente })
  registrar(7, 'C02', 'Cliente tenta gravar plataforma (rota de administrador)', '403, responseCode 5', r, r.status === 403 && r.json?.responseCode === 5)

  // ---------------- C04: validação de formato (400, código 3)
  r = await req('POST', '/api/Pedido', { corpo: { itens: [] }, jar: cliente })
  registrar(8, 'C04', 'Pedido sem itens', '400, responseCode 3', r, r.status === 400 && r.json?.responseCode === 3)

  r = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: jogoA.id, quantidade: 0 }] }, jar: cliente })
  const r2 = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: jogoA.id, quantidade: 11 }] }, jar: cliente })
  registrar(9, 'C04', 'Quantidade 0 e quantidade 11', '400, responseCode 3 nas duas', r,
    r.status === 400 && r.json?.responseCode === 3 && r2.status === 400 && r2.json?.responseCode === 3, `quantidade 0: ${r.status}; quantidade 11: ${r2.status}`)

  r = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: jogoA.id, quantidade: 1 }, { idJogo: jogoA.id, quantidade: 1 }] }, jar: cliente })
  registrar(10, 'C04', 'Mesmo jogo duas vezes no pedido', '400, responseCode 3', r, r.status === 400 && r.json?.responseCode === 3)

  // ---------------- C04: regras de negócio
  r = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: 999999, quantidade: 1 }] }, jar: cliente })
  registrar(11, 'C04', 'Jogo inexistente', '400, responseCode 110', r, r.status === 400 && r.json?.responseCode === 110)

  const inativo = (await req('GET', '/api/Jogo/16', { jar: anonimo })).status === 404 ? 16 : null
  r = inativo
    ? await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: inativo, quantidade: 1 }] }, jar: cliente })
    : { status: 0, json: null, texto: 'jogo 16 não está inativo neste banco', headers: new Headers() }
  registrar(12, 'C04', 'Jogo inativo (Tekken 3, id 16 dos dados de exemplo)', '400, responseCode 110', r, r.status === 400 && r.json?.responseCode === 110)

  // Estoque insuficiente não grava nada
  const meusAntes = (await req('GET', '/api/Pedido/meus', { jar: cliente })).json?.data?.length ?? -1
  const estoqueAntesLimite = await estoqueDe(jogoLimite.id)
  r = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: jogoLimite.id, quantidade: estoqueAntesLimite + 1 }] }, jar: cliente })
  const estoqueDepoisLimite = await estoqueDe(jogoLimite.id)
  const meusDepois = (await req('GET', '/api/Pedido/meus', { jar: cliente })).json?.data?.length ?? -2
  registrar(13, 'C04', `Estoque insuficiente (${jogoLimite.nome}: ${estoqueAntesLimite} em estoque, pede ${estoqueAntesLimite + 1})`,
    '409, responseCode 111; nenhum pedido criado e estoque igual', r,
    r.status === 409 && r.json?.responseCode === 111 && estoqueDepoisLimite === estoqueAntesLimite && meusDepois === meusAntes,
    `estoque ${estoqueAntesLimite} -> ${estoqueDepoisLimite}; pedidos ${meusAntes} -> ${meusDepois}; mensagem: "${r.json?.errorMessage}"`)

  // Transação: o primeiro item é válido, o segundo não tem estoque. Nada pode ser gravado.
  const estoqueAntesA = await estoqueDe(jogoA.id)
  r = await req('POST', '/api/Pedido', {
    corpo: { itens: [{ idJogo: jogoA.id, quantidade: 1 }, { idJogo: jogoLimite.id, quantidade: estoqueAntesLimite + 1 }] }, jar: cliente,
  })
  const estoqueDepoisA = await estoqueDe(jogoA.id)
  const meusDepois2 = (await req('GET', '/api/Pedido/meus', { jar: cliente })).json?.data?.length ?? -2
  registrar(14, 'C04', 'Pedido com um item bom e um sem estoque: tudo ou nada', '409, responseCode 111; o item bom também não é gravado nem baixado', r,
    r.status === 409 && r.json?.responseCode === 111 && estoqueDepoisA === estoqueAntesA && meusDepois2 === meusAntes,
    `estoque do jogo bom ${estoqueAntesA} -> ${estoqueDepoisA}; pedidos ${meusAntes} -> ${meusDepois2}`)

  // ---------------- C04: compra completa
  const precoA = jogoA.preco
  const precoB = jogoB.preco
  const estoqueAntesB = await estoqueDe(jogoB.id)
  r = await req('POST', '/api/Pedido', {
    // valorUnitario/valorTotal falsos: a API deve ignorar e usar o preço do banco
    corpo: { itens: [{ idJogo: jogoA.id, quantidade: 2, valorUnitario: 0.01 }, { idJogo: jogoB.id, quantidade: 1, valorUnitario: 0.01 }], valorTotal: 0.01 },
    jar: cliente,
  })
  baixas.set(jogoA.id, (baixas.get(jogoA.id) ?? 0) + 2)
  baixas.set(jogoB.id, (baixas.get(jogoB.id) ?? 0) + 1)
  const pedido = r.json?.data
  const totalEsperado = dinheiro(precoA * 2 + precoB)
  const estoqueDepoisA2 = await estoqueDe(jogoA.id)
  const estoqueDepoisB = await estoqueDe(jogoB.id)
  const itemA = pedido?.itens?.find((i) => i.idJogo === jogoA.id)
  registrar(15, 'C04', `Compra válida: 2 x ${jogoA.nome} + 1 x ${jogoB.nome}, com preços falsos no corpo`,
    '201, responseCode 0, pedido Pendente, total e preços do banco, estoque baixado', r,
    r.status === 201 && r.json?.responseCode === 0 && pedido?.descricaoSituacao === 'Pendente' && dinheiro(pedido?.valorTotal) === totalEsperado &&
      dinheiro(itemA?.valorUnitario) === dinheiro(precoA) && estoqueDepoisA2 === estoqueAntesA - 2 && estoqueDepoisB === estoqueAntesB - 1,
    `situação ${pedido?.descricaoSituacao}; total ${pedido?.valorTotal} (esperado ${totalEsperado}); estoque ${jogoA.nome} ${estoqueAntesA} -> ${estoqueDepoisA2}`)

  const dataPedido = new Date(pedido?.data ?? '')
  const diferenca = Math.abs(Date.now() - dataPedido.getTime())
  registrar(16, 'C04', 'Data do pedido em UTC (termina com Z) e igual a "agora"', 'data ISO com Z, diferença de até 1 minuto', r,
    /Z$/.test(pedido?.data ?? '') && diferenca < 60_000, `data: ${pedido?.data}`)

  // segundo pedido, para conferir a ordem
  r = await req('POST', '/api/Pedido', { corpo: { itens: [{ idJogo: jogoA.id, quantidade: 1 }] }, jar: cliente })
  baixas.set(jogoA.id, (baixas.get(jogoA.id) ?? 0) + 1)
  const segundoId = r.json?.data?.id

  // ---------------- C05: meus pedidos
  r = await req('GET', '/api/Pedido/meus', { jar: cliente })
  const meus = r.json?.data ?? []
  registrar(17, 'C05', 'Meus pedidos: mais recente primeiro, com situação, total e itens (jogo, quantidade, preço pago)',
    '200; o 2º pedido vem antes do 1º; itens com nomeJogo, quantidade e valorUnitario', r,
    r.status === 200 && meus.length === 2 && meus[0].id === segundoId && meus[1].id === pedido?.id &&
      meus[1].itens?.length === 2 && meus[1].itens.every((i) => i.nomeJogo && i.quantidade > 0 && i.valorUnitario > 0) && !!meus[0].descricaoSituacao,
    `ids na ordem: ${meus.map((p) => p.id).join(', ')}`)

  r = await req('POST', '/api/Autenticacao/cadastrar', { corpo: { nome: 'Cliente Dois', email: EMAIL_2, senha: SENHA }, jar: cliente2 })
  r = await req('GET', '/api/Pedido/meus', { jar: cliente2 })
  registrar(18, 'C05', 'Meus pedidos de OUTRO cliente: só os dele', '200, lista vazia (não vê os pedidos do primeiro cliente)', r,
    r.status === 200 && (r.json?.data ?? []).length === 0, `pedidos: ${(r.json?.data ?? []).length}`)

  await req('POST', '/api/Autenticacao/logout', { jar: cliente })
  r = await req('GET', '/api/Pedido/meus', { jar: cliente })
  registrar(19, 'C05', 'Meus pedidos depois do logout', '401, responseCode 4', r, r.status === 401 && r.json?.responseCode === 4)

  return baixas
}

const baixas = await main()

const total = linhas.length
const falhas = linhas.filter((l) => !l.ok)
console.log(`\n${total - falhas.length}/${total} casos como esperado.`)

// SQL que desfaz o que o teste fez no banco
const sqlLimpeza = [
  '-- Limpeza dos dados criados por scripts/testar-compras.mjs (gerado em ' + new Date().toLocaleString('pt-BR') + ')',
  'USE retrogames;',
  `DELETE FROM tb_item_pedido WHERE co_pedido IN (SELECT co_seq_pedido FROM tb_pedido WHERE co_usuario IN (SELECT co_seq_usuario FROM tb_usuario WHERE ds_email LIKE 'teste%@retrogames.test'));`,
  `DELETE FROM tb_pedido WHERE co_usuario IN (SELECT co_seq_usuario FROM tb_usuario WHERE ds_email LIKE 'teste%@retrogames.test');`,
  `DELETE FROM tb_usuario WHERE ds_email LIKE 'teste%@retrogames.test';`,
  '-- Devolve o estoque que os pedidos de teste baixaram:',
  ...[...baixas].map(([id, qtd]) => `UPDATE tb_jogo SET qt_estoque = qt_estoque + ${qtd} WHERE co_seq_jogo = ${id};`),
  '',
].join('\n')
writeFileSync('database/limpeza_compras.sql', sqlLimpeza, 'utf8')

const agora = new Date().toLocaleString('pt-BR')
let md = `# Testes do Módulo de Compras (versão básica)\n\n> Resultado gerado automaticamente por \`scripts/testar-compras.mjs\` em ${agora}, contra ${BASE}.\n` +
  '> Cada linha vem da resposta real da API; nada foi estimado.\n\n' +
  '| # | Req. | Caso | Esperado | Obtido | Resultado |\n|---|---|---|---|---|---|\n'
for (const l of linhas) md += `| ${l.n} | ${l.requisito} | ${l.descricao} | ${l.esperado} | ${l.obtido.replaceAll('|', '/')} | ${l.ok ? 'OK' : '**FALHOU**'} |\n`
md += `\n**${total - falhas.length} de ${total} casos como esperado.**\n`
if (falhas.length) md += `\nCasos que não deram o esperado: ${falhas.map((l) => '#' + l.n).join(', ')}. Investigue a causa antes de entregar.\n`
md += '\nOs dados de teste (usuários `teste*@retrogames.test`, pedidos e a baixa de estoque) saem do banco com `database/limpeza_compras.sql`.\n'
writeFileSync('docs/TESTES_COMPRAS.md', md, 'utf8')
console.log('Escrito em docs/TESTES_COMPRAS.md e database/limpeza_compras.sql (execute no Workbench para limpar os dados de teste).')
process.exit(falhas.length ? 2 : 0)
