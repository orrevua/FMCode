import type { ConferenciaDaProva, Prova } from '../tipos/prova'

/**
 * Confere a ordem montada. Devolve a primeira posição errada em vez de só
 * "certo/errado": o que ensina é saber onde o fio se perdeu.
 */
export function conferir(prova: Prova, escolhidos: string[]): ConferenciaDaProva {
  const distratorUsado = escolhidos.find(
    (id) => prova.passos.find((passo) => passo.id === id)?.distrator,
  )
  if (distratorUsado) {
    const posicao = escolhidos.indexOf(distratorUsado)
    return {
      certa: false,
      primeiroErro: posicao,
      mensagem: `O passo ${posicao + 1} não pertence a esta prova.`,
    }
  }

  for (let posicao = 0; posicao < prova.ordemCorreta.length; posicao += 1) {
    if (escolhidos[posicao] === undefined) {
      return {
        certa: false,
        primeiroErro: posicao,
        mensagem: `Falta o passo ${posicao + 1}: a prova ainda não fecha.`,
      }
    }
    if (escolhidos[posicao] !== prova.ordemCorreta[posicao]) {
      return {
        certa: false,
        primeiroErro: posicao,
        mensagem: `Até o passo ${posicao} está certo. O passo ${
          posicao + 1
        } é que vem fora de hora.`,
      }
    }
  }

  if (escolhidos.length > prova.ordemCorreta.length) {
    return {
      certa: false,
      primeiroErro: prova.ordemCorreta.length,
      mensagem: 'A prova já tinha fechado antes deste passo.',
    }
  }

  return { certa: true, primeiroErro: -1, mensagem: 'A prova fecha.' }
}

/**
 * Embaralha os passos de forma estável por prova, para a ordem dos cartões
 * não mudar a cada clique nem a cada recarregamento.
 */
export function embaralharPassos(prova: Prova): typeof prova.passos {
  const comPeso = prova.passos.map((passo) => ({
    passo,
    peso: semente(`${prova.id}:${passo.id}`),
  }))
  comPeso.sort((a, b) => a.peso - b.peso)
  return comPeso.map((item) => item.passo)
}

function semente(texto: string): number {
  let valor = 0
  for (const caractere of texto) {
    valor = (valor * 31 + caractere.charCodeAt(0)) % 100003
  }
  return valor
}
