// Copia o runtime do Pyodide de node_modules para public/pyodide, para o app
// servir o Python por conta própria (sem CDN, e funcionando offline no PWA).
// Roda antes de `dev` e de `build`; pula o trabalho se já estiver copiado.
import { cp, mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = dirname(dirname(fileURLToPath(import.meta.url)))
const origem = join(raiz, 'node_modules', 'pyodide')
const destino = join(raiz, 'public', 'pyodide')

// Só o que o loadPyodide precisa em tempo de execução. Os .map e os
// console*.html ficam de fora para não inchar o build.
const arquivos = [
  'pyodide.asm.js',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'pyodide.mjs',
  'pyodide.js',
  'pyodide-lock.json',
  'python_stdlib.zip',
]

const versaoDoPacote = JSON.parse(
  await readFile(join(origem, 'package.json'), 'utf8'),
).version
const carimbo = join(destino, '.versao')

try {
  if ((await readFile(carimbo, 'utf8')).trim() === versaoDoPacote) {
    console.log(`pyodide ${versaoDoPacote} já está em public/pyodide`)
    process.exit(0)
  }
} catch {
  // ainda não copiado
}

await mkdir(destino, { recursive: true })
let copiados = 0
for (const arquivo of arquivos) {
  try {
    await stat(join(origem, arquivo))
  } catch {
    continue // nem toda versão traz todos os arquivos
  }
  await cp(join(origem, arquivo), join(destino, arquivo))
  copiados += 1
}
await writeFile(carimbo, `${versaoDoPacote}\n`)
console.log(`pyodide ${versaoDoPacote}: ${copiados} arquivos em public/pyodide`)
