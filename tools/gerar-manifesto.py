#!/usr/bin/env python3
"""
Gera a lista de fotos do site (images/manifest.js).

Quem lê essa lista é o js/main.js: cada foto vira uma imagem do carrossel,
da galeria em grade, da foto ampliada e das abas (Projetos, Obras, Desenhos).

No GitHub este script roda sozinho a cada envio de arquivos
(veja .github/workflows/publicar.yml). Para rodar no seu computador:
    python3 tools/gerar-manifesto.py

FOTO DA SEÇÃO "QUEM SOU": salve a sua foto como images/perfil.jpg (ou perfil.png, perfil.webp).
Enquanto ela não existir, o site mostra o avatar provisório (images/avatar-provisorio.svg).

COMO NOMEAR AS FOTOS (o nome do arquivo vira a legenda):
    "Residencial - Casa com piscina.jpg"   -> categoria "Residencial", legenda "Casa com piscina"
    "Casa com piscina.jpg"                 -> categoria padrão do grupo, legenda "Casa com piscina"
    "05 Residencial - Casa com piscina.jpg" -> o número no começo só define a ordem e não aparece
"""
import json
import os
import re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA_IMAGENS = os.path.join(RAIZ, "images")

# pasta -> categoria usada quando o nome do arquivo não traz uma ("Categoria - Legenda")
GRUPOS = {"projetos": "Projeto", "obras": "Obra", "desenhos": "Desenho"}
EXTENSOES = (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif")


def ordem_natural(texto):
    """Ordena 2 antes de 10 e ignora maiúsculas."""
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", texto)]


def descrever(nome_arquivo, categoria_padrao):
    """Tira categoria e legenda do nome do arquivo."""
    base = os.path.splitext(nome_arquivo)[0]
    base = re.sub(r"^\d+[\s._-]+", "", base)        # tira o número de ordem do começo
    if " " not in base:                              # nome sem espaços (ex.: foto-nova_01): hífens viram espaços
        base = re.sub(r"[-_]+", " ", base)
    base = base.strip()
    if " - " in base:
        categoria, legenda = [parte.strip() for parte in base.split(" - ", 1)]
    else:
        categoria, legenda = categoria_padrao, base
    legenda = legenda[:1].upper() + legenda[1:]
    return (categoria or categoria_padrao), legenda


def main():
    fotos = []
    for grupo, categoria_padrao in GRUPOS.items():
        pasta = os.path.join(PASTA_IMAGENS, grupo)
        if not os.path.isdir(pasta):
            continue
        for nome in sorted(os.listdir(pasta), key=ordem_natural):
            if not nome.lower().endswith(EXTENSOES):
                if not nome.startswith("."):
                    print("AVISO: ignorado (formato não suportado, use JPG, PNG, WebP, AVIF ou GIF): %s/%s" % (grupo, nome))
                continue
            categoria, legenda = descrever(nome, categoria_padrao)
            fotos.append({
                "src": "images/%s/%s" % (grupo, nome),
                "group": grupo,
                "cat": categoria,
                "cap": legenda,
            })

    # foto da seção "Quem sou": images/perfil.jpg (ou .png/.webp/...). Sem ela, o site usa o avatar provisório.
    perfil = None
    for ext in EXTENSOES:
        if os.path.isfile(os.path.join(PASTA_IMAGENS, "perfil" + ext)):
            perfil = "images/perfil" + ext
            break

    saida = os.path.join(PASTA_IMAGENS, "manifest.js")
    with open(saida, "w", encoding="utf-8") as f:
        f.write("// ARQUIVO GERADO AUTOMATICAMENTE por tools/gerar-manifesto.py. Não edite à mão.\n")
        f.write("window.FOTOS = ")
        json.dump(fotos, f, ensure_ascii=False, indent=1)
        f.write(";\n")
        f.write("window.FOTO_PERFIL = %s;\n" % json.dumps(perfil))

    resumo = ", ".join("%s: %d" % (g, sum(1 for x in fotos if x["group"] == g)) for g in GRUPOS)
    print("manifest.js gerado com %d fotos (%s)" % (len(fotos), resumo))


if __name__ == "__main__":
    main()
