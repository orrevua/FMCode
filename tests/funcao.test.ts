import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  compor,
  diagnosticar,
  imagemDoSubconjunto,
  imagemInversa,
  inverter,
  saoIguais,
  type FuncaoFinita,
} from '../src/dominio/funcao.ts'

/** f: {1,2,3} → {1,4,9,10}, f(x) = x², o exemplo do trabalho. */
const quadrado: FuncaoFinita = {
  dominio: ['1', '2', '3'],
  contradominio: ['1', '4', '9', '10'],
  leva: { '1': '1', '2': '4', '3': '9' },
}

/** f: {-2,-1,0,1,2} → {0,1,4}, x², que colide -2 com 2 e -1 com 1. */
const quadradoComSimetria: FuncaoFinita = {
  dominio: ['-2', '-1', '0', '1', '2'],
  contradominio: ['0', '1', '4'],
  leva: { '-2': '4', '-1': '1', '0': '0', '1': '1', '2': '4' },
}

/** f(x) = x + 1 de {1,2,3} em {2,3,4}: bijetiva. */
const somaUm: FuncaoFinita = {
  dominio: ['1', '2', '3'],
  contradominio: ['2', '3', '4'],
  leva: { '1': '2', '2': '3', '3': '4' },
}

test('função com uma entrada sem seta ainda não é função', () => {
  const incompleta: FuncaoFinita = { ...somaUm, leva: { '1': '2', '3': '4' } }
  const d = diagnosticar(incompleta)
  assert.equal(d.bemDefinida.vale, false)
  assert.deepEqual(d.bemDefinida.semImagem, ['2'])
  assert.equal(d.bijetiva, false)
})

test('x² não é injetiva e aponta quem colidiu', () => {
  const d = diagnosticar(quadradoComSimetria)
  assert.equal(d.injetiva.vale, false)
  assert.deepEqual(d.injetiva.colisoes, [
    { destino: '1', origens: ['-1', '1'] },
    { destino: '4', origens: ['-2', '2'] },
  ])
  assert.equal(d.sobrejetiva.vale, true)
})

test('x² em {1,4,9,10} não é sobrejetiva e aponta o 10', () => {
  const d = diagnosticar(quadrado)
  assert.equal(d.injetiva.vale, true)
  assert.equal(d.sobrejetiva.vale, false)
  assert.deepEqual(d.sobrejetiva.naoAtingidos, ['10'])
  assert.deepEqual(d.imagem, ['1', '4', '9'])
})

test('x + 1 é bijetiva', () => {
  assert.equal(diagnosticar(somaUm).bijetiva, true)
})

test('domínio vazio: bem definida, injetiva, e sobrejetiva só se o contradomínio for vazio', () => {
  const vaziaParaVazio: FuncaoFinita = { dominio: [], contradominio: [], leva: {} }
  const d = diagnosticar(vaziaParaVazio)
  assert.equal(d.bemDefinida.vale, true)
  assert.equal(d.injetiva.vale, true)
  assert.equal(d.sobrejetiva.vale, true)
  assert.equal(d.bijetiva, true)

  const vaziaParaUm: FuncaoFinita = { dominio: [], contradominio: ['a'], leva: {} }
  assert.equal(diagnosticar(vaziaParaUm).sobrejetiva.vale, false)
})

test('composição aplica f e depois g, como (g∘f)(2) = g(f(2)) = 9', () => {
  // O exemplo do trabalho: f(x) = x+1 de A em B, g(x) = x² de B em C.
  const f: FuncaoFinita = {
    dominio: ['1', '2', '3'],
    contradominio: ['2', '3', '4'],
    leva: { '1': '2', '2': '3', '3': '4' },
  }
  const g: FuncaoFinita = {
    dominio: ['2', '3', '4'],
    contradominio: ['4', '9', '16'],
    leva: { '2': '4', '3': '9', '4': '16' },
  }
  const resultado = compor(g, f)
  assert.equal(resultado.ok, true)
  if (!resultado.ok) return
  assert.equal(resultado.funcao.leva['2'], '9')
  assert.deepEqual(resultado.funcao.dominio, ['1', '2', '3'])
  assert.deepEqual(resultado.funcao.contradominio, ['4', '9', '16'])
})

test('composição falha quando a imagem de f não cabe no domínio de g', () => {
  const g: FuncaoFinita = {
    dominio: ['5'],
    contradominio: ['25'],
    leva: { '5': '25' },
  }
  const resultado = compor(g, somaUm)
  assert.equal(resultado.ok, false)
  if (resultado.ok) return
  assert.deepEqual(resultado.forasDoDominio, ['2', '3', '4'])
})

test('composição de bijeções é bijeção', () => {
  const f = somaUm
  const g: FuncaoFinita = {
    dominio: ['2', '3', '4'],
    contradominio: ['a', 'b', 'c'],
    leva: { '2': 'a', '3': 'b', '4': 'c' },
  }
  const resultado = compor(g, f)
  assert.equal(resultado.ok, true)
  if (!resultado.ok) return
  assert.equal(diagnosticar(resultado.funcao).bijetiva, true)
})

test('inversa existe só para bijetiva, e desfaz a ida', () => {
  const resultado = inverter(somaUm)
  assert.equal(resultado.ok, true)
  if (!resultado.ok) return
  assert.deepEqual(resultado.funcao.dominio, ['2', '3', '4'])
  assert.equal(resultado.funcao.leva['2'], '1')

  const voltaEIda = compor(somaUm, resultado.funcao)
  assert.equal(voltaEIda.ok, true)
  if (!voltaEIda.ok) return
  // f(f⁻¹(y)) = y para todo y do contradomínio.
  for (const y of somaUm.contradominio) {
    assert.equal(voltaEIda.funcao.leva[y], y)
  }
})

test('inversa falha por não injetiva, apontando a colisão', () => {
  const resultado = inverter(quadradoComSimetria)
  assert.equal(resultado.ok, false)
  if (resultado.ok) return
  assert.deepEqual(
    resultado.motivos.map((m) => m.tipo),
    ['nao_injetiva'],
  )
})

test('inversa falha por não sobrejetiva, apontando o elemento sem seta', () => {
  const resultado = inverter(quadrado)
  assert.equal(resultado.ok, false)
  if (resultado.ok) return
  assert.deepEqual(
    resultado.motivos.map((m) => m.tipo),
    ['nao_sobrejetiva'],
  )
})

test('(g∘f)⁻¹ = f⁻¹ ∘ g⁻¹, na ordem contrária', () => {
  const f = somaUm
  const g: FuncaoFinita = {
    dominio: ['2', '3', '4'],
    contradominio: ['a', 'b', 'c'],
    leva: { '2': 'a', '3': 'b', '4': 'c' },
  }
  const composta = compor(g, f)
  assert.equal(composta.ok, true)
  if (!composta.ok) return

  const inversaDaComposta = inverter(composta.funcao)
  const inversaDeF = inverter(f)
  const inversaDeG = inverter(g)
  assert.equal(inversaDaComposta.ok, true)
  assert.equal(inversaDeF.ok, true)
  assert.equal(inversaDeG.ok, true)
  if (!inversaDaComposta.ok || !inversaDeF.ok || !inversaDeG.ok) return

  const composicaoDasInversas = compor(inversaDeF.funcao, inversaDeG.funcao)
  assert.equal(composicaoDasInversas.ok, true)
  if (!composicaoDasInversas.ok) return

  assert.ok(
    saoIguais(inversaDaComposta.funcao, composicaoDasInversas.funcao),
    'a inversa da composta tem que ser f⁻¹ ∘ g⁻¹',
  )
})

test('imagem e imagem inversa, como no exemplo f⁻¹({4, 10}) = {2}', () => {
  assert.deepEqual(imagemDoSubconjunto(quadrado, ['1', '2', '3']), ['1', '4', '9'])
  assert.deepEqual(imagemInversa(quadrado, ['4', '10']), ['2'])
  // f⁻¹ de um conjunto que ninguém atinge é vazio, e isso é normal.
  assert.deepEqual(imagemInversa(quadrado, ['10']), [])
})

test('f(A ∩ B) ⊆ f(A) ∩ f(B), e a volta não vale sempre', () => {
  // O contraexemplo do trabalho: f: {1,2} → {0}, A = {1}, B = {2}.
  const constante: FuncaoFinita = {
    dominio: ['1', '2'],
    contradominio: ['0'],
    leva: { '1': '0', '2': '0' },
  }
  const interseccao: string[] = [] // A ∩ B = ∅
  assert.deepEqual(imagemDoSubconjunto(constante, interseccao), [])
  const imagemDeA = imagemDoSubconjunto(constante, ['1'])
  const imagemDeB = imagemDoSubconjunto(constante, ['2'])
  const intersecaoDasImagens = imagemDeA.filter((x) => imagemDeB.includes(x))
  assert.deepEqual(intersecaoDasImagens, ['0'])
  // {0} ⊄ ∅: a inclusão contrária falha.
  assert.notDeepEqual(intersecaoDasImagens, [])
})
