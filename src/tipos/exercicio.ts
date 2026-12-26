/** Tipos do exercício de programação e do relatório que o harness devolve. */

export type CasoDeTeste = {
  nome: string
  /** Argumentos como literais Python, na ordem da assinatura. */
  argumentos: string[]
  /** Resultado esperado, também como literal Python. */
  esperado: string
  /** Caso limite (relação vazia, conjunto unitário…): mostrado em destaque. */
  limite?: boolean
  /** Dica exibida só quando este caso falha. */
  dica?: string
  /** Caso oculto: o aluno vê que falhou, mas não os valores. */
  oculto?: boolean
}

export type Exercicio = {
  id: string
  titulo: string
  /** Enunciado em Markdown leve (parágrafos e `código`). */
  enunciado: string
  nomeDaFuncao: string
  assinatura: string
  codigoInicial: string
  casos: CasoDeTeste[]
  /** Solução de referência, usada nos testes do projeto — nunca enviada ao aluno. */
  solucao?: string
}

export type ErroDoCaso = {
  tipo: string
  mensagem: string
  traceback?: string
}

export type RelatorioDoCaso = {
  nome: string
  limite: boolean
  dica: string | null
  passou: boolean
  argumentos: string[]
  esperado: string | null
  obtido: string | null
  saida: string
  erro: ErroDoCaso | null
}

export type Relatorio =
  | {
      status: 'ok'
      total: number
      passaram: number
      tudo_certo: boolean
      casos: RelatorioDoCaso[]
    }
  | {
      status: 'erro_de_definicao'
      tipo_do_erro: string
      mensagem: string
      traceback: string
    }
  | {
      status: 'funcao_ausente'
      nome_da_funcao: string
      definidos: string[]
    }
  | {
      status: 'tempo_esgotado'
      limite_em_ms: number
    }
  | {
      status: 'falha_no_runtime'
      mensagem: string
    }
