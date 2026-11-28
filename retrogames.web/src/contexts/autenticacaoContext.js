import { createContext } from 'react'

// Guarda quem está logado. Valor: { usuario, carregando, estaAutenticado, ehAdministrador, entrar, cadastrar, sair }
export const AutenticacaoContext = createContext(null)
