import type { Diagnostico } from '../dominio/funcao'

type Props = { diagnostico: Diagnostico }

/**
 * As três propriedades em tempo real. Quando uma falha, o painel diz
 * exatamente quem a quebrou — é o ponto da prática: ver a propriedade
 * quebrar no elemento, não só ler que ela falhou.
 */
export function PainelDePropriedades({ diagnostico }: Props) {
  const { bemDefinida, injetiva, sobrejetiva, bijetiva } = diagnostico

  return (
    <ul className="propriedades">
      <Propriedade
        nome="É função"
        vale={bemDefinida.vale}
        explicacaoQuandoVale="cada entrada tem exatamente uma saída"
        explicacaoQuandoFalha={
          bemDefinida.semImagem.length === 1
            ? `${bemDefinida.semImagem[0]} ainda não tem saída`
            : `${listar(bemDefinida.semImagem)} ainda não têm saída`
        }
      />
      <Propriedade
        nome="Injetiva"
        vale={injetiva.vale}
        explicacaoQuandoVale="entradas diferentes caem em saídas diferentes"
        explicacaoQuandoFalha={injetiva.colisoes
          .map(
            (colisao) =>
              `${listar(colisao.origens)} caem no mesmo ${colisao.destino}`,
          )
          .join('; ')}
      />
      <Propriedade
        nome="Sobrejetiva"
        vale={sobrejetiva.vale}
        explicacaoQuandoVale="todo elemento do contradomínio é atingido"
        explicacaoQuandoFalha={`${listar(sobrejetiva.naoAtingidos)} ${
          sobrejetiva.naoAtingidos.length === 1 ? 'não é atingido' : 'não são atingidos'
        }`}
      />
      <Propriedade
        nome="Bijetiva"
        vale={bijetiva}
        explicacaoQuandoVale="injetiva e sobrejetiva: dá para inverter"
        explicacaoQuandoFalha={motivoDeNaoSerBijetiva(diagnostico)}
      />
    </ul>
  )
}

function motivoDeNaoSerBijetiva(diagnostico: Diagnostico) {
  const faltas: string[] = []
  if (!diagnostico.bemDefinida.vale) faltas.push('ainda não é função')
  if (!diagnostico.injetiva.vale) faltas.push('não é injetiva')
  if (!diagnostico.sobrejetiva.vale) faltas.push('não é sobrejetiva')
  return `${faltas.join(' e ')} — sem bijeção não há inversa`
}

function listar(elementos: readonly string[]) {
  if (elementos.length === 0) return 'nenhum'
  if (elementos.length === 1) return elementos[0]
  return `${elementos.slice(0, -1).join(', ')} e ${elementos.at(-1)}`
}

function Propriedade({
  nome,
  vale,
  explicacaoQuandoVale,
  explicacaoQuandoFalha,
}: {
  nome: string
  vale: boolean
  explicacaoQuandoVale: string
  explicacaoQuandoFalha: string
}) {
  return (
    <li className={vale ? 'propriedade propriedade--vale' : 'propriedade'}>
      <span className="propriedade__marca" aria-hidden="true">
        {vale ? '✓' : '✕'}
      </span>
      <div>
        <span className="propriedade__nome">{nome}</span>
        <span className="propriedade__porque">
          {vale ? explicacaoQuandoVale : explicacaoQuandoFalha}
        </span>
      </div>
    </li>
  )
}
