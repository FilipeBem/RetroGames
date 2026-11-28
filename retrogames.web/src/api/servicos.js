import api from './api'

// Uma função por endpoint. Cada uma devolve o campo "data" do envelope (resposta.data.data).

export const plataformaApi = {
  listar: async () => (await api.get('/Plataforma')).data.data,
  // dados: { nome, fabricante, anoLancamento }
  inserir: async (dados) => (await api.post('/Plataforma', dados)).data.data,
  alterar: async (id, dados) => (await api.put(`/Plataforma/${id}`, dados)).data.data,
  excluir: async (id) => {
    await api.delete(`/Plataforma/${id}`)
  },
}

export const generoApi = {
  listar: async () => (await api.get('/Genero')).data.data,
}

export const condicaoJogoApi = {
  listar: async () => (await api.get('/CondicaoJogo')).data.data,
}

export const jogoApi = {
  // parametros: { busca, idPlataforma, idGenero, incluirInativos, pagina, tamanhoPagina }
  listar: async (parametros) => (await api.get('/Jogo', { params: parametros })).data.data,
  buscarPorId: async (id) => (await api.get(`/Jogo/${id}`)).data.data,
  // dados: { nome, descricao, anoLancamento, preco, estoque, idPlataforma, idCondicaoJogo, idsGeneros }
  inserir: async (dados) => (await api.post('/Jogo', dados)).data.data,
  // na alteração, dados também leva "ativo"
  alterar: async (id, dados) => (await api.put(`/Jogo/${id}`, dados)).data.data,
  desativar: async (id) => {
    await api.delete(`/Jogo/${id}`)
  },
}

export const autenticacaoApi = {
  entrar: async (email, senha) => (await api.post('/Autenticacao/login', { email, senha })).data.data,
  // C01: cadastra o cliente e já inicia a sessão
  cadastrar: async (nome, email, senha) =>
    (await api.post('/Autenticacao/cadastrar', { nome, email, senha })).data.data,
  sair: async () => {
    await api.post('/Autenticacao/logout')
  },
  // 401 aqui significa visitante: é normal
  usuarioAtual: async () => (await api.get('/Autenticacao/eu')).data.data,
}

export const pedidoApi = {
  // C04: itens = [{ idJogo, quantidade }]. O preço nunca é enviado: a API lê do banco.
  criar: async (itens) => (await api.post('/Pedido', { itens })).data.data,
  // C05: pedidos do usuário logado, do mais recente para o mais antigo
  listarMeus: async () => (await api.get('/Pedido/meus')).data.data,
}
