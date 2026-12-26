import { useId, useState } from 'react'
import {
  diagnosticar,
  type Elemento,
  type FuncaoFinita,
} from '../dominio/funcao'

const RAIO_DO_PONTO = 7
const ESPACO_ENTRE_ELEMENTOS = 46
const MARGEM_VERTICAL = 34
const X_DOMINIO = 104
const X_CONTRADOMINIO = 286
const LARGURA = 390

type Props = {
  funcao: FuncaoFinita
  rotuloDoDominio: string
  rotuloDoContradominio: string
  /** Ausente deixa o diagrama só de leitura. */
  aoDefinirSeta?: (entrada: Elemento, saida: Elemento | null) => void
  /** Destaca o que quebra injetividade e sobrejetividade. */
  realcarPropriedades?: boolean
  /** Setas destacadas, por elemento do domínio (usado na composição). */
  entradasEmDestaque?: readonly Elemento[]
}

function alturaPara(quantidade: number) {
  return MARGEM_VERTICAL * 2 + Math.max(0, quantidade - 1) * ESPACO_ENTRE_ELEMENTOS
}

export function DiagramaDeSetas({
  funcao,
  rotuloDoDominio,
  rotuloDoContradominio,
  aoDefinirSeta,
  realcarPropriedades = true,
  entradasEmDestaque,
}: Props) {
  const [selecionado, setSelecionado] = useState<Elemento | null>(null)
  const idDaPonta = useId().replace(/:/g, '')

  const editavel = Boolean(aoDefinirSeta)
  const diagnostico = diagnosticar(funcao)
  const altura = Math.max(
    alturaPara(funcao.dominio.length),
    alturaPara(funcao.contradominio.length),
    120,
  )

  const posicaoNoDominio = (elemento: Elemento) =>
    posicao(funcao.dominio.indexOf(elemento), funcao.dominio.length, altura)
  const posicaoNoContradominio = (elemento: Elemento) =>
    posicao(
      funcao.contradominio.indexOf(elemento),
      funcao.contradominio.length,
      altura,
    )

  const colidem = new Set(
    realcarPropriedades
      ? diagnostico.injetiva.colisoes.flatMap((colisao) => [
          colisao.destino,
          ...colisao.origens,
        ])
      : [],
  )
  const naoAtingidos = new Set(
    realcarPropriedades ? diagnostico.sobrejetiva.naoAtingidos : [],
  )
  const semImagem = new Set(diagnostico.bemDefinida.semImagem)
  const destacadas = new Set(entradasEmDestaque ?? [])

  function clicarNoDominio(elemento: Elemento) {
    if (!editavel) return
    setSelecionado((atual) => (atual === elemento ? null : elemento))
  }

  function clicarNoContradominio(elemento: Elemento) {
    if (!editavel || selecionado === null) return
    const jaAponta = funcao.leva[selecionado] === elemento
    aoDefinirSeta?.(selecionado, jaAponta ? null : elemento)
    setSelecionado(null)
  }

  return (
    <div className="diagrama">
      <svg
        viewBox={`0 0 ${LARGURA} ${altura}`}
        className="diagrama__svg"
        role="img"
        aria-label={`Diagrama de setas de ${rotuloDoDominio} em ${rotuloDoContradominio}`}
      >
        <defs>
          <marker
            id={`ponta-${idDaPonta}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
          </marker>
        </defs>

        <Moldura x={X_DOMINIO} altura={altura} rotulo={rotuloDoDominio} />
        <Moldura
          x={X_CONTRADOMINIO}
          altura={altura}
          rotulo={rotuloDoContradominio}
        />

        {funcao.dominio.map((entrada) => {
          const saida = funcao.leva[entrada]
          if (saida === undefined) return null
          const origem = posicaoNoDominio(entrada)
          const destino = posicaoNoContradominio(saida)
          const problema = colidem.has(saida)
          return (
            <line
              key={`${entrada}->${saida}`}
              x1={X_DOMINIO + RAIO_DO_PONTO + 3}
              y1={origem}
              x2={X_CONTRADOMINIO - RAIO_DO_PONTO - 6}
              y2={destino}
              className={[
                'seta',
                problema ? 'seta--problema' : '',
                destacadas.has(entrada) ? 'seta--destaque' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              markerEnd={`url(#ponta-${idDaPonta})`}
            />
          )
        })}

        {funcao.dominio.map((elemento) => (
          <Ponto
            key={`d-${elemento}`}
            x={X_DOMINIO}
            y={posicaoNoDominio(elemento)}
            rotulo={elemento}
            lado="esquerda"
            selecionado={selecionado === elemento}
            problema={colidem.has(elemento)}
            pendente={semImagem.has(elemento)}
            clicavel={editavel}
            aoClicar={() => clicarNoDominio(elemento)}
          />
        ))}

        {funcao.contradominio.map((elemento) => (
          <Ponto
            key={`c-${elemento}`}
            x={X_CONTRADOMINIO}
            y={posicaoNoContradominio(elemento)}
            rotulo={elemento}
            lado="direita"
            problema={colidem.has(elemento)}
            ausente={naoAtingidos.has(elemento)}
            clicavel={editavel && selecionado !== null}
            aoClicar={() => clicarNoContradominio(elemento)}
          />
        ))}
      </svg>

      {editavel && (
        <p className="diagrama__ajuda">
          {selecionado === null
            ? 'Clique num elemento da esquerda e depois num da direita para ligar ou desligar a seta.'
            : `Agora clique onde ${selecionado} deve cair — ou no mesmo destino, para tirar a seta.`}
        </p>
      )}
    </div>
  )
}

function posicao(indice: number, quantidade: number, altura: number) {
  if (quantidade <= 1) return altura / 2
  const usado = (quantidade - 1) * ESPACO_ENTRE_ELEMENTOS
  return (altura - usado) / 2 + indice * ESPACO_ENTRE_ELEMENTOS
}

function Moldura({
  x,
  altura,
  rotulo,
}: {
  x: number
  altura: number
  rotulo: string
}) {
  return (
    <>
      <ellipse
        cx={x}
        cy={altura / 2}
        rx={46}
        ry={altura / 2 - 12}
        className="moldura"
      />
      <text x={x} y={12} className="moldura__rotulo" textAnchor="middle">
        {rotulo}
      </text>
    </>
  )
}

function Ponto({
  x,
  y,
  rotulo,
  lado,
  selecionado = false,
  problema = false,
  ausente = false,
  pendente = false,
  clicavel,
  aoClicar,
}: {
  x: number
  y: number
  rotulo: string
  lado: 'esquerda' | 'direita'
  selecionado?: boolean
  problema?: boolean
  ausente?: boolean
  pendente?: boolean
  clicavel: boolean
  aoClicar: () => void
}) {
  const classes = [
    'ponto',
    selecionado ? 'ponto--selecionado' : '',
    problema ? 'ponto--problema' : '',
    ausente ? 'ponto--ausente' : '',
    pendente ? 'ponto--pendente' : '',
    clicavel ? 'ponto--clicavel' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const deslocamentoDoRotulo = lado === 'esquerda' ? -16 : 16

  return (
    <g
      className={classes}
      onClick={clicavel ? aoClicar : undefined}
      onKeyDown={
        clicavel
          ? (evento) => {
              if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault()
                aoClicar()
              }
            }
          : undefined
      }
      tabIndex={clicavel ? 0 : undefined}
      role={clicavel ? 'button' : undefined}
      aria-label={clicavel ? `elemento ${rotulo}` : undefined}
    >
      {clicavel && <circle cx={x} cy={y} r={16} className="ponto__alvo" />}
      <circle cx={x} cy={y} r={RAIO_DO_PONTO} className="ponto__bola" />
      <text
        x={x + deslocamentoDoRotulo}
        y={y + 4}
        textAnchor={lado === 'esquerda' ? 'end' : 'start'}
        className="ponto__rotulo"
      >
        {rotulo}
      </text>
    </g>
  )
}
