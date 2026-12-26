/** Terceiro movimento: a forma formal, montada passo a passo. */

export type PassoDaProva = {
  id: string
  texto: string
  /** "pela definição de f", "pela definição de composição"… */
  justificativa?: string
  /**
   * Passo que não entra nesta prova. Entram de propósito: escolher entre
   * "suponha f(x1) = f(x2)" e "seja y arbitrário" é escolher entre provar
   * injetividade e provar sobrejetividade.
   */
  distrator?: boolean
  /** Por que este passo está aqui, mostrado no gabarito. */
  comentario: string
}

export type Prova = {
  id: string
  titulo: string
  enunciado: string
  /** Liga a prova ao que a pessoa viu no diagrama e no código. */
  ponte: string
  passos: PassoDaProva[]
  /** Ids dos passos na ordem correta. */
  ordemCorreta: string[]
}

export type ConferenciaDaProva = {
  certa: boolean
  /** Primeira posição errada, contando de 0; -1 quando está tudo certo. */
  primeiroErro: number
  mensagem: string
}
