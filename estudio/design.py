"""Uma cena autoral é um conjunto fechado de dados de geometria. Não aceita scripts, URLs ou HTML."""

from .common import *

SHAPES = [
    "grupo",
    "esfera",
    "capsula",
    "caixa",
    "tubo",
    "arco",
    "cone",
    "anel",
    "lamina",
    "hemacia",
    "celula",
    "anticorpo",
    "lipidio",
    "gota",
    "espinho",
    "pilula",
    "filamento",
    "neurono",
    "microbio",
    "tecido",
    "fibra",
    "glandula",
    "molecula",
    "canal",
    "osso",
    "dente",
    "olho",
    "foliculo",
    "lente",
]
OBJETOS = ["toalha", "toalhaDobrada", "relogio", "frasco", "celular", "planta", "copo"]
SHAPES += OBJETOS
MOTIONS = [
    "fixo",
    "deslizar",
    "pulso",
    "girar",
    "bater",
    "crescer",
    "contrair",
    "vibrar",
    "flutuar",
    "orbitar",
    "ondular",
]


def vector(x, minimum=-30, maximum=30):
    require(isinstance(x, list) and len(x) == 3, "Cada posição ou escala precisa de três números.")
    return [number(k, minimum, maximum, "coordenada") for k in x]


def color(x):
    require(
        isinstance(x, str) and re.fullmatch(r"#[a-fA-F0-9]{6}", x), "Use uma cor de seis dígitos, como #E35639."
    )
    return x


def design(obj):
    require(isinstance(obj, dict), "A cena deve ser um objeto JSON.")
    nodes = obj.get("nodes")
    require(isinstance(nodes, list) and 1 <= len(nodes) <= 65, "Use entre 1 e 65 elementos em uma cena.")
    out = []
    cost = 0
    for i, n in enumerate(nodes):
        require(
            isinstance(n, dict) and n.get("shape") in SHAPES,
            "Geometria desconhecida no objeto " + str(i + 1) + ".",
        )
        parent = n.get("parent", -1)
        require(type(parent) is int and -1 <= parent < i, "O grupo pai deve aparecer antes da peça.")
        motion = n.get("motion", "fixo")
        require(motion in MOTIONS, "Movimento desconhecido.")
        pts = n.get("points", [])
        require(isinstance(pts, list) and len(pts) <= 35, "A curva excede o limite de 35 pontos.")
        a = number(n.get("from", 0), 0, 0.99, "início")
        b = number(n.get("to", 1), 0.01, 1, "fim")
        require(a < b, "O fim da ação precisa vir depois do início.")
        repeats = int(number(n.get("count", 1), 1, 32, "cópias"))
        pos = vector(n.get("pos", [0, 0, 0]))
        cost += repeats * (
            145
            if n["shape"] in OBJETOS
            else 70
            if n["shape"] in ("microbio", "neurono", "tecido", "glandula")
            else 12
            if n["shape"] in ("celula", "olho", "osso", "molecula", "dente")
            else 1
        )
        out.append(
            dict(
                shape=n["shape"],
                parent=parent,
                pos=pos,
                size=vector(n.get("size", [1, 1, 1]), 0.002, 30),
                color=color(n.get("color", "#e65138")),
                rot=vector(n.get("rot", [0, 0, 0]), -3600, 3600),
                motion=motion,
                move=vector(n.get("move", [0, 0, 0])),
                turn=vector(n.get("turn", [0, 0, 0]), -3600, 3600),
                count=repeats,
                step=vector(n.get("step", [0, 0, 0])),
                alpha=number(n.get("alpha", 1), 0.01, 1, "opacidade"),
                points=[vector(pt) for pt in pts],
                **{"from": a, "to": b},
            )
        )
    require(cost <= 2000, "Reduza o número de peças complexas na cena.")
    return dict(
        bg=color(obj.get("bg", "#0e3c4a")),
        camera=vector(obj.get("camera", [0, 0, 9])),
        end=vector(obj.get("end", [0.52, 0.36, 8.12])),
        aim=vector(obj.get("aim", [0, 0, 0])),
        nodes=out,
    )


def original_example():
    return design(
        dict(
            bg="#37192c",
            camera=[1.42, 0.21, 9.52],
            end=[-0.32, 0.4, 7.76],
            nodes=[
                dict(
                    shape="tubo",
                    pos=[0, -0.52, -1.11],
                    points=[[-3, -1.4, -1.1], [-1.4, -0.7, 0.02], [0.3, 0.1, -0.42], [2.6, 1.2, -1.4]],
                    size=[1, 1, 1],
                    color="#f25c60",
                    alpha=0.28,
                ),
                dict(
                    shape="hemacia",
                    pos=[-2.5, -1.61, -1.52],
                    size=[0.49, 0.38, 0.49],
                    rot=[42, 10, 32],
                    color="#ce3231",
                    motion="deslizar",
                    move=[2.26, 1.07, 1.15],
                    turn=[11, 19, -35],
                ),
                dict(
                    shape="hemacia",
                    pos=[-0.8, -0.52, -0.65],
                    size=[0.46, 0.42, 0.52],
                    rot=[25, 15, 62],
                    color="#e24832",
                    motion="deslizar",
                    move=[2.9, 1.14, -1.06],
                    turn=[80, 36, 55],
                ),
                dict(
                    shape="celula",
                    pos=[-0.24, 0.34, 0.25],
                    size=[1.23, 1.2, 1.3],
                    color="#42cbbb",
                    motion="pulso",
                    turn=[0, 18, 0],
                ),
                dict(
                    shape="anticorpo",
                    pos=[-0.8, 2.76, 1.17],
                    size=[0.51, 0.51, 0.51],
                    color="#ffbf2a",
                    motion="deslizar",
                    move=[0.47, -1.23, -0.3],
                    turn=[0, 42, -13],
                ),
            ],
        )
    )
