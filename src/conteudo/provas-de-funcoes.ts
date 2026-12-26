/**
 * As provas são as do próprio trabalho, quebradas em passos. Os distratores
 * são erros reais: começar pela sobrejetividade quando se quer injetividade,
 * ou cancelar a composição de fora para dentro.
 */
import type { Prova } from '../tipos/prova'

export const provasDeFuncoes: Prova[] = [
  {
    id: 'injetividade-do-dobro',
    titulo: 'f(x) = 2x é injetiva',
    enunciado:
      'Prove que f: ℤ → ℤ, com f(x) = 2x, é injetiva.',
    ponte:
      'No diagrama, injetiva era "duas setas nunca caem no mesmo ponto". No código, era percorrer todos os pares de entradas. A prova faz a mesma coisa com dois elementos arbitrários.',
    ordemCorreta: ['arbitrarios', 'suponha', 'definicao', 'divide', 'conclui'],
    passos: [
      {
        id: 'arbitrarios',
        texto: 'Sejam x₁ e x₂ elementos arbitrários de ℤ.',
        comentario:
          'Arbitrários, não escolhidos: é o que faz a prova valer para todo par, como o laço do código percorre todos.',
      },
      {
        id: 'suponha',
        texto: 'Suponha que f(x₁) = f(x₂).',
        comentario:
          'Injetividade se prova neste sentido: assuma saídas iguais e conclua entradas iguais.',
      },
      {
        id: 'definicao',
        texto: 'Pela definição de f, 2x₁ = 2x₂.',
        justificativa: 'definição de f',
        comentario: 'Só aqui a regra da função entra na conta.',
      },
      {
        id: 'divide',
        texto: 'Dividindo ambos os lados por 2, x₁ = x₂.',
        comentario: 'Chegamos no que a definição de injetiva pede.',
      },
      {
        id: 'conclui',
        texto: 'Como x₁ e x₂ são arbitrários, f é injetiva.',
        comentario:
          'O fecho precisa lembrar que eles eram arbitrários; sem isso, a prova valeria só para um par.',
      },
      {
        id: 'distrator-sobrejetiva',
        texto: 'Seja y ∈ ℤ arbitrário e tome x = y/2.',
        distrator: true,
        comentario:
          'Este é o começo de uma prova de sobrejetividade — o movimento contrário, do contradomínio para o domínio. (E nem funcionaria: y/2 não é inteiro para y ímpar.)',
      },
      {
        id: 'distrator-exemplo',
        texto: 'Por exemplo, f(1) = 2 e f(2) = 4, que são diferentes.',
        distrator: true,
        comentario:
          'Um exemplo não prova "para todo". Exemplo só serve de contraexemplo, para derrubar uma afirmação.',
      },
    ],
  },
  {
    id: 'sobrejetividade-do-sucessor',
    titulo: 'f(x) = x + 1 é sobrejetiva',
    enunciado: 'Prove que f: ℤ → ℤ, com f(x) = x + 1, é sobrejetiva.',
    ponte:
      'No diagrama, sobrejetiva era "nenhum ponto da direita fica sem seta chegando". A prova faz o movimento contrário da função: parte de um y do contradomínio e acha o x que chega nele.',
    ordemCorreta: ['arbitrario', 'tome', 'aplica', 'igual', 'conclui'],
    passos: [
      {
        id: 'arbitrario',
        texto: 'Seja y ∈ ℤ arbitrário.',
        comentario:
          'Sobrejetividade começa do lado de chegada: escolhe-se um alvo qualquer no contradomínio.',
      },
      {
        id: 'tome',
        texto: 'Tome x = y − 1, que também é inteiro.',
        comentario:
          'É o movimento contrário da regra: se a função soma 1, volta-se subtraindo 1. E é preciso dizer que x está mesmo no domínio.',
      },
      {
        id: 'aplica',
        texto: 'Pela definição de f, f(y − 1) = (y − 1) + 1.',
        justificativa: 'definição de f',
        comentario: 'Aplicando a regra no x que acabamos de construir.',
      },
      {
        id: 'igual',
        texto: 'Ou seja, f(y − 1) = y.',
        comentario: 'O alvo foi atingido: existe x no domínio com f(x) = y.',
      },
      {
        id: 'conclui',
        texto: 'Como y foi arbitrário, f é sobrejetiva.',
        comentario: 'Valendo para um y qualquer, vale para todo o contradomínio.',
      },
      {
        id: 'distrator-injetiva',
        texto: 'Suponha que f(x₁) = f(x₂).',
        distrator: true,
        comentario:
          'Esse é o começo da injetividade. Aqui o que se quer é achar uma pré-imagem, não comparar duas entradas.',
      },
    ],
  },
  {
    id: 'inversa-da-composta',
    titulo: '(g∘f)⁻¹ = f⁻¹∘g⁻¹',
    enunciado:
      'Sejam f: A → B e g: B → C bijetivas. Prove que a inversa de g∘f é f⁻¹∘g⁻¹, mostrando que ela desfaz a composta no sentido de ida.',
    ponte:
      'Na composição, o caminho era A → B → C. Para voltar de C até A, desfaz-se primeiro o último passo dado. O que se cancela é sempre o que está colado no meio.',
    ordemCorreta: ['seja', 'composicao', 'cancela-g', 'cancela-f', 'conclui'],
    passos: [
      {
        id: 'seja',
        texto: 'Seja x ∈ A.',
        comentario: 'Começamos do lado de onde a ida parte.',
      },
      {
        id: 'composicao',
        texto: '(f⁻¹∘g⁻¹)((g∘f)(x)) = f⁻¹(g⁻¹(g(f(x)))).',
        justificativa: 'definição de composição',
        comentario:
          'Só abrindo as composições, sem cancelar nada ainda. Repare como g⁻¹ e g ficaram colados no meio.',
      },
      {
        id: 'cancela-g',
        texto: 'f⁻¹(g⁻¹(g(f(x)))) = f⁻¹(f(x)).',
        justificativa: 'definição de inversa de g',
        comentario:
          'Cancela primeiro o par do meio, g⁻¹ com g. É o que está colado que se cancela.',
      },
      {
        id: 'cancela-f',
        texto: 'f⁻¹(f(x)) = x.',
        justificativa: 'definição de inversa de f',
        comentario: 'Agora sim o par de fora, que ficou colado depois do primeiro cancelamento.',
      },
      {
        id: 'conclui',
        texto:
          'Logo f⁻¹∘g⁻¹ desfaz g∘f, e como a inversa é única, (g∘f)⁻¹ = f⁻¹∘g⁻¹.',
        comentario:
          'A unicidade da inversa é o que transforma "desfaz" em "é a inversa".',
      },
      {
        id: 'distrator-ordem',
        texto: 'Cancelando primeiro f⁻¹ com f, de fora para dentro.',
        distrator: true,
        comentario:
          'Aqui f⁻¹ e f não estão colados: entre eles ainda há g⁻¹ e g. Cancelar de fora para dentro é o engano mais comum nesta prova.',
      },
      {
        id: 'distrator-mesma-ordem',
        texto: 'Portanto (g∘f)⁻¹ = g⁻¹∘f⁻¹.',
        distrator: true,
        comentario:
          'Na mesma ordem não desfaz: a última função aplicada é a primeira a ser desfeita.',
      },
    ],
  },
]
