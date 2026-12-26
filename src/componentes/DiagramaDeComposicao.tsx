import { useId } from 'react'
import type { Elemento, FuncaoFinita } from '../dominio/funcao'

const RAIO_DO_PONTO = 7
const ESPACO = 46
const MARGEM = 34
const COLUNAS = [68, 232, 396]
const LARGURA = 464

type Props = {
  f: FuncaoFinita
  g: FuncaoFinita
  /** Elemento do domínio de f cujo caminho fica aceso. */
  emFoco: Elemento | null
  aoFocar: (elemento: Elemento) => void
  rotulos?: [string, string, string]
}

/**
 * A → B → C, com o caminho de um elemento aceso de ponta a ponta.
 *
 * É a figura que responde à dúvida mais comum da composição: g∘f aplica
 * primeiro a f, mesmo a f estando escrita à direita. Acendendo o caminho
 * dá para ver a ordem acontecendo.
 */
export function DiagramaDeComposicao({
  f,
  g,
  emFoco,
  aoFocar,
  rotulos = ['A', 'B', 'C'],
}: Props) {
  const idDaPonta = useId().replace(/:/g, '')
  const conjuntos = [f.dominio, f.contradominio, g.contradominio]
  const altura = Math.max(
    ...conjuntos.map(
      (conjunto) => MARGEM * 2 + Math.max(0, conjunto.length - 1) * ESPACO,
    ),
    130,
  )

  const posicao = (conjunto: readonly Elemento[], elemento: Elemento) => {
    const indice = conjunto.indexOf(elemento)
    if (conjunto.length <= 1) return altura / 2
    const usado = (conjunto.length - 1) * ESPACO
    return (altura - usado) / 2 + indice * ESPACO
  }

  const meioEmFoco = emFoco === null ? undefined : f.leva[emFoco]
  const fimEmFoco = meioEmFoco === undefined ? undefined : g.leva[meioEmFoco]

  return (
    <svg
      viewBox={`0 0 ${LARGURA} ${altura}`}
      className="diagrama__svg"
      role="img"
      aria-label="Diagrama da composição de f com g"
    >
      <defs>
        <marker
          id={`ponta-c-${idDaPonta}`}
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

      {COLUNAS.map((x, indice) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy={altura / 2}
            rx={40}
            ry={altura / 2 - 12}
            className="moldura"
          />
          <text x={x} y={12} className="moldura__rotulo" textAnchor="middle">
            {rotulos[indice]}
          </text>
        </g>
      ))}

      <text
        x={(COLUNAS[0] + COLUNAS[1]) / 2}
        y={altura - 2}
        className="moldura__rotulo"
        textAnchor="middle"
      >
        f
      </text>
      <text
        x={(COLUNAS[1] + COLUNAS[2]) / 2}
        y={altura - 2}
        className="moldura__rotulo"
        textAnchor="middle"
      >
        g
      </text>

      {f.dominio.map((entrada) => {
        const saida = f.leva[entrada]
        if (saida === undefined) return null
        return (
          <line
            key={`f-${entrada}`}
            x1={COLUNAS[0] + RAIO_DO_PONTO + 3}
            y1={posicao(f.dominio, entrada)}
            x2={COLUNAS[1] - RAIO_DO_PONTO - 6}
            y2={posicao(f.contradominio, saida)}
            className={
              entrada === emFoco ? 'seta seta--destaque' : 'seta seta--apagada'
            }
            markerEnd={`url(#ponta-c-${idDaPonta})`}
          />
        )
      })}

      {g.dominio.map((entrada) => {
        const saida = g.leva[entrada]
        if (saida === undefined) return null
        return (
          <line
            key={`g-${entrada}`}
            x1={COLUNAS[1] + RAIO_DO_PONTO + 3}
            y1={posicao(g.dominio, entrada)}
            x2={COLUNAS[2] - RAIO_DO_PONTO - 6}
            y2={posicao(g.contradominio, saida)}
            className={
              entrada === meioEmFoco
                ? 'seta seta--destaque'
                : 'seta seta--apagada'
            }
            markerEnd={`url(#ponta-c-${idDaPonta})`}
          />
        )
      })}

      {f.dominio.map((elemento) => (
        <Bolinha
          key={`a-${elemento}`}
          x={COLUNAS[0]}
          y={posicao(f.dominio, elemento)}
          rotulo={elemento}
          lado="esquerda"
          aceso={elemento === emFoco}
          clicavel
          aoClicar={() => aoFocar(elemento)}
        />
      ))}

      {f.contradominio.map((elemento) => (
        <Bolinha
          key={`b-${elemento}`}
          x={COLUNAS[1]}
          y={posicao(f.contradominio, elemento)}
          rotulo={elemento}
          lado="direita"
          aceso={elemento === meioEmFoco}
        />
      ))}

      {g.contradominio.map((elemento) => (
        <Bolinha
          key={`c-${elemento}`}
          x={COLUNAS[2]}
          y={posicao(g.contradominio, elemento)}
          rotulo={elemento}
          lado="direita"
          aceso={elemento === fimEmFoco}
        />
      ))}
    </svg>
  )
}

function Bolinha({
  x,
  y,
  rotulo,
  lado,
  aceso,
  clicavel = false,
  aoClicar,
}: {
  x: number
  y: number
  rotulo: string
  lado: 'esquerda' | 'direita'
  aceso: boolean
  clicavel?: boolean
  aoClicar?: () => void
}) {
  const classes = [
    'ponto',
    aceso ? 'ponto--aceso' : '',
    clicavel ? 'ponto--clicavel' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <g
      className={classes}
      onClick={clicavel ? aoClicar : undefined}
      onKeyDown={
        clicavel
          ? (evento) => {
              if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault()
                aoClicar?.()
              }
            }
          : undefined
      }
      tabIndex={clicavel ? 0 : undefined}
      role={clicavel ? 'button' : undefined}
      aria-label={clicavel ? `seguir o caminho de ${rotulo}` : undefined}
    >
      {clicavel && <circle cx={x} cy={y} r={16} className="ponto__alvo" />}
      <circle cx={x} cy={y} r={RAIO_DO_PONTO} className="ponto__bola" />
      <text
        x={x + (lado === 'esquerda' ? -15 : 15)}
        y={y + 4}
        textAnchor={lado === 'esquerda' ? 'end' : 'start'}
        className="ponto__rotulo"
      >
        {rotulo}
      </text>
    </g>
  )
}
