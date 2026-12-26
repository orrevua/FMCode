/// <reference lib="webworker" />
/**
 * Worker que hospeda o Pyodide.
 *
 * Fica num worker por dois motivos: o carregamento de ~13 MB não trava a
 * interface, e um laço infinito do aluno é interrompido com `terminate()`
 * — não existe outro jeito de parar Python em execução no navegador.
 */
import harness from './harness.py?raw'
import type { CasoDeTeste } from '../../tipos/exercicio'

type Pedido =
  | { tipo: 'preparar' }
  | {
      tipo: 'corrigir'
      id: number
      codigo: string
      nomeDaFuncao: string
      casos: CasoDeTeste[]
    }

type Pyodide = {
  runPython: (codigo: string) => unknown
  globals: { get: (nome: string) => unknown }
}

let pyodide: Pyodide | null = null
let preparando: Promise<Pyodide> | null = null

async function preparar(): Promise<Pyodide> {
  if (pyodide) return pyodide
  if (preparando) return preparando

  preparando = (async () => {
    postMessage({ tipo: 'carregando', etapa: 'runtime' })
    const modulo = (await import(
      /* @vite-ignore */ new URL('/pyodide/pyodide.mjs', self.location.origin).href
    )) as {
      loadPyodide: (opcoes: { indexURL: string }) => Promise<Pyodide>
    }
    const py = await modulo.loadPyodide({ indexURL: '/pyodide/' })
    postMessage({ tipo: 'carregando', etapa: 'harness' })
    py.runPython(harness)
    pyodide = py
    postMessage({ tipo: 'pronto' })
    return py
  })()

  try {
    return await preparando
  } catch (erro) {
    preparando = null
    throw erro
  }
}

self.onmessage = async (evento: MessageEvent<Pedido>) => {
  const pedido = evento.data

  if (pedido.tipo === 'preparar') {
    try {
      await preparar()
    } catch (erro) {
      postMessage({ tipo: 'falha_no_runtime', mensagem: String(erro) })
    }
    return
  }

  if (pedido.tipo === 'corrigir') {
    try {
      const py = await preparar()
      const corrigir = py.globals.get('corrigir') as (
        codigo: string,
        nomeDaFuncao: string,
        casosJson: string,
      ) => { toJs: (opcoes: unknown) => unknown; destroy: () => void }

      const bruto = corrigir(
        pedido.codigo,
        pedido.nomeDaFuncao,
        JSON.stringify(pedido.casos),
      )
      const relatorio = bruto.toJs({ dict_converter: Object.fromEntries })
      bruto.destroy()
      postMessage({ tipo: 'relatorio', id: pedido.id, relatorio })
    } catch (erro) {
      postMessage({
        tipo: 'relatorio',
        id: pedido.id,
        relatorio: { status: 'falha_no_runtime', mensagem: String(erro) },
      })
    }
  }
}
