/**
 * Lado da interface: fala com o worker do Pyodide.
 *
 * Garante uma coisa que o worker sozinho não garante: tempo limite. Se o
 * código do aluno entrar em laço infinito, o worker é terminado e um novo
 * sobe na próxima correção.
 */
import type { CasoDeTeste, Relatorio } from '../../tipos/exercicio'

export type EstadoDoExecutor =
  | 'parado'
  | 'carregando_runtime'
  | 'carregando_harness'
  | 'pronto'
  | 'corrigindo'
  | 'falhou'

type Ouvinte = (estado: EstadoDoExecutor) => void

const TEMPO_LIMITE_PADRAO_EM_MS = 5000

export class ExecutorPython {
  #worker: Worker | null = null
  #proximoId = 1
  #pendentes = new Map<number, (relatorio: Relatorio) => void>()
  #estado: EstadoDoExecutor = 'parado'
  #ouvintes = new Set<Ouvinte>()

  get estado() {
    return this.#estado
  }

  observar(ouvinte: Ouvinte) {
    this.#ouvintes.add(ouvinte)
    ouvinte(this.#estado)
    return () => this.#ouvintes.delete(ouvinte)
  }

  #anunciar(estado: EstadoDoExecutor) {
    this.#estado = estado
    for (const ouvinte of this.#ouvintes) ouvinte(estado)
  }

  #garantirWorker(): Worker {
    if (this.#worker) return this.#worker

    const worker = new Worker(new URL('./worker.ts', import.meta.url), {
      type: 'module',
    })

    worker.onmessage = (evento) => {
      const mensagem = evento.data
      if (mensagem.tipo === 'carregando') {
        this.#anunciar(
          mensagem.etapa === 'harness'
            ? 'carregando_harness'
            : 'carregando_runtime',
        )
        return
      }
      if (mensagem.tipo === 'pronto') {
        this.#anunciar('pronto')
        return
      }
      if (mensagem.tipo === 'falha_no_runtime') {
        this.#anunciar('falhou')
        return
      }
      if (mensagem.tipo === 'relatorio') {
        const resolver = this.#pendentes.get(mensagem.id)
        this.#pendentes.delete(mensagem.id)
        this.#anunciar('pronto')
        resolver?.(mensagem.relatorio as Relatorio)
      }
    }

    worker.onerror = () => {
      this.#anunciar('falhou')
      for (const resolver of this.#pendentes.values()) {
        resolver({
          status: 'falha_no_runtime',
          mensagem: 'o worker do Python caiu',
        })
      }
      this.#pendentes.clear()
    }

    this.#worker = worker
    return worker
  }

  /** Começa a baixar o Pyodide antes de o aluno clicar em "testar". */
  aquecer() {
    this.#garantirWorker().postMessage({ tipo: 'preparar' })
  }

  async corrigir(
    codigo: string,
    nomeDaFuncao: string,
    casos: CasoDeTeste[],
    tempoLimiteEmMs = TEMPO_LIMITE_PADRAO_EM_MS,
  ): Promise<Relatorio> {
    const worker = this.#garantirWorker()
    const id = this.#proximoId++
    this.#anunciar('corrigindo')

    return new Promise<Relatorio>((resolver) => {
      const cronometro = setTimeout(() => {
        // Única forma de parar Python em laço infinito: matar o worker.
        this.#pendentes.delete(id)
        this.encerrar()
        resolver({ status: 'tempo_esgotado', limite_em_ms: tempoLimiteEmMs })
      }, tempoLimiteEmMs)

      this.#pendentes.set(id, (relatorio) => {
        clearTimeout(cronometro)
        resolver(relatorio)
      })

      worker.postMessage({ tipo: 'corrigir', id, codigo, nomeDaFuncao, casos })
    })
  }

  encerrar() {
    this.#worker?.terminate()
    this.#worker = null
    this.#anunciar('parado')
  }
}
