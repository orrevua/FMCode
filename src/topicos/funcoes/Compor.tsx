import { useState } from 'react'
import { DiagramaDeComposicao } from '../../componentes/DiagramaDeComposicao'
import { compor, type Elemento } from '../../dominio/funcao'
import { composicaoDoTrabalho } from './exemplos'

const { f, g } = composicaoDoTrabalho

/**
 * Segundo bloco do primeiro movimento: a ordem da composição.
 *
 * Duas coisas ficam visíveis aqui. A f é aplicada primeiro, mesmo estando
 * escrita à direita em g∘f. E trocar a ordem não só muda o resultado: às
 * vezes a outra ordem nem existe, porque a imagem de uma não cabe no
 * domínio da outra.
 */
export function Compor() {
  const [emFoco, setEmFoco] = useState<Elemento | null>('2')

  const composta = compor(g, f)
  const naOutraOrdem = compor(f, g)

  const meio = emFoco === null ? undefined : f.leva[emFoco]
  const fim = meio === undefined ? undefined : g.leva[meio]

  return (
    <section className="cartao">
      <h2>2. Siga o caminho da composição</h2>
      <p className="enunciado">
        Clique num elemento de <code>A</code> para acender o caminho inteiro.
        Em <code>g∘f</code> a <code>f</code> age primeiro, mesmo estando
        escrita à direita.
      </p>

      <p className="regra">
        <code>f(x) = x + 1</code> de A em B, <code>g(x) = x²</code> de B em C
      </p>

      <DiagramaDeComposicao
        f={f}
        g={g}
        emFoco={emFoco}
        aoFocar={(elemento) =>
          setEmFoco((atual) => (atual === elemento ? null : elemento))
        }
      />

      <div className="conta">
        {emFoco === null || meio === undefined || fim === undefined ? (
          <p className="conta__vazia">
            Escolha um elemento de A para ver a conta passo a passo.
          </p>
        ) : (
          <p>
            <code>
              (g∘f)({emFoco}) = g(f({emFoco})) = g({meio}) = {fim}
            </code>
          </p>
        )}
      </div>

      {composta.ok && (
        <p className="observacao">
          Juntando os dois passos, <code>g∘f</code> vai direto de A em C: o B
          some do resultado, mas é ele que faz a ponte — por isso aparece nas
          duas, <code>f: A → B</code> e <code>g: B → C</code>.
        </p>
      )}

      <div className="aviso aviso--atencao">
        <strong>E se invertermos a ordem, f∘g?</strong>
        {naOutraOrdem.ok ? (
          <p>
            Dá para escrever, mas o resultado é outro: a ordem muda a conta.
          </p>
        ) : (
          <p>
            Aqui <code>f∘g</code> nem chega a existir. A imagem de g é{' '}
            {naOutraOrdem.forasDoDominio.join(', ')}, e nada disso está no
            domínio de f ({f.dominio.join(', ')}), então não há onde aplicar f
            depois de g.
          </p>
        )}
      </div>
    </section>
  )
}
