/**
 * Roda a solução de referência de cada exercício contra os próprios casos
 * de teste, no mesmo Pyodide que o navegador usa. Pega caso de teste
 * escrito errado antes de o aluno travar nele.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, describe, test } from 'node:test'
import { loadPyodide } from 'pyodide'
import { exerciciosDeFuncoes } from '../src/conteudo/exercicios-de-funcoes.ts'
import type { Relatorio } from '../src/tipos/exercicio.ts'

const caminhoDoHarness = new URL(
  '../src/lib/python/harness.py',
  import.meta.url,
)

let corrigir: (
  codigo: string,
  nome: string,
  casosJson: string,
) => { toJs: (opcoes: unknown) => Relatorio; destroy: () => void }

before(async () => {
  const py = await loadPyodide()
  py.runPython(readFileSync(caminhoDoHarness, 'utf8'))
  corrigir = py.globals.get('corrigir')
}, { timeout: 120_000 })

after(() => {
  // @ts-expect-error liberado só para o processo terminar limpo
  corrigir = undefined
})

function rodar(codigo: string, nome: string, casos: unknown): Relatorio {
  const bruto = corrigir(codigo, nome, JSON.stringify(casos))
  const relatorio = bruto.toJs({ dict_converter: Object.fromEntries })
  bruto.destroy()
  return relatorio
}

describe('exercícios de funções', () => {
  for (const exercicio of exerciciosDeFuncoes) {
    test(`a solução de ${exercicio.nomeDaFuncao} passa em todos os casos`, () => {
      assert.ok(exercicio.solucao, 'exercício sem solução de referência')
      const relatorio = rodar(
        exercicio.solucao,
        exercicio.nomeDaFuncao,
        exercicio.casos,
      )
      assert.equal(relatorio.status, 'ok')
      if (relatorio.status !== 'ok') return
      const falharam = relatorio.casos.filter((caso) => !caso.passou)
      assert.deepEqual(
        falharam.map((caso) => `${caso.nome}: ${caso.erro?.mensagem ?? `obtido ${caso.obtido}, esperado ${caso.esperado}`}`),
        [],
      )
    })

    test(`o código inicial de ${exercicio.nomeDaFuncao} ainda não passa`, () => {
      const relatorio = rodar(
        exercicio.codigoInicial,
        exercicio.nomeDaFuncao,
        exercicio.casos,
      )
      assert.equal(relatorio.status, 'ok')
      if (relatorio.status !== 'ok') return
      assert.ok(
        relatorio.passaram < relatorio.total,
        'o código inicial não pode já resolver o exercício',
      )
    })

    test(`${exercicio.nomeDaFuncao} tem pelo menos um caso limite`, () => {
      assert.ok(
        exercicio.casos.some((caso) => caso.limite),
        'todo exercício precisa de caso limite: é onde a intuição falha',
      )
    })
  }
})
