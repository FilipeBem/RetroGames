import axios from 'axios'

// Único arquivo que importa o Axios. baseURL '/api': o proxy do Vite repassa para a API.
// withCredentials: o cookie de sessão vai junto em toda requisição.
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// Rotas em que o 401 é uma resposta esperada: "eu" sem login (visitante) e "login" com senha errada.
const ROTAS_COM_401_ESPERADO = ['/Autenticacao/eu', '/Autenticacao/login']

// Um 401 de qualquer outra rota significa sessão expirada: avisa o AutenticacaoProvider por um evento,
// para ele limpar o usuário e as rotas protegidas levarem ao login.
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const status = erro.response?.status
    const url = erro.config?.url ?? ''
    if (status === 401 && !ROTAS_COM_401_ESPERADO.some((rota) => url.endsWith(rota))) {
      window.dispatchEvent(new Event('sessao:expirada'))
    }
    return Promise.reject(erro)
  },
)

export default api
