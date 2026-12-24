"""Monta as páginas do site a partir das partes.

Uso, na raiz do projeto: py build.py

Cada arquivo de pages/ é o esqueleto de uma tela e vira um .html de mesmo nome na raiz. Cada linha
<!-- include pasta/arquivo.html --> dele é trocada pelo arquivo de sections/, com o recuo da própria linha.
O CSS e o JS são ligados direto nos esqueletos e não passam por aqui: ao mudar só eles, basta atualizar o navegador.

Tela nova: crie a pasta dela em sections/, copie um esqueleto de pages/ trocando o título, a descrição e as partes,
e ponha o link num livro da estante, em sections/shelf/shelf.html.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PAGES = ROOT / "pages"
SECTIONS = ROOT / "sections"
INCLUDE = re.compile(r"^([ \t]*)<!--\s*include\s+(\S+)\s*-->[ \t]*$", re.MULTILINE)
NOTICE = "<!-- Gerado pelo build.py a partir de pages/ e sections/. Não edite aqui: a próxima geração apaga a mudança. -->"


def include(match):
    indent, name = match.groups()
    lines = (SECTIONS / name).read_text(encoding="utf-8").rstrip("\n").split("\n")
    return "\n".join(indent + line if line else line for line in lines)


def build(page):
    doctype, rest = INCLUDE.sub(include, page.read_text(encoding="utf-8")).split("\n", 1)
    return f"{doctype}\n{NOTICE}\n{rest}"


if __name__ == "__main__":
    for page in sorted(PAGES.glob("*.html")):
        (ROOT / page.name).write_text(build(page), encoding="utf-8", newline="\n")
        print(f"{page.name} gerado.")
