/** Renderiza `trechos entre crases` como código, sem puxar um parser de Markdown. */
export function ComCodigo({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/`([^`]+)`/g).map((parte, indice) =>
        indice % 2 === 1 ? <code key={indice}>{parte}</code> : parte,
      )}
    </>
  )
}
