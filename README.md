# FMCode

Práticas interativas de **Fundamentos Matemáticos da Computação II** (FMC2,
UFRN). Cada tópico vira uma prática em dois movimentos:

1. **mexer no objeto matemático** e ver a propriedade quebrar na hora;
2. **programar o conceito** para entendê-lo e depois voltar à forma formal.

A ideia completa, incluindo turmas, ranking e painel da professora, está em
[`docs/handoff-2026-12-25.md`](docs/handoff-2026-12-25.md).

## Estado

Esqueleto de pé e Python rodando no navegador. O tópico do primeiro
protótipo ainda não foi escolhido — depende do trabalho entregue à
professora.

## Decisões tomadas

| Decisão | Escolha |
|---|---|
| Linguagem dos exercícios | Python no navegador, via Pyodide |
| Primeiro passo | Um tópico ponta a ponta (visualização → código → forma formal) |
| Stack | Vite + React + TypeScript, sem servidor |
| Pyodide | Servido pelo próprio app (`public/pyodide`), não por CDN |

Turma, ranking e painel da professora ficam para depois da validação do
formato, e com dados fictícios até ela topar.

## Como rodar

```bash
npm install
npm run dev
```

O `predev` copia o runtime do Pyodide de `node_modules` para
`public/pyodide` (uns 13 MB, fora do Git). O navegador baixa esses arquivos
uma vez e guarda em cache.

Outros comandos:

```bash
npm run build   # typecheck + build de produção
npm run lint
```

## Como o código do aluno é corrigido

O Python roda **num Web Worker**, por dois motivos: o download de ~13 MB não
trava a interface, e um laço infinito só pode ser interrompido matando o
worker — é o que `ExecutorPython` faz ao estourar o tempo limite.

- `src/lib/python/harness.py` — corretor: executa o código, roda caso a caso
  e devolve um relatório. Separa erro de sintaxe, função com nome errado,
  exceção em tempo de execução e resposta errada, porque cada um pede uma
  mensagem diferente para quem está aprendendo.
- `src/lib/python/worker.ts` — carrega o Pyodide e hospeda o corretor.
- `src/lib/python/executor.ts` — lado da interface, com tempo limite.
- `src/tipos/exercicio.ts` — formato de um exercício e dos casos de teste.

Um exercício é declarativo: argumentos e resultado esperado são **literais
Python** (`'{(1, 2), (2, 3)}'`), lidos com `ast.literal_eval`, o que deixa
escrever conjuntos e tuplas sem conversão. Casos podem ser marcados como
`limite` (relação vazia, conjunto unitário) e levar uma `dica` que só
aparece quando aquele caso falha.

Exemplo em `src/conteudo/exercicio-de-teste.ts` — serve de verificação de
que o Python está de pé e sai quando os exercícios de verdade entrarem.
