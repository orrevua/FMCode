import { useEffect, useMemo, useState } from 'react'
import { Explorar } from './topicos/funcoes/Explorar'
import { Exercicio } from './componentes/Exercicio'
import { ExecutorPython, type EstadoDoExecutor } from './lib/python/executor'
import { exercicioDeTeste } from './conteudo/exercicio-de-teste'

export default function App() {
  const executor = useMemo(() => new ExecutorPython(), [])
  const [estado, setEstado] = useState<EstadoDoExecutor>('parado')

  useEffect(() => {
    const parar = executor.observar(setEstado)
    executor.aquecer()
    return () => {
      parar()
      executor.encerrar()
    }
  }, [executor])

  return (
    <main className="pagina">
      <header className="cabecalho">
        <h1>FMCode</h1>
        <p className="subtitulo">
          Funções: injetiva, sobrejetiva, composição e inversa
        </p>
      </header>

      <Explorar />

      <section className="cartao">
        <h2>2. Programe a definição</h2>
        <p className="enunciado">
          Quando a definição não entra, implemente ela. Escrever o código
          obriga a percorrer o que a definição pede.
        </p>
        <Exercicio
          exercicio={exercicioDeTeste}
          executor={executor}
          estado={estado}
        />
      </section>
    </main>
  )
}
