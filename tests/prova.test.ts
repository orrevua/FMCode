import assert from 'node:assert/strict'
import { test } from 'node:test'
import { conferir, embaralharPassos } from '../src/dominio/prova.ts'
import { provasDeFuncoes } from '../src/conteudo/provas-de-funcoes.ts'

for (const prova of provasDeFuncoes) {
  test(`${prova.id}: a ordem correta fecha`, () => {
    const resultado = conferir(prova, prova.ordemCorreta)
    assert.equal(resultado.certa, true, resultado.mensagem)
  })

  test(`${prova.id}: todo id da ordem existe, e nenhum é distrator`, () => {
    for (const id of prova.ordemCorreta) {
      const passo = prova.passos.find((item) => item.id === id)
      assert.ok(passo, `passo ${id} não existe`)
      assert.ok(!passo.distrator, `${id} está na ordem e marcado como distrator`)
    }
  })

  test(`${prova.id}: tem distrator, e usá-lo reprova`, () => {
    const distrator = prova.passos.find((passo) => passo.distrator)
    assert.ok(distrator, 'prova sem distrator não obriga a escolher nada')
    const comDistrator = [prova.ordemCorreta[0], distrator.id]
    const resultado = conferir(prova, comDistrator)
    assert.equal(resultado.certa, false)
    assert.equal(resultado.primeiroErro, 1)
  })

  test(`${prova.id}: prova incompleta não passa`, () => {
    const resultado = conferir(prova, prova.ordemCorreta.slice(0, -1))
    assert.equal(resultado.certa, false)
    assert.equal(resultado.primeiroErro, prova.ordemCorreta.length - 1)
  })

  test(`${prova.id}: todo passo tem comentário no gabarito`, () => {
    for (const passo of prova.passos) {
      assert.ok(passo.comentario.length > 20, `${passo.id} sem comentário útil`)
    }
  })

  test(`${prova.id}: o embaralhamento é estável e não perde passo`, () => {
    const primeira = embaralharPassos(prova).map((passo) => passo.id)
    const segunda = embaralharPassos(prova).map((passo) => passo.id)
    assert.deepEqual(primeira, segunda)
    assert.equal(primeira.length, prova.passos.length)
  })
}

test('trocar dois passos de lugar aponta a primeira posição errada', () => {
  const prova = provasDeFuncoes[0]
  const trocada = [...prova.ordemCorreta]
  ;[trocada[1], trocada[2]] = [trocada[2], trocada[1]]
  const resultado = conferir(prova, trocada)
  assert.equal(resultado.certa, false)
  assert.equal(resultado.primeiroErro, 1)
})
