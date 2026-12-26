/**
 * Exercício usado só para conferir que o Python no navegador está de pé.
 * Será substituído pelos exercícios do tópico escolhido.
 */
import type { Exercicio } from '../tipos/exercicio'

export const exercicioDeTeste: Exercicio = {
  id: 'verificacao-do-runtime',
  titulo: 'Verificação do runtime',
  enunciado:
    'Escreva `e_transitiva(R, A)`: devolve `True` quando, para todo par ' +
    '`(a, b)` e `(b, c)` em `R`, o par `(a, c)` também está em `R`.',
  nomeDaFuncao: 'e_transitiva',
  assinatura: 'e_transitiva(R, A)',
  codigoInicial: [
    'def e_transitiva(R, A):',
    '    # R é um conjunto de pares, por exemplo {(1, 2), (2, 3)}',
    '    # A é o conjunto onde a relação vive',
    '    return True',
    '',
  ].join('\n'),
  casos: [
    {
      nome: 'relação vazia',
      limite: true,
      argumentos: ['set()', '{1, 2, 3}'],
      esperado: 'True',
      dica: 'A relação vazia é transitiva: não há par nenhum para quebrar a regra.',
    },
    {
      nome: 'conjunto unitário com laço',
      limite: true,
      argumentos: ['{(1, 1)}', '{1}'],
      esperado: 'True',
    },
    {
      nome: 'cadeia completa',
      argumentos: ['{(1, 2), (2, 3), (1, 3)}', '{1, 2, 3}'],
      esperado: 'True',
    },
    {
      nome: 'falta o atalho (1, 3)',
      argumentos: ['{(1, 2), (2, 3)}', '{1, 2, 3}'],
      esperado: 'False',
      dica: 'Existem (1, 2) e (2, 3), então (1, 3) teria que estar em R.',
    },
    {
      nome: 'ciclo de dois sem os laços',
      argumentos: ['{(1, 2), (2, 1)}', '{1, 2}'],
      esperado: 'False',
      dica: 'De (1, 2) e (2, 1) sai (1, 1); de (2, 1) e (1, 2) sai (2, 2).',
    },
  ],
  solucao: [
    'def e_transitiva(R, A):',
    '    for (a, b) in R:',
    '        for (c, d) in R:',
    '            if b == c and (a, d) not in R:',
    '                return False',
    '    return True',
    '',
  ].join('\n'),
}
