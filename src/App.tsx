import { useEffect, useMemo, useState } from 'react'
import { ExecutorPython, type EstadoDoExecutor } from './lib/python/executor'
import { exercicioDeTeste } from './conteudo/exercicio-de-teste'
import type { Relatorio } from './tipos/exercicio'

const rotuloDoEstado: Record<EstadoDoExecutor, string> = {
  parado: 'Python ainda não carregado',
  carregando_runtime: 'Carregando o Python (uma vez só)…',
  carregando_harness: 'Preparando o corretor…',
  pronto: 'Python pronto',
  corrigindo: 'Rodando os testes…',
  falhou: 'O Python não carregou',
}

export default function App() {
  const executor = useMemo(() => new ExecutorPython(), [])
  const [estado, setEstado] = useState<EstadoDoExecutor>('parado')
  const [codigo, setCodigo] = useState(exercicioDeTeste.codigoInicial)
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null)

  useEffect(() => {
    const parar = executor.observar(setEstado)
    executor.aquecer()
    return () => {
      parar()
      executor.encerrar()
    }
  }, [executor])

  const ocupado = estado === 'corrigindo'

  async function testar() {
    setRelatorio(
      await executor.corrigir(
        codigo,
        exercicioDeTeste.nomeDaFuncao,
        exercicioDeTeste.casos,
      ),
    )
  }

  return (
    <main className="pagina">
      <header className="cabecalho">
        <h1>FMCode</h1>
        <p className="subtitulo">
          Práticas interativas de Fundamentos Matemáticos da Computação II
        </p>
      </header>

      <section className="cartao">
        <h2>{exercicioDeTeste.titulo}</h2>
        <p className="enunciado">
          <ComCodigo texto={exercicioDeTeste.enunciado} />
        </p>

        <textarea
          className="editor"
          spellCheck={false}
          value={codigo}
          onChange={(evento) => setCodigo(evento.target.value)}
          aria-label="Código Python"
        />

        <div className="barra">
          <button
            type="button"
            className="principal"
            onClick={testar}
            disabled={ocupado}
          >
            {ocupado ? 'Rodando…' : 'Testar'}
          </button>
          <span className={`estado estado--${estado}`}>
            {rotuloDoEstado[estado]}
          </span>
        </div>

        {relatorio && <Resultado relatorio={relatorio} />}
      </section>
    </main>
  )
}

function Resultado({ relatorio }: { relatorio: Relatorio }) {
  if (relatorio.status === 'erro_de_definicao') {
    return (
      <div className="aviso aviso--erro">
        <strong>O código nem chegou a rodar.</strong>
        <p>
          {relatorio.tipo_do_erro}: {relatorio.mensagem}
        </p>
      </div>
    )
  }

  if (relatorio.status === 'funcao_ausente') {
    return (
      <div className="aviso aviso--erro">
        <strong>
          Não encontrei a função <code>{relatorio.nome_da_funcao}</code>.
        </strong>
        <p>
          {relatorio.definidos.length
            ? `Você definiu: ${relatorio.definidos.join(', ')}.`
            : 'Nenhuma função foi definida.'}
        </p>
      </div>
    )
  }

  if (relatorio.status === 'tempo_esgotado') {
    return (
      <div className="aviso aviso--erro">
        <strong>Passou do tempo.</strong>
        <p>
          O código rodou por mais de {relatorio.limite_em_ms / 1000} s — em
          geral é um laço que não termina.
        </p>
      </div>
    )
  }

  if (relatorio.status === 'falha_no_runtime') {
    return (
      <div className="aviso aviso--erro">
        <strong>Falha no Python do navegador.</strong>
        <p>{relatorio.mensagem}</p>
      </div>
    )
  }

  return (
    <div className="resultado">
      <p className={relatorio.tudo_certo ? 'placar placar--ok' : 'placar'}>
        {relatorio.passaram} de {relatorio.total} casos
      </p>
      <ul className="casos">
        {relatorio.casos.map((caso) => (
          <li
            key={caso.nome}
            className={caso.passou ? 'caso caso--ok' : 'caso caso--falhou'}
          >
            <div className="caso__topo">
              <span className="caso__marca">{caso.passou ? '✓' : '✕'}</span>
              <span className="caso__nome">{caso.nome}</span>
              {caso.limite && <span className="etiqueta">caso limite</span>}
            </div>
            {!caso.passou && (
              <div className="caso__detalhe">
                <code>
                  {caso.erro
                    ? `${caso.erro.tipo}: ${caso.erro.mensagem}`
                    : `esperado ${caso.esperado}, obtido ${caso.obtido}`}
                </code>
                {caso.dica && <p className="dica">{caso.dica}</p>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Renderiza `trechos entre crases` como código, sem puxar um parser de Markdown. */
function ComCodigo({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/`([^`]+)`/g).map((parte, indice) =>
        indice % 2 === 1 ? <code key={indice}>{parte}</code> : parte,
      )}
    </>
  )
}
