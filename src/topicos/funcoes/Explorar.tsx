import { useState } from 'react'
import { DiagramaDeSetas } from '../../componentes/DiagramaDeSetas'
import { PainelDePropriedades } from '../../componentes/PainelDePropriedades'
import {
  diagnosticar,
  inverter,
  type Elemento,
  type FuncaoFinita,
  type MotivoDaFalhaDaInversa,
} from '../../dominio/funcao'
import { exemplos } from './exemplos'

/**
 * Primeiro movimento: mexer na função e ver a propriedade quebrar na hora.
 */
export function Explorar() {
  const [exemploEscolhido, setExemploEscolhido] = useState(exemplos[0].id)
  const [funcao, setFuncao] = useState<FuncaoFinita>(exemplos[0].funcao)
  const [mostrandoInversa, setMostrandoInversa] = useState(false)

  const exemplo = exemplos.find((e) => e.id === exemploEscolhido) ?? exemplos[0]
  const diagnostico = diagnosticar(funcao)
  const resultadoDaInversa = inverter(funcao)

  function escolherExemplo(id: string) {
    const escolhido = exemplos.find((e) => e.id === id)
    if (!escolhido) return
    setExemploEscolhido(id)
    setFuncao(escolhido.funcao)
    setMostrandoInversa(false)
  }

  function definirSeta(entrada: Elemento, saida: Elemento | null) {
    setFuncao((atual) => ({
      ...atual,
      leva: { ...atual.leva, [entrada]: saida ?? undefined },
    }))
    setMostrandoInversa(false)
  }

  return (
    <section className="cartao">
      <h2>1. Mexa na função</h2>
      <p className="enunciado">
        Clique num elemento da esquerda e depois num da direita para mudar para
        onde a seta vai. As propriedades à direita mudam junto, e quem quebrou
        cada uma fica em destaque.
      </p>

      <div className="abas" role="tablist" aria-label="Exemplos do trabalho">
        {exemplos.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === exemploEscolhido}
            className={
              item.id === exemploEscolhido ? 'aba aba--ativa' : 'aba'
            }
            onClick={() => escolherExemplo(item.id)}
          >
            {item.nome}
          </button>
        ))}
      </div>

      <p className="regra">
        <code>{exemplo.regra}</code>
      </p>

      <div className="lado-a-lado">
        <DiagramaDeSetas
          funcao={funcao}
          rotuloDoDominio="Domínio"
          rotuloDoContradominio="Contradomínio"
          aoDefinirSeta={definirSeta}
        />
        <div>
          <PainelDePropriedades diagnostico={diagnostico} />
          <p className="observacao">{exemplo.observacao}</p>
        </div>
      </div>

      <div className="barra">
        <button
          type="button"
          className="secundaria"
          onClick={() => setMostrandoInversa((valor) => !valor)}
        >
          {mostrandoInversa ? 'Esconder a volta' : 'Tentar inverter'}
        </button>
        <button
          type="button"
          className="secundaria"
          onClick={() => escolherExemplo(exemploEscolhido)}
        >
          Voltar ao exemplo
        </button>
      </div>

      {mostrandoInversa && (
        <div className="inversa">
          {resultadoDaInversa.ok ? (
            <>
              <p className="inversa__veredito inversa__veredito--ok">
                É bijetiva, então a volta também é função: toda entrada da
                direita tem uma saída, e uma só.
              </p>
              <DiagramaDeSetas
                funcao={resultadoDaInversa.funcao}
                rotuloDoDominio="Contradomínio"
                rotuloDoContradominio="Domínio"
                realcarPropriedades={false}
              />
            </>
          ) : (
            <>
              <p className="inversa__veredito">
                Virando as setas, a volta não é função. Veja onde:
              </p>
              <ul className="motivos">
                {resultadoDaInversa.motivos
                  .flatMap(explicarFalha)
                  .map((linha) => (
                    <li key={linha}>{linha}</li>
                  ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  )
}

function explicarFalha(motivo: MotivoDaFalhaDaInversa): string[] {
  if (motivo.tipo === 'nao_injetiva') {
    return motivo.colisoes.map(
      (colisao) =>
        `${colisao.destino} receberia a volta de ${colisao.origens.join(
          ' e de ',
        )}: duas saídas para a mesma entrada, e isso não é função.`,
    )
  }
  if (motivo.tipo === 'nao_sobrejetiva') {
    return motivo.naoAtingidos.map(
      (elemento) =>
        `${elemento} não é atingido na ida, então na volta ficaria sem saída nenhuma.`,
    )
  }
  return motivo.semImagem.map(
    (elemento) => `Antes disso: ${elemento} ainda não tem seta de ida.`,
  )
}
