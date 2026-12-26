/**
 * Função entre conjuntos finitos, do jeito que o diagrama de setas mostra:
 * um domínio, um contradomínio e uma seta (no máximo uma) saindo de cada
 * elemento do domínio.
 *
 * O mapeamento é parcial de propósito. Enquanto a pessoa monta o diagrama
 * existem elementos sem seta, e é justamente aí que dá para mostrar que
 * ainda não é função: "função é quando CADA entrada tem UMA saída".
 */

export type Elemento = string
export type Conjunto = readonly Elemento[]

export type FuncaoFinita = {
  readonly dominio: Conjunto
  readonly contradominio: Conjunto
  /** Elemento do domínio → elemento do contradomínio. Ausente = sem seta. */
  readonly leva: Readonly<Record<Elemento, Elemento | undefined>>
}

/** Duas ou mais entradas caindo na mesma saída: o que quebra a injetividade. */
export type Colisao = {
  destino: Elemento
  origens: Elemento[]
}

export type Diagnostico = {
  /** Toda entrada tem exatamente uma saída. */
  bemDefinida: { vale: boolean; semImagem: Elemento[] }
  injetiva: { vale: boolean; colisoes: Colisao[] }
  sobrejetiva: { vale: boolean; naoAtingidos: Elemento[] }
  /** Só faz sentido quando a função está bem definida. */
  bijetiva: boolean
  imagem: Elemento[]
}

export function imagemDe(funcao: FuncaoFinita): Elemento[] {
  const atingidos = new Set<Elemento>()
  for (const entrada of funcao.dominio) {
    const saida = funcao.leva[entrada]
    if (saida !== undefined) atingidos.add(saida)
  }
  // Na ordem do contradomínio, não na ordem em que foram atingidos.
  return funcao.contradominio.filter((elemento) => atingidos.has(elemento))
}

export function diagnosticar(funcao: FuncaoFinita): Diagnostico {
  const semImagem = funcao.dominio.filter(
    (entrada) => funcao.leva[entrada] === undefined,
  )

  const origensPorDestino = new Map<Elemento, Elemento[]>()
  for (const entrada of funcao.dominio) {
    const saida = funcao.leva[entrada]
    if (saida === undefined) continue
    const origens = origensPorDestino.get(saida)
    if (origens) origens.push(entrada)
    else origensPorDestino.set(saida, [entrada])
  }

  const colisoes: Colisao[] = []
  for (const destino of funcao.contradominio) {
    const origens = origensPorDestino.get(destino)
    if (origens && origens.length > 1) colisoes.push({ destino, origens })
  }

  const naoAtingidos = funcao.contradominio.filter(
    (destino) => !origensPorDestino.has(destino),
  )

  const bemDefinida = semImagem.length === 0
  const injetiva = colisoes.length === 0
  const sobrejetiva = naoAtingidos.length === 0

  return {
    bemDefinida: { vale: bemDefinida, semImagem },
    injetiva: { vale: injetiva, colisoes },
    sobrejetiva: { vale: sobrejetiva, naoAtingidos },
    bijetiva: bemDefinida && injetiva && sobrejetiva,
    imagem: imagemDe(funcao),
  }
}

/**
 * g ∘ f: aplica f e depois g. Existe quando a imagem de f cabe no domínio
 * de g — é o B que aparece nas duas, f: A → B e g: B → C.
 */
export type ResultadoDaComposicao =
  | { ok: true; funcao: FuncaoFinita }
  | { ok: false; motivo: string; forasDoDominio: Elemento[] }

export function compor(
  g: FuncaoFinita,
  f: FuncaoFinita,
): ResultadoDaComposicao {
  const dominioDeG = new Set(g.dominio)
  const forasDoDominio = imagemDe(f).filter(
    (elemento) => !dominioDeG.has(elemento),
  )
  if (forasDoDominio.length > 0) {
    return {
      ok: false,
      motivo:
        'a imagem de f não cabe no domínio de g, então não dá para aplicar g no resultado de f',
      forasDoDominio,
    }
  }

  const leva: Record<Elemento, Elemento | undefined> = {}
  for (const entrada of f.dominio) {
    const meio = f.leva[entrada]
    leva[entrada] = meio === undefined ? undefined : g.leva[meio]
  }

  return {
    ok: true,
    funcao: { dominio: f.dominio, contradominio: g.contradominio, leva },
  }
}

/**
 * A inversa só existe quando f é bijetiva, e os dois jeitos de falhar são
 * exatamente os dois que a pessoa vê no diagrama ao virar as setas:
 * um destino recebendo duas setas (a volta não saberia para onde ir) e um
 * destino sem seta nenhuma (a volta não teria para onde partir).
 */
export type MotivoDaFalhaDaInversa =
  | { tipo: 'nao_injetiva'; colisoes: Colisao[] }
  | { tipo: 'nao_sobrejetiva'; naoAtingidos: Elemento[] }
  | { tipo: 'nao_bem_definida'; semImagem: Elemento[] }

export type ResultadoDaInversa =
  | { ok: true; funcao: FuncaoFinita }
  | { ok: false; motivos: MotivoDaFalhaDaInversa[] }

export function inverter(funcao: FuncaoFinita): ResultadoDaInversa {
  const diagnostico = diagnosticar(funcao)
  const motivos: MotivoDaFalhaDaInversa[] = []

  if (!diagnostico.bemDefinida.vale) {
    motivos.push({
      tipo: 'nao_bem_definida',
      semImagem: diagnostico.bemDefinida.semImagem,
    })
  }
  if (!diagnostico.injetiva.vale) {
    motivos.push({ tipo: 'nao_injetiva', colisoes: diagnostico.injetiva.colisoes })
  }
  if (!diagnostico.sobrejetiva.vale) {
    motivos.push({
      tipo: 'nao_sobrejetiva',
      naoAtingidos: diagnostico.sobrejetiva.naoAtingidos,
    })
  }
  if (motivos.length > 0) return { ok: false, motivos }

  const leva: Record<Elemento, Elemento | undefined> = {}
  for (const entrada of funcao.dominio) {
    const saida = funcao.leva[entrada]
    if (saida !== undefined) leva[saida] = entrada
  }

  return {
    ok: true,
    funcao: {
      dominio: funcao.contradominio,
      contradominio: funcao.dominio,
      leva,
    },
  }
}

/** f(S) — imagem de um subconjunto do domínio. */
export function imagemDoSubconjunto(
  funcao: FuncaoFinita,
  subconjunto: Conjunto,
): Elemento[] {
  const atingidos = new Set<Elemento>()
  for (const entrada of subconjunto) {
    const saida = funcao.leva[entrada]
    if (saida !== undefined) atingidos.add(saida)
  }
  return funcao.contradominio.filter((elemento) => atingidos.has(elemento))
}

/**
 * f⁻¹(C) — imagem inversa de um subconjunto do contradomínio. Existe para
 * qualquer função; é um conjunto, não um elemento. É a distinção que o
 * trabalho marca: imagem inversa sempre existe, função inversa só se bijetiva.
 */
export function imagemInversa(
  funcao: FuncaoFinita,
  subconjunto: Conjunto,
): Elemento[] {
  const alvo = new Set(subconjunto)
  return funcao.dominio.filter((entrada) => {
    const saida = funcao.leva[entrada]
    return saida !== undefined && alvo.has(saida)
  })
}

/** Igualdade de funções finitas, usada nos testes. */
export function saoIguais(a: FuncaoFinita, b: FuncaoFinita): boolean {
  const mesmoConjunto = (x: Conjunto, y: Conjunto) =>
    x.length === y.length && x.every((elemento) => y.includes(elemento))
  if (!mesmoConjunto(a.dominio, b.dominio)) return false
  if (!mesmoConjunto(a.contradominio, b.contradominio)) return false
  return a.dominio.every((entrada) => a.leva[entrada] === b.leva[entrada])
}
