"""Harness de correção dos exercícios.

Roda dentro do Pyodide, num Web Worker. Recebe o código do aluno e uma
lista de casos de teste (cada caso com argumentos e resultado esperado
escritos como literais Python) e devolve um relatório por caso.

Nada aqui depende do navegador: dá para testar no Node com o mesmo
Pyodide, e é o que fazemos nos testes do projeto.
"""

import ast
import contextlib
import io
import json
import traceback


class _ErroDeCaso(Exception):
    pass


def _avaliar_literal(fonte, onde):
    """Converte um literal Python (escrito por nós, não pelo aluno)."""
    try:
        return ast.literal_eval(fonte)
    except Exception as exc:  # pragma: no cover - erro de autoria do exercício
        raise _ErroDeCaso(f"literal inválido em {onde}: {fonte!r} ({exc})") from exc


def _formatar(valor):
    """repr estável: conjuntos e dicionários saem ordenados, para a
    mensagem de erro não mudar de uma execução para outra."""
    if isinstance(valor, (set, frozenset)):
        itens = sorted((_formatar(v) for v in valor))
        if not itens:
            return "set()"
        return "{" + ", ".join(itens) + "}"
    if isinstance(valor, dict):
        itens = sorted((f"{_formatar(k)}: {_formatar(v)}" for k, v in valor.items()))
        return "{" + ", ".join(itens) + "}"
    if isinstance(valor, tuple):
        if len(valor) == 1:
            return f"({_formatar(valor[0])},)"
        return "(" + ", ".join(_formatar(v) for v in valor) + ")"
    if isinstance(valor, list):
        return "[" + ", ".join(_formatar(v) for v in valor) + "]"
    return repr(valor)


def _comparar(obtido, esperado):
    """Igualdade tolerante: lista e tupla contam como iguais a conjunto
    quando o esperado é um conjunto, para o aluno não travar por detalhe
    de tipo ao devolver os pares de um fecho."""
    if isinstance(esperado, (set, frozenset)) and isinstance(obtido, (list, tuple)):
        try:
            return set(obtido) == set(esperado)
        except TypeError:
            return False
    if isinstance(esperado, bool):
        return obtido is esperado or obtido == esperado
    return obtido == esperado


def corrigir(codigo_do_aluno, nome_da_funcao, casos_json, limite_de_passos=20_000_000):
    """Devolve um relatório JSON-serializável.

    status: 'ok' | 'erro_de_definicao' | 'funcao_ausente'
    """
    casos = json.loads(casos_json) if isinstance(casos_json, str) else casos_json

    escopo = {}
    saida_da_definicao = io.StringIO()
    try:
        with contextlib.redirect_stdout(saida_da_definicao):
            exec(compile(codigo_do_aluno, "<codigo_do_aluno>", "exec"), escopo)
    except SyntaxError as exc:
        return {
            "status": "erro_de_definicao",
            "tipo_do_erro": "SyntaxError",
            "mensagem": f"linha {exc.lineno}: {exc.msg}",
            "traceback": "".join(traceback.format_exception_only(type(exc), exc)),
        }
    except BaseException as exc:
        return {
            "status": "erro_de_definicao",
            "tipo_do_erro": type(exc).__name__,
            "mensagem": str(exc),
            "traceback": traceback.format_exc(limit=3),
        }

    funcao = escopo.get(nome_da_funcao)
    if not callable(funcao):
        return {
            "status": "funcao_ausente",
            "nome_da_funcao": nome_da_funcao,
            "definidos": sorted(
                nome
                for nome, valor in escopo.items()
                if callable(valor) and not nome.startswith("__")
            ),
        }

    relatorios = []
    for caso in casos:
        relatorios.append(_rodar_caso(funcao, caso))

    total = len(relatorios)
    passaram = sum(1 for r in relatorios if r["passou"])
    return {
        "status": "ok",
        "total": total,
        "passaram": passaram,
        "tudo_certo": passaram == total and total > 0,
        "casos": relatorios,
    }


def _rodar_caso(funcao, caso):
    nome = caso.get("nome", "caso sem nome")
    base = {
        "nome": nome,
        "limite": bool(caso.get("limite", False)),
        "dica": caso.get("dica"),
        "passou": False,
        "argumentos": caso.get("argumentos", []),
        "esperado": caso.get("esperado"),
        "obtido": None,
        "saida": "",
        "erro": None,
    }

    try:
        argumentos = [
            _avaliar_literal(arg, f"argumento de {nome!r}")
            for arg in caso.get("argumentos", [])
        ]
        esperado = _avaliar_literal(caso["esperado"], f"esperado de {nome!r}")
    except _ErroDeCaso as exc:
        base["erro"] = {"tipo": "ExercicioMalFormado", "mensagem": str(exc)}
        return base

    base["esperado"] = _formatar(esperado)

    saida = io.StringIO()
    try:
        with contextlib.redirect_stdout(saida):
            obtido = funcao(*argumentos)
    except RecursionError:
        base["saida"] = saida.getvalue()
        base["erro"] = {
            "tipo": "RecursionError",
            "mensagem": "a função chamou a si mesma fundo demais — falta o caso base?",
        }
        return base
    except BaseException as exc:
        base["saida"] = saida.getvalue()
        base["erro"] = {
            "tipo": type(exc).__name__,
            "mensagem": str(exc),
            "traceback": _traceback_do_aluno(),
        }
        return base

    base["saida"] = saida.getvalue()
    base["obtido"] = _formatar(obtido)
    base["passou"] = bool(_comparar(obtido, esperado))
    return base


def _traceback_do_aluno():
    """Traceback sem as linhas do próprio harness."""
    linhas = traceback.format_exc().splitlines(keepends=True)
    uteis = [l for l in linhas if "harness" not in l and "_rodar_caso" not in l]
    return "".join(uteis[-6:])
