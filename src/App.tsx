import { useEffect, useMemo, useState } from 'react'
import { Explorar } from './topicos/funcoes/Explorar'
import { Compor } from './topicos/funcoes/Compor'
import { Programar } from './topicos/funcoes/Programar'
import { Provar } from './topicos/funcoes/Provar'
import { ExecutorPython, type EstadoDoExecutor } from './lib/python/executor'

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

      <Compor />

      <Programar executor={executor} estado={estado} />

      <Provar />
    </main>
  )
}
