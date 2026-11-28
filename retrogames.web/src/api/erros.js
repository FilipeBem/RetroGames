// Transforma uma falha de requisição em mensagem para o usuário.
export function obterMensagemErro(erro) {
  const resposta = erro?.response
  if (!resposta) {
    return 'Não foi possível conectar ao servidor.'
  }

  // Erro da API: o envelope traz errorMessage. Se não vier (por exemplo, o proxy sem API por trás),
  // trata como falta de conexão.
  return resposta.data?.errorMessage || 'Não foi possível conectar ao servidor.'
}

// O responseCode do envelope (3 = dado inválido, 6 = credenciais inválidas, 106 = e-mail já cadastrado...).
export function obterCodigoErro(erro) {
  return erro?.response?.data?.responseCode ?? null
}

// Com responseCode 3 (400), devolve { campo: mensagem } para mostrar ao lado de cada campo.
// Nos demais casos, devolve {}.
export function obterErrosDosCampos(erro) {
  const envelope = erro?.response?.data
  if (envelope?.responseCode !== 3 || !envelope.data || typeof envelope.data !== 'object') {
    return {}
  }

  return Object.fromEntries(
    Object.entries(envelope.data).map(([campo, mensagens]) => [
      campo,
      Array.isArray(mensagens) ? mensagens[0] : String(mensagens),
    ]),
  )
}
