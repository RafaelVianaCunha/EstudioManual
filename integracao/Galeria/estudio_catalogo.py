"""Entradas opcionais do Estúdio Manual. Mantém a ordem e os caminhos do acervo original."""

from pathlib import Path
from urllib.parse import quote
import os, json, tempfile, warnings


def completar(originais, raiz, entradas):
    dados = list(originais)
    ids = {r["id"] for r in dados}
    posicoes = {r["id"]: i for i, r in enumerate(dados)}
    entregues = set()
    caminhos = {r["f"] for r in dados}
    raiz = Path(raiz).resolve()
    base = (raiz / "EstudioManual/dados/producoes").resolve()
    if not base.is_relative_to(raiz):
        raise ValueError("Pasta de produção fora da videoteca.")
    for item in entradas:
        iid = item.get("id")
        troca = item.get("substitui")
        if type(iid) is not int or iid in entregues or not troca and (iid < 10001 or iid in ids):
            raise ValueError("Identificador do Estúdio repetido ou inválido.")
        entregues.add(iid)
        if troca and (iid not in posicoes or dados[posicoes[iid]]["f"] != troca):
            # Uma entrega posterior em gerar.py tem prioridade sobre a revisão antiga.
            warnings.warn(f"Item {iid} mudou na origem. Mantive a nova entrada de gerar.py.")
            continue

        def arquivo(campo, tipos, opcional=False):
            if opcional and not item.get(campo):
                return ""
            p = (raiz / item[campo]).resolve()
            if not p.is_relative_to(base) or not p.is_file() or p.suffix.lower() not in tipos:
                raise ValueError(f"Arquivo {campo} do Estúdio indisponível no item {iid}.")
            return quote(p.relative_to(raiz).as_posix())

        f = arquivo("video", {".mp4", ".mov", ".m4v"})
        capa = arquivo("cover", {".png", ".jpg", ".jpeg"})
        legenda = arquivo("caption", {".txt"}, True)
        thumb = arquivo("poster", {".png", ".jpg", ".jpeg"}, True)
        if f in caminhos:
            raise ValueError("Vídeo já presente na videoteca.")
        texto = (raiz / item["caption"]).read_text(encoding="utf-8-sig").strip() if legenda else ""
        pronto = dict(
            id=iid,
            t=item["title"],
            g=item["group"],
            v=item["version"],
            f=f,
            c=capa,
            l=legenda,
            p=thumb or capa,
            texto=texto,
            s=f"{item['seconds']:.1f}".replace(".", ","),
            fps=round(item["fps"]),
        )
        if troca:
            dados[posicoes[iid]] = pronto
        else:
            dados.append(pronto)
        ids.add(iid)
        caminhos.add(f)
    return dados


def gravar(originais, raiz):
    raiz = Path(raiz).resolve()
    catalogo = raiz / "EstudioManual/dados/videoteca.json"
    dados = completar(originais, raiz, json.loads(catalogo.read_text()) if catalogo.is_file() else [])
    modelo = (raiz / "Galeria/modelo.html").read_text(encoding="utf8")
    if modelo.count("DADOS_AQUI") != 1:
        raise ValueError("Confira o modelo da videoteca.")
    html = modelo.replace("DADOS_AQUI", json.dumps(dados, ensure_ascii=False).replace("<", r"\u003c"))
    alvo = raiz / "Abrir.html"
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf8", dir=raiz, delete=False) as temp:
        temp.write(html)
    try:
        if alvo.exists():
            os.chmod(temp.name, alvo.stat().st_mode & 0o777)
        os.replace(temp.name, alvo)
    finally:
        Path(temp.name).unlink(missing_ok=True)
    return len(dados)
