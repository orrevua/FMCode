/**
 * Exercícios do tópico de funções.
 *
 * Uma função finita chega como dicionário do Python: `{1: 2, 2: 3}` é a
 * função que leva 1 em 2 e 2 em 3. O domínio A e o contradomínio B vêm
 * separados, como na escrita f: A → B — e é de propósito: é olhando o B
 * que se decide se a função é sobrejetiva.
 */
import type { Exercicio } from '../tipos/exercicio'

export const exerciciosDeFuncoes: Exercicio[] = [
  {
    id: 'injetiva',
    titulo: 'Injetiva',
    enunciado:
      'Escreva `e_injetiva(f, A)`: devolve `True` quando entradas diferentes de ' +
      '`A` nunca caem na mesma saída. Repare que isso é percorrer todos os ' +
      'pares de entradas — exatamente o que a prova faz ao tomar `x1` e `x2` ' +
      'arbitrários.',
    nomeDaFuncao: 'e_injetiva',
    assinatura: 'e_injetiva(f, A)',
    codigoInicial: [
      'def e_injetiva(f, A):',
      '    # f é um dicionário: f[x] é a saída de x',
      '    # A é o domínio',
      '    return True',
      '',
    ].join('\n'),
    casos: [
      {
        nome: 'x + 1 em {1, 2, 3}',
        argumentos: ['{1: 2, 2: 3, 3: 4}', '{1, 2, 3}'],
        esperado: 'True',
      },
      {
        nome: 'x² com 2 e −2',
        argumentos: ['{-2: 4, -1: 1, 0: 0, 1: 1, 2: 4}', '{-2, -1, 0, 1, 2}'],
        esperado: 'False',
        dica: 'f(2) e f(−2) dão 4. Duas entradas diferentes, a mesma saída.',
      },
      {
        nome: 'piso: 2,3 e 2,7 vão no 2',
        argumentos: ['{2.3: 2, 2.7: 2, 3.0: 3, 3.5: 3}', '{2.3, 2.7, 3.0, 3.5}'],
        esperado: 'False',
      },
      {
        nome: 'domínio vazio',
        limite: true,
        argumentos: ['{}', 'set()'],
        esperado: 'True',
        dica:
          'Sem entrada nenhuma não há duas entradas para colidir, então a ' +
          'definição vale por vacuidade. Se o seu código devolveu False, ' +
          'provavelmente ele começa supondo que existe alguma coisa.',
      },
      {
        nome: 'um elemento só',
        limite: true,
        argumentos: ['{7: 0}', '{7}'],
        esperado: 'True',
        dica: 'Cuidado em comparar um elemento com ele mesmo: x1 = x2 é permitido.',
      },
    ],
    solucao: [
      'def e_injetiva(f, A):',
      '    for x1 in A:',
      '        for x2 in A:',
      '            if x1 != x2 and f[x1] == f[x2]:',
      '                return False',
      '    return True',
      '',
    ].join('\n'),
  },
  {
    id: 'sobrejetiva',
    titulo: 'Sobrejetiva',
    enunciado:
      'Escreva `e_sobrejetiva(f, A, B)`: devolve `True` quando todo elemento ' +
      'de `B` é atingido por algum elemento de `A`. O `B` é o contradomínio, ' +
      'não a imagem — é por isso que ele precisa vir junto.',
    nomeDaFuncao: 'e_sobrejetiva',
    assinatura: 'e_sobrejetiva(f, A, B)',
    codigoInicial: [
      'def e_sobrejetiva(f, A, B):',
      '    return True',
      '',
    ].join('\n'),
    casos: [
      {
        nome: 'x + 1 de {1,2,3} em {2,3,4}',
        argumentos: ['{1: 2, 2: 3, 3: 4}', '{1, 2, 3}', '{2, 3, 4}'],
        esperado: 'True',
      },
      {
        nome: 'x² com o 10 sobrando',
        argumentos: ['{1: 1, 2: 4, 3: 9}', '{1, 2, 3}', '{1, 4, 9, 10}'],
        esperado: 'False',
        dica:
          'O 10 está no contradomínio e ninguém chega nele. Ele fica fora da ' +
          'imagem, mas continua no B — e é o B que a definição cobra.',
      },
      {
        nome: 'piso, que atinge todo inteiro do B',
        argumentos: ['{2.3: 2, 2.7: 2, 3.0: 3, 3.5: 3}', '{2.3, 2.7, 3.0, 3.5}', '{2, 3}'],
        esperado: 'True',
      },
      {
        nome: 'domínio vazio e contradomínio vazio',
        limite: true,
        argumentos: ['{}', 'set()', 'set()'],
        esperado: 'True',
      },
      {
        nome: 'domínio vazio e contradomínio com um elemento',
        limite: true,
        argumentos: ['{}', 'set()', '{0}'],
        esperado: 'False',
        dica: 'Ninguém atinge o 0, porque não há de onde partir.',
      },
    ],
    solucao: [
      'def e_sobrejetiva(f, A, B):',
      '    atingidos = {f[x] for x in A}',
      '    for y in B:',
      '        if y not in atingidos:',
      '            return False',
      '    return True',
      '',
    ].join('\n'),
  },
  {
    id: 'compor',
    titulo: 'Composição',
    enunciado:
      'Escreva `compor(g, f, A)`: devolve o dicionário de `g∘f` no domínio ' +
      '`A`, ou seja `(g∘f)(x) = g(f(x))`. Repare na ordem: a `f` age primeiro, ' +
      'mesmo estando escrita à direita.',
    nomeDaFuncao: 'compor',
    assinatura: 'compor(g, f, A)',
    codigoInicial: [
      'def compor(g, f, A):',
      '    # devolva um dicionário novo, de x em g(f(x))',
      '    return {}',
      '',
    ].join('\n'),
    casos: [
      {
        nome: 'f(x) = x+1 e g(x) = x², o exemplo do trabalho',
        argumentos: ['{2: 4, 3: 9, 4: 16}', '{1: 2, 2: 3, 3: 4}', '{1, 2, 3}'],
        esperado: '{1: 4, 2: 9, 3: 16}',
        dica: '(g∘f)(2) = g(f(2)) = g(3) = 9, e não f(g(2)).',
      },
      {
        nome: 'compor com a identidade não muda nada',
        argumentos: ['{1: 1, 2: 2}', '{1: 2, 2: 1}', '{1, 2}'],
        esperado: '{1: 2, 2: 1}',
      },
      {
        nome: 'domínio vazio',
        limite: true,
        argumentos: ['{1: 1}', '{}', 'set()'],
        esperado: '{}',
      },
    ],
    solucao: [
      'def compor(g, f, A):',
      '    return {x: g[f[x]] for x in A}',
      '',
    ].join('\n'),
  },
  {
    id: 'inversa',
    titulo: 'Inversa',
    enunciado:
      'Escreva `inversa(f, A, B)`: devolve o dicionário da inversa quando `f` ' +
      'é bijetiva, e `None` quando não é. É o teorema na prática — sem ' +
      'bijeção, não há inversa.',
    nomeDaFuncao: 'inversa',
    assinatura: 'inversa(f, A, B)',
    codigoInicial: [
      'def inversa(f, A, B):',
      '    # devolva None se f não for bijetiva',
      '    return None',
      '',
    ].join('\n'),
    casos: [
      {
        nome: 'x + 1 é bijetiva, e a inversa é x − 1',
        argumentos: ['{1: 2, 2: 3, 3: 4}', '{1, 2, 3}', '{2, 3, 4}'],
        esperado: '{2: 1, 3: 2, 4: 3}',
      },
      {
        nome: 'x² não é injetiva: sem inversa',
        argumentos: ['{-2: 4, -1: 1, 0: 0, 1: 1, 2: 4}', '{-2, -1, 0, 1, 2}', '{0, 1, 4}'],
        esperado: 'None',
        dica: 'Na volta, o 4 teria duas saídas, −2 e 2. Isso não é função.',
      },
      {
        nome: 'o 10 sobrando no contradomínio: sem inversa',
        argumentos: ['{1: 1, 2: 4, 3: 9}', '{1, 2, 3}', '{1, 4, 9, 10}'],
        esperado: 'None',
        dica: 'Na volta, o 10 ficaria sem saída nenhuma.',
      },
      {
        nome: 'função vazia: domínio e contradomínio vazios',
        limite: true,
        argumentos: ['{}', 'set()', 'set()'],
        esperado: '{}',
        dica: 'A função vazia é bijetiva, e a inversa dela é a própria função vazia.',
      },
    ],
    solucao: [
      'def inversa(f, A, B):',
      '    atingidos = {f[x] for x in A}',
      '    if len(atingidos) != len(A):',
      '        return None  # duas entradas na mesma saída',
      '    if atingidos != set(B):',
      '        return None  # sobrou alguém em B',
      '    return {f[x]: x for x in A}',
      '',
    ].join('\n'),
  },
]
