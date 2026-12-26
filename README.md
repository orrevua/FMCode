# FMCode

Práticas interativas de **Fundamentos Matemáticos da Computação II** (FMC2,
UFRN). Cada tópico vira uma prática em dois movimentos:

1. **mexer no objeto matemático** e ver a propriedade quebrar na hora;
2. **programar o conceito** para entendê-lo e depois voltar à forma formal.

A ideia completa, incluindo turmas, ranking e painel da professora, está em
[`docs/handoff-2026-12-25.md`](docs/handoff-2026-12-25.md).

## Estado

Protótipo de **um tópico ponta a ponta**: funções, na cadeia
injetiva/sobrejetiva → composição → inversa.

O tópico veio do trabalho entregue à professora
([`docs/trabalho-funcoes.pdf`](docs/trabalho-funcoes.pdf)). Na conclusão
dele: *"No começo, a composição me parecia muito difícil, e a inversa mais
ainda"*. Os exemplos do diagrama e as provas são os do próprio trabalho.

Quatro telas, nos três movimentos da ideia:

1. **Mexa na função** — diagrama de setas clicável; as propriedades mudam
   junto e quem quebrou cada uma fica em destaque. O botão de inverter
   mostra por que a inversa falha, no elemento.
2. **Siga o caminho da composição** — A → B → C com o caminho aceso, para
   ver que a `f` age primeiro. Trocar a ordem aqui nem existe, e o app diz
   por quê.
3. **Programe a definição** — `e_injetiva`, `e_sobrejetiva`, `compor` e
   `inversa` em Python, com casos limite e dicas por caso.
4. **Monte a prova** — os passos da prova fora de ordem, misturados com
   passos que não pertencem a ela; conferência aponta a primeira posição
   errada, e o gabarito comenta passo a passo.

## Decisões tomadas

| Decisão | Escolha |
|---|---|
| Linguagem dos exercícios | Python no navegador, via Pyodide |
| Primeiro passo | Um tópico ponta a ponta (visualização → código → forma formal) |
| Stack | Vite + React + TypeScript, sem servidor |
| Pyodide | Servido pelo próprio app (`public/pyodide`), não por CDN |
| Parte formal | Montagem de prova conferível, com gabarito comentado, em vez de só autoavaliação |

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
npm run teste   # testes do modelo, das provas e dos exercícios
```

Os testes dos exercícios rodam a solução de referência de cada um contra os
próprios casos, no mesmo Pyodide do navegador, e conferem que o código
inicial ainda **não** passa. Caso de teste escrito errado aparece aqui, não
na frente de quem está estudando.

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

## Estrutura

```
src/dominio/        função finita, propriedades, composição, inversa, prova
src/componentes/    diagrama de setas, diagrama de composição, exercício
src/topicos/funcoes/ as quatro telas do tópico
src/conteudo/       exercícios e provas, em dados
src/lib/python/     Pyodide no worker e o corretor
```

O modelo de função trata o mapeamento como **parcial** de propósito:
enquanto a pessoa monta o diagrama há elementos sem seta, e é aí que dá
para mostrar que ainda não é função. Cada predicado devolve também **quem
quebrou** a propriedade, para a interface destacar o elemento em vez de só
dizer que falhou.

## O que ainda não existe

Turma, ranking, painel da professora e login — tudo o que o handoff coloca
depois da validação do formato. A correção hoje roda só no navegador, o que
basta para prática livre mas não para pontuação valendo.
