"""Planos de câmera nativos. A faixa de cada plano é medida no relógio do respectivo projeto."""

from .common import *

CREDIT = "Pelve adaptada de K. Browne e H. Schlehlein, Human Reference Atlas, 2024, v1.3. CC BY 4.0. https://doi.org/10.48539/HBM853.VCFM.778"
LIB = {}


def group(pack, theme, parts):
    for i, (start, end, name) in enumerate(parts):
        sid = pack + "-" + str(i + 1)
        LIB[sid] = dict(
            id=sid,
            pack=pack,
            name=name,
            group=theme,
            start=start,
            end=end,
            seconds=round(end - start, 3),
            wide=pack == "wide",
            credit=CREDIT if pack == "pelve" else "",
        )


group(
    "mpox",
    "Pele e contágio",
    [
        (0, 5.9, "Mpox • bolha e crosta em tela dividida"),
        (5.92, 7.21, "Close da crosta no braço"),
        (7.24, 9.2, "Ampliação da crosta"),
        (9.23, 11.46, "Comparação das duas fases"),
        (11.49, 16.18, "Evolução da lesão na pele"),
        (16.21, 18.39, "Partícula do vírus da mpox"),
        (18.42, 19.73, "Pessoa observa o braço"),
        (19.76, 21.09, "Detalhe da boca"),
        (21.12, 25.53, "Contato entre peles"),
        (25.58, 29.04, "Beijo entre dois personagens"),
        (29.08, 31.99, "Toalha no banheiro"),
        (32.02, 34.73, "Macro das fibras do tecido"),
        (34.77, 40.47, "Entrada pela barreira da pele"),
        (43.33, 48.55, "Vírus e célula em corte"),
        (51.08, 54.27, "Dias passando no calendário"),
        (59.19, 62.99, "Gânglio em detalhe"),
        (66.98, 76.65, "Mudança da lesão com os dias"),
        (76.7, 81.74, "Celular em primeiro plano"),
        (84.17, 86.08, "Unidade de saúde"),
        (86.11, 88.84, "Exame no laboratório"),
        (99.82, 108.91, "Cicatrização da crosta"),
        (108.95, 111.91, "Pele cicatrizada em corte"),
        (114.24, 117.14, "Atendimento de saúde"),
    ],
)
group(
    "cot",
    "Ouvido",
    [
        (0, 2.73, "Cotonete com cera em primeiro plano"),
        (2.73, 6.57, "Personagem aproxima o cotonete"),
        (6.63, 11.77, "Canal do ouvido com cera"),
        (11.8, 17.4, "A haste e a cera no ouvido"),
        (17.42, 22.6, "Cera comprimida no canal"),
        (22.62, 28.04, "Tímpano e ondas sonoras"),
        (28.08, 31.53, "Mastigação de uma maçã"),
        (31.58, 39.95, "Movimento da cera para fora"),
        (39.99, 43.17, "Limpeza da parte externa"),
        (43.21, 45.56, "Volta ao rosto no banheiro"),
    ],
)
group(
    "gord",
    "Metabolismo e exercício",
    [
        (0, 3.8, "Demonstração no estúdio de anatomia"),
        (5.52, 8.42, "Personagem correndo"),
        (12.19, 16.05, "Corrida em movimento"),
        (18.41, 25.54, "Tecido adiposo em corte"),
        (25.58, 33.42, "Gordura dentro da célula"),
        (33.46, 36.99, "Corrida e gasto de energia"),
        (38.77, 41.99, "Partícula de gordura"),
        (42.03, 47.48, "Fluxo no vaso sanguíneo"),
        (47.53, 56.22, "Moléculas e metabolismo celular"),
        (56.23, 65.06, "Transformação no interior da célula"),
        (67.57, 71.3, "Respiração e ar expirado"),
        (71.36, 78.95, "Atividade física ao ar livre"),
        (101.58, 109.7, "Comida no prato"),
        (112.2, 115.35, "Gráfico de ganho e gasto"),
        (115.4, 117.58, "Detalhe de adipócitos"),
    ],
)
group(
    "mos",
    "Mosquito e olfato",
    [
        (0, 5.14, "Mosquito voa em direção ao casal"),
        (5.21, 10.39, "Casal no sofá"),
        (10.43, 18.58, "Contato do mosquito com a pele"),
        (18.63, 24.49, "Mosquito se afasta do casal"),
        (24.53, 27.74, "Experimento com mosquitos"),
        (27.78, 36.29, "Amostras de tecido no laboratório"),
        (36.34, 44.92, "Aparelho de escolha de odores"),
        (75.27, 83.1, "Óleos na superfície da pele"),
        (83.11, 90.06, "Culturas de microrganismos"),
        (90.11, 101.06, "Casal e mosquito em ação"),
        (101.12, 105.1, "Mosquito inicia picada"),
        (105.15, 113.7, "Pele reage à picada"),
    ],
)
group(
    "wide",
    "Mosquito em 16:9",
    [
        (0, 10.38, "Mosquito e casal no sofá"),
        (10.44, 18.56, "Mosquito na pele"),
        (18.64, 30.5, "Experimento no escuro"),
        (78.11, 84.8, "Casal com mosquito"),
        (87.5, 95.7, "Amostras de roupas"),
        (135, 146, "Óleos e bactérias da pele"),
        (151, 163, "Calor e atração do mosquito"),
        (210, 220, "Proteção contra picadas"),
        (280, 290, "Corte da reação na pele"),
    ],
)
group(
    "deng",
    "Insetos e circulação",
    [
        (0, 4.7, "Manchas vermelhas na pele"),
        (5.01, 9.04, "Pessoa com sintomas"),
        (14.1, 16.1, "Atendimento na UPA"),
        (21.42, 24.14, "Vírus em detalhe"),
        (25.6, 27.5, "Ovos na borda do balde"),
        (30.7, 32.52, "Larva na água"),
        (33.1, 34.97, "Voo do mosquito"),
        (46.9, 48.42, "Picada do mosquito"),
        (52, 54.26, "Saliva e sangue na picada"),
        (81.8, 84.1, "Olhos e expressão"),
        (109.86, 112.45, "Ovos no recipiente"),
    ],
)
group(
    "covid",
    "Vias respiratórias",
    [
        (0, 5.47, "Três testes na mesma família"),
        (12.53, 14.5, "Pessoas na sala"),
        (14.56, 18.64, "Partículas no ar e rosto em perfil"),
        (18.71, 20.41, "Interior do nariz"),
        (20.47, 23.05, "Anticorpos nas vias aéreas"),
        (23.1, 25.64, "Anticorpos no epitélio nasal"),
        (25.7, 28.62, "Vírus entra na célula"),
        (28.68, 34.65, "Comparação de partículas"),
        (41.43, 43.5, "Hospital visto de fora"),
        (48.03, 57.35, "Calendário de vacinação contra covid"),
    ],
)
group(
    "bronq",
    "Respiração",
    [
        (0, 2.62, "Criança após a tosse"),
        (2.66, 6.88, "Pedido de ajuda"),
        (6.91, 8.59, "Criança em cena"),
        (8.66, 11.94, "Pronto-socorro"),
        (11.99, 20.28, "Grão de milho dentro dos brônquios"),
    ],
)
group(
    "sol",
    "Pele e sol",
    [
        (0, 4.77, "Marcas de sol nos braços"),
        (4.8, 8.47, "Pele e vasos sanguíneos"),
        (8.52, 9.46, "Marca na pele bronzeada"),
        (9.5, 14.86, "Pigmentação da pele"),
        (14.93, 17.9, "Braços lado a lado"),
        (17.95, 23.95, "Cabine de bronzeamento"),
        (24.02, 27.36, "Proteção na praia"),
    ],
)
group(
    "fio",
    "Cabelo",
    [
        (0, 3.3, "Pente retira piolho do cabelo"),
        (3.32, 6.98, "Macro da lêndea no fio"),
        (7.04, 9.65, "Ovo visto por dentro"),
        (9.7, 12.24, "Eclosão da ninfa"),
        (12.29, 16.08, "Calendário e pente fino"),
        (16.15, 18.99, "Alerta de inseticida"),
    ],
)
group(
    "gato",
    "Pele e animais",
    [
        (0, 6.82, "Gato e espinho lado a lado"),
        (6.9, 8.82, "Ferimento em corte"),
        (8.9, 14.42, "Braço com lesões e lavagem"),
        (14.51, 20.48, "Atendimento clínico e veterinário"),
    ],
)
group(
    "sinal",
    "Fome e saciedade",
    [
        (0, 4.88, "Estômago e cérebro conectados"),
        (4.94, 7.12, "Caneta de injeção"),
        (7.18, 11.25, "Molécula e receptores"),
        (11.31, 14.13, "Sinal enviado ao cérebro"),
        (14.2, 18, "Estômago e cérebro em ação"),
        (18.09, 20.62, "Caneta em destaque"),
    ],
)
group(
    "vac",
    "Imunização",
    [
        (0, 4.04, "Tempo e vacina da mpox"),
        (4.1, 6.76, "Chegada à unidade de saúde"),
        (6.83, 9.4, "Resposta de defesa"),
        (9.48, 18.34, "Conversa durante consulta"),
        (18.41, 27.22, "Agenda de vacinação"),
    ],
)
group(
    "pelve",
    "Obstetrícia",
    [
        (0, 5.2, "Bebê e pelve materna"),
        (5.22, 12.4, "Entrada da pelve em 3D"),
        (12.45, 20.33, "Movimento da cabeça fetal"),
        (20.38, 27.75, "Rotação e encaixe"),
        (28, 37.9, "Passagem pela pelve"),
        (38.12, 44.55, "Visão lateral do nascimento"),
    ],
)
group(
    "estomago",
    "Digestão",
    [
        (0, 4.7, "Demonstração no laboratório"),
        (5, 9.58, "Modelo de estômago"),
        (10.02, 15.62, "Alimento e ácido no estômago"),
        (16.16, 21.58, "Digestão de proteínas"),
        (23.62, 27, "Parede interna do estômago"),
        (31.6, 38.3, "Camada de muco"),
        (39.6, 44.12, "Atividade da pepsina"),
        (44.8, 50.6, "Movimento dos músculos e piloro"),
        (51, 54.67, "Estômago na mão da apresentadora"),
    ],
)
group(
    "teste",
    "Teste de gravidez",
    [
        (0, 5.55, "Copo, papel e apresentadora"),
        (6, 13.3, "Tira de teste no laboratório"),
        (14, 21, "Ampliação da fita de teste"),
        (22, 31, "Partículas passam pela tira"),
        (31.3, 38.66, "Moléculas e anticorpos"),
        (39.4, 45.35, "Linhas de resultado"),
        (47, 53.9, "Leitura da tira"),
        (54.18, 58.38, "Exemplo de teste inválido"),
        (59, 63.48, "Apresentadora com o teste"),
    ],
)

PACK_TIME = dict(
    mpox=120,
    cot=47.8,
    gord=120,
    mos=120,
    wide=306.30,
    deng=120,
    covid=62.7667,
    bronq=20.3333,
    sol=27.4,
    gato=20.5333,
    fio=19.0333,
    sinal=20.6666,
    vac=27.2666,
    pelve=45.5,
    estomago=54.76,
    teste=63.6,
)


def timing(s):
    row = LIB.get(s.get("scene"))
    if not row:
        return None
    if s.get("native") and s["native"]["scene"] == s.get("scene"):
        return [row["pack"], s["native"]["start"], s["native"]["end"]]
    return [row["pack"], s.get("in", row["start"]), s.get("out", row["end"])]


def profile():
    return list(LIB.values())


NEW = json.loads((BASE / "motor/novos.json").read_text())
group(
    "banho",
    "Banheiro e objetos pessoais",
    [
        (0, 3.999, "Banheiro com duas toalhas, aproximação até a toalha amarela"),
        (4, 7.999, "Macro da trama de algodão laranja, sem partículas"),
        (8, 11.999, "Duas toalhas dobradas separadamente na bancada"),
        (12, 15.999, "Abrir a câmera para revelar duas toalhas em suportes separados"),
    ],
)
PACK_TIME["banho"] = 16
for pack, rec in NEW.items():
    group(pack, rec["theme"], rec["shots"])
    PACK_TIME[pack] = rec.get("duration", 120)
from . import clips

clips.load(LIB, PACK_TIME)
group(
    "urina",
    "Rins e bexiga",
    [
        (0, 3.999, "Visão de frente dos rins, dos dois ureteres e da bexiga"),
        (4, 7.999, "A câmera segue a passagem de urina do rim pelo ureter até a bexiga"),
        (8, 11.999, "Bexiga em corte, a urina se acumula e a parede se estende"),
        (12, 15.999, "Bexiga ainda enchendo e sinais que sobem pelos nervos, em esquema"),
        (16, 19.999, "Em corte, a bexiga se contrai e a urina sai pela uretra"),
        (20, 23.999, "Câmera contorna o músculo da bexiga se expandindo, vista externa"),
    ],
)
PACK_TIME["urina"] = 24
