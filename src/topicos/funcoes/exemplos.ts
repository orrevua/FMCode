/**
 * Exemplos tirados do trabalho de funções entregue à professora, para a
 * prática começar das mesmas figuras que já estão no material.
 */
import type { FuncaoFinita } from '../../dominio/funcao'

export type Exemplo = {
  id: string
  nome: string
  regra: string
  /** O que ele mostra, na linha do próprio trabalho. */
  observacao: string
  funcao: FuncaoFinita
}

export const exemplos: Exemplo[] = [
  {
    id: 'quadrado-simetrico',
    nome: 'x² nos inteiros',
    regra: 'f(x) = x²',
    observacao:
      '2 e −2 vão no mesmo 4. Entradas diferentes com a mesma saída: não é injetiva.',
    funcao: {
      dominio: ['−2', '−1', '0', '1', '2'],
      contradominio: ['0', '1', '4'],
      leva: { '−2': '4', '−1': '1', '0': '0', '1': '1', '2': '4' },
    },
  },
  {
    id: 'quadrado-com-sobra',
    nome: 'x² com 10 no contradomínio',
    regra: 'f: {1, 2, 3} → {1, 4, 9, 10}',
    observacao:
      'O 10 está no contradomínio mas ninguém chega nele: fica fora da imagem, e a função não é sobrejetiva.',
    funcao: {
      dominio: ['1', '2', '3'],
      contradominio: ['1', '4', '9', '10'],
      leva: { '1': '1', '2': '4', '3': '9' },
    },
  },
  {
    id: 'dobro',
    nome: 'Dobro',
    regra: 'f(x) = 2x',
    observacao:
      'Cada entrada vai num lugar diferente, então é injetiva. Sobram 1, 3 e 5: não é sobrejetiva.',
    funcao: {
      dominio: ['1', '2', '3'],
      contradominio: ['1', '2', '3', '4', '5', '6'],
      leva: { '1': '2', '2': '4', '3': '6' },
    },
  },
  {
    id: 'piso',
    nome: 'Piso (floor)',
    regra: 'floor(x) = ⌊x⌋',
    observacao:
      'Todo inteiro é atingido, então é sobrejetiva. Mas 2,3 e 2,7 vão no mesmo 2: não é injetiva.',
    funcao: {
      dominio: ['2,3', '2,7', '3', '3,5'],
      contradominio: ['2', '3'],
      leva: { '2,3': '2', '2,7': '2', '3': '3', '3,5': '3' },
    },
  },
  {
    id: 'soma-um',
    nome: 'Soma 1',
    regra: 'f(x) = x + 1',
    observacao:
      'Injetiva e sobrejetiva ao mesmo tempo: é bijetiva, e por isso tem inversa, f⁻¹(x) = x − 1.',
    funcao: {
      dominio: ['1', '2', '3'],
      contradominio: ['2', '3', '4'],
      leva: { '1': '2', '2': '3', '3': '4' },
    },
  },
]

/** f: A → B e g: B → C do exemplo de composição do trabalho. */
export const composicaoDoTrabalho = {
  f: {
    dominio: ['1', '2', '3'],
    contradominio: ['2', '3', '4'],
    leva: { '1': '2', '2': '3', '3': '4' },
  } satisfies FuncaoFinita,
  g: {
    dominio: ['2', '3', '4'],
    contradominio: ['4', '9', '16'],
    leva: { '2': '4', '3': '9', '4': '16' },
  } satisfies FuncaoFinita,
}
