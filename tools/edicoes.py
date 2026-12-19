"""Congela os tempos de movimento de módulos Three.js já inspecionados.
Execute depois de tools.import_scenes e revise os nomes antes de incluir novos planos.
"""

from estudio.graphics import Graphics, LIB, BASE, PROJECTS, group
from estudio.common import write, read, digest, require
import json, re

packs = ("bronq4", "sol4", "gato4", "fio4", "sinal4", "vac4")


def inspect():
    catalog = json.loads(read(BASE / "motor" / "acervo" / "index.json"))
    out = {}
    with Graphics(270, 480) as engine:
        for pack in packs:
            if pack + "-1" not in LIB:
                group(pack, "Revisão", [(0, 1, "Consulta")])
            p = engine.page(pack)
            meta = p.evaluate("""async()=>{const m=await import('/acervo/'+window.config.pack+'/cenas.js')
            return {cover:m.capa,times:m.cortes.map(([a,b])=>[+a.toFixed(4),b.name])}}""")
            tm = json.loads(read(PROJECTS / catalog[pack] / "voz" / "lines.json", 500000))
            meta["timeline"] = tm["lines"]
            meta["duration"] = tm["duration"]
            out[pack] = meta
            print(pack, meta["duration"], ",".join(k or "-" for _, k in meta["times"]), flush=True)
    write(BASE / "output" / "cortes4.json", out)


if __name__ == "__main__":
    inspect()


TITLES = {
    "bronq4": (
        "Caminho do ar",
        "Bebê alcança o milho|Grão de milho em movimento|Bebê e milho|Corte da garganta e passagem para a traqueia|Milho nos brônquios|Radiografia de tórax|Câmera do broncoscópio|Monitor da broncoscopia|Imagem dentro do brônquio|Pinça alcançando o milho|Bebê e alimento|Pessoa pede ajuda|Equipe de socorro",
    ),
    "sol4": (
        "Pele e sol",
        "Comparação de braços na praia|Contato com a pele|Camadas da pele|Vaso sanguíneo dilatado|Ampliação de terminações nervosas|Marcas nos braços|Melanócito produz pigmento|Pigmento sobre o núcleo da célula|Detalhe da dupla hélice|Braços na praia|Detalhe do bronzeado|Cabine de bronzeamento|Protetor solar|Corte da pele|Creme de proteção|Cena na praia|Guarda-sol|Revelação dos braços",
    ),
    "gato4": (
        "Animais e jardim",
        "Caroços em sequência no braço|Colônia de fungos|Gato e rosa lado a lado|Pele em corte|Arranhão na pele|Detalhe do tecido|Ampliação do fungo|Braço e lesões|Camadas da pele|Articulação|Defesas do organismo|Detalhe do braço|Tratamento|Clínica veterinária|Pele do antebraço|Lavagem da região|Unidade de saúde|Evolução no braço|Consulta médica|Gato e espinho de rosa|Retorno à consulta|Braço com caroços",
    ),
    "fio4": (
        "Piolho e contato",
        "Ovo no fio de cabelo|Comparação de fios e lêndea|Crianças próximas|Piolho atravessa de um fio para outro|Ampliação das patas|Crianças e contato|Dois fios se aproximam|Crianças brincando|Lente sobre o cabelo|Crianças próximas|Inspeção do couro cabeludo|Visão das crianças|Cabelo em detalhe|Cabeças em contato|Pente fino nos fios|Alerta de produto|Fechamento no fio de cabelo",
    ),
    "sinal4": (
        "Fome e saciedade",
        "Caneta em consultório|Prato e garfo|Estômago em corte|Pessoa à mesa|Parede do tubo digestivo|Sinais de saciedade|Relógio e duração|Volta ao consultório|Receptores em detalhe|Sinal chega ao cérebro|Jantar|Balança|Comunicação entre órgãos|Sistema digestivo|Caneta e consultório",
    ),
    "vac4": (
        "Vacina e acesso",
        "Tempo após contato|Posto de saúde|Rede de atendimento|Mensagem no celular|Caminho até a unidade|Contato direto com lesão na pele|Consulta|Perguntas no atendimento|Calendário de atendimento|Aproximação ao vírus|Interior da partícula viral|Duas partículas em comparação|Defesa do organismo|Tempo na ampulheta|Observação de sinais|Manchas no braço|Unidade de atendimento|Trajeto na rua|Toalha de uso pessoal|Tela de mensagem",
    ),
}


def save():
    cuts = json.loads(read(BASE / "output/cortes4.json", 2500000))
    dest = BASE / "motor/novos.json"
    data = json.loads(read(dest, 2500000))
    for name, (theme, words) in TITLES.items():
        meta = cuts[name]
        labels = words.split("|")
        assert len(labels) == len(meta["times"]), name
        marks = meta["timeline"]
        ts = [x[0] for x in meta["times"]] + [meta["duration"]]
        plans = [[t, round(ts[i + 1] - 0.0005, 5), labels[i]] for i, t in enumerate(ts[:-1])]
        assert all(x < y for x, y, _ in plans)
        # Estes tempos pertencem aos módulos POC4. Uma versão narrada pelo Nicolas usa outro relógio.
        data[name] = dict(
            theme=theme,
            cover=meta["cover"],
            duration=meta["duration"],
            shots=plans,
            timeline=[dict(start=m["start"], end=m["end"], digest=digest(m["text"].strip())) for m in marks],
        )
    write(dest, data)
