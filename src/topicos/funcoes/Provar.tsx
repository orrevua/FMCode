import { useMemo, useState } from 'react'
import { conferir, embaralharPassos } from '../../dominio/prova'
import { provasDeFuncoes } from '../../conteudo/provas-de-funcoes'
import type { ConferenciaDaProva } from '../../tipos/prova'

/**
 * Terceiro movimento: a forma formal.
 *
 * Em vez de só mostrar a prova pronta e pedir autoavaliação, a pessoa monta
 * a ordem dos passos. Dá para conferir de verdade, e o erro mais comum —
 * trocar o começo da injetividade pelo da sobrejetividade — vira uma
 * escolha concreta, porque os dois começos estão na mesa.
 */
export function Provar() {
  const [escolhida, setEscolhida] = useState(provasDeFuncoes[0].id)
  const [montagem, setMontagem] = useState<string[]>([])
  const [conferencia, setConferencia] = useState<ConferenciaDaProva | null>(null)
  const [mostrandoGabarito, setMostrandoGabarito] = useState(false)

  const prova =
    provasDeFuncoes.find((item) => item.id === escolhida) ?? provasDeFuncoes[0]
  const disponiveis = useMemo(() => embaralharPassos(prova), [prova])

  function trocarDeProva(id: string) {
    setEscolhida(id)
    setMontagem([])
    setConferencia(null)
    setMostrandoGabarito(false)
  }

  function acrescentar(id: string) {
    setMontagem((atual) => [...atual, id])
    setConferencia(null)
  }

  function tirar(posicao: number) {
    setMontagem((atual) => atual.filter((_, indice) => indice !== posicao))
    setConferencia(null)
  }

  const naMesa = disponiveis.filter((passo) => !montagem.includes(passo.id))
  const textoDe = (id: string) =>
    prova.passos.find((passo) => passo.id === id)

  return (
    <section className="cartao">
      <h2>4. Monte a prova</h2>
      <p className="enunciado">
        Agora a forma formal, com a intuição já construída. Clique nos passos
        na ordem em que eles entram na prova. Há passos que não pertencem a
        esta prova — escolher entre eles é escolher o que se está provando.
      </p>

      <div className="abas" role="tablist" aria-label="Provas">
        {provasDeFuncoes.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === escolhida}
            className={item.id === escolhida ? 'aba aba--ativa' : 'aba'}
            onClick={() => trocarDeProva(item.id)}
          >
            {item.titulo}
          </button>
        ))}
      </div>

      <p className="enunciado-da-prova">{prova.enunciado}</p>
      <p className="observacao">{prova.ponte}</p>

      <div className="prova">
        <div>
          <h3>Sua prova</h3>
          {montagem.length === 0 ? (
            <p className="prova__vazia">
              Nenhum passo ainda. Comece pelo que abre a prova.
            </p>
          ) : (
            <ol className="prova__montagem">
              {montagem.map((id, posicao) => {
                const passo = textoDe(id)
                const errado =
                  conferencia !== null && conferencia.primeiroErro === posicao
                return (
                  <li key={`${id}-${posicao}`} className="prova__item">
                    <div className={errado ? 'passo passo--errado' : 'passo'}>
                      <span>
                        {passo?.texto}
                        {passo?.justificativa && (
                          <em className="passo__justificativa">
                            {' '}
                            ({passo.justificativa})
                          </em>
                        )}
                      </span>
                      <button
                        type="button"
                        className="passo__tirar"
                        onClick={() => tirar(posicao)}
                        aria-label={`tirar o passo ${posicao + 1}`}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </div>

        <div>
          <h3>Passos disponíveis</h3>
          <ul className="prova__mesa">
            {naMesa.map((passo) => (
              <li key={passo.id}>
                <button
                  type="button"
                  className="passo passo--disponivel"
                  onClick={() => acrescentar(passo.id)}
                >
                  {passo.texto}
                  {passo.justificativa && (
                    <em className="passo__justificativa">
                      {' '}
                      ({passo.justificativa})
                    </em>
                  )}
                </button>
              </li>
            ))}
            {naMesa.length === 0 && (
              <li className="prova__vazia">Todos os passos já estão na prova.</li>
            )}
          </ul>
        </div>
      </div>

      <div className="barra">
        <button
          type="button"
          className="principal"
          onClick={() => setConferencia(conferir(prova, montagem))}
          disabled={montagem.length === 0}
        >
          Conferir
        </button>
        <button
          type="button"
          className="secundaria"
          onClick={() => {
            setMontagem([])
            setConferencia(null)
          }}
        >
          Limpar
        </button>
        <button
          type="button"
          className="secundaria"
          onClick={() => setMostrandoGabarito((valor) => !valor)}
        >
          {mostrandoGabarito ? 'Esconder o gabarito' : 'Ver o gabarito comentado'}
        </button>
      </div>

      {conferencia && (
        <p
          className={
            conferencia.certa ? 'veredito veredito--ok' : 'veredito'
          }
        >
          {conferencia.mensagem}
        </p>
      )}

      {mostrandoGabarito && (
        <div className="gabarito">
          <h3>Gabarito comentado</h3>
          <ol>
            {prova.ordemCorreta.map((id) => {
              const passo = textoDe(id)
              return (
                <li key={id}>
                  <span className="gabarito__passo">{passo?.texto}</span>
                  <span className="gabarito__comentario">
                    {passo?.comentario}
                  </span>
                </li>
              )
            })}
          </ol>
          <h4>Os que não entram</h4>
          <ul className="gabarito__distratores">
            {prova.passos
              .filter((passo) => passo.distrator)
              .map((passo) => (
                <li key={passo.id}>
                  <span className="gabarito__passo">{passo.texto}</span>
                  <span className="gabarito__comentario">{passo.comentario}</span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </section>
  )
}
