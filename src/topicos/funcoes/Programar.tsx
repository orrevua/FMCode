import { useState } from 'react'
import { Exercicio } from '../../componentes/Exercicio'
import type { ExecutorPython, EstadoDoExecutor } from '../../lib/python/executor'
import { exerciciosDeFuncoes } from '../../conteudo/exercicios-de-funcoes'

type Props = { executor: ExecutorPython; estado: EstadoDoExecutor }

/**
 * Segundo movimento: implementar a definição.
 *
 * A ordem dos exercícios segue a cadeia do tópico — injetiva e sobrejetiva
 * primeiro, porque a inversa depende das duas.
 */
export function Programar({ executor, estado }: Props) {
  const [escolhido, setEscolhido] = useState(exerciciosDeFuncoes[0].id)
  const exercicio =
    exerciciosDeFuncoes.find((item) => item.id === escolhido) ??
    exerciciosDeFuncoes[0]

  return (
    <section className="cartao">
      <h2>3. Programe a definição</h2>
      <p className="enunciado">
        Quando a definição não entra, implemente ela. O código obriga a
        percorrer exatamente o que a definição pede, e os testes incluem os
        casos limite que costumam derrubar a intuição.
      </p>

      <div className="abas" role="tablist" aria-label="Exercícios">
        {exerciciosDeFuncoes.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === escolhido}
            className={item.id === escolhido ? 'aba aba--ativa' : 'aba'}
            onClick={() => setEscolhido(item.id)}
          >
            {item.titulo}
          </button>
        ))}
      </div>

      <Exercicio
        key={exercicio.id}
        exercicio={exercicio}
        executor={executor}
        estado={estado}
      />
    </section>
  )
}
