import React, { useState, useMemo, useRef, useEffect } from 'react'
import {
  CalendarDays,
  Check,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileText,
  Clock,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  CircleAlert,
  Clock3,
  PlayCircle,
  Link as LinkIcon,
  Activity,
  Search,
  ChevronDown,
  Plus,
  BarChart3,
  AreaChart,
  TrendingUp,
  Lightbulb,
  ArrowUpRight,
  Save,
  CopyPlus,
  RefreshCw,
  Users,
  CalendarCheck2,
  Download,
  Upload,
  CalendarRange,
  SlidersHorizontal,
  SquarePlay,
  Target,
  ClipboardCheck,
  CheckCircle2,
  ChartLine,
  FileSpreadsheet,
} from 'lucide-react'
import {
  useStudio,
  Btn,
  Field,
  Header,
  Seg,
  Feedback,
  Loading,
  api,
  useData,
  Art,
  Empty,
  NavTabs,
  Net,
  Badge,
  Dialog,
  Ext,
  Search as SearchField,
  key,
  networking,
  accounts,
  nets,
  handles,
  fmt,
  clock,
  fullDate,
  day,
  ymd,
  localTime,
  shortTitle,
  video,
  urlVideo,
  asset,
  jobData,
  elapsed,
  sec,
  num,
  compact,
  go,
  linkCsv,
  csvCell,
} from './common'
import { grouped } from './home'
import { changes, selectReadings, nextReading, inside } from './readings.mjs'
function Platforms({ value, setValue }) {
  return (
    <div className="platforms">
      {['all', ...networking].map((k) => (
        <button
          key={k}
          className={value === k ? 'active' : ''}
          aria-pressed={value === k}
          onClick={() => setValue(k)}
        >
          {k === 'all' ? 'Todas as redes' : <Net name={k} label />}
        </button>
      ))}
    </div>
  )
}
function UpdateLinks({ filter = 'all' }: any) {
  const { task, active, account } = useStudio()
  const [info] = useData('settings')
  if (account === 'rafaela') return null
  return (
    <>
      {filter !== 'instagram' && filter !== 'tiktok' && (
        <Btn icon={RefreshCw} onClick={() => task('youtube')} busy={active.some((j) => j.kind === 'youtube')}>
          Atualizar YouTube
        </Btn>
      )}
      {filter !== 'youtube' &&
        (info?.services?.buffer ? (
          <Btn icon={RefreshCw} onClick={() => task('buffer')} busy={active.some((j) => j.kind === 'buffer')}>
            Conferir Buffer
          </Btn>
        ) : (
          <a className="btn" href="#ajustes">
            <LinkIcon size={16} />
            Conectar Buffer
          </a>
        ))}
    </>
  )
}
function outlook(p) {
  if (p.status === 'published') return 'historico'
  if (['planned', 'scheduled'].includes(p.status) && p.due && new Date(p.due).getTime() > Date.now())
    return 'horarios'
  if (p.status === 'planned' && !p.due) return 'planos'
  return 'conferir'
}
export function Agenda() {
  const { posts, index, path, items, base } = useStudio()
  const [net, choose] = useState('all'),
    [anchor, move] = useState(0),
    [q, find] = useState(''),
    [date, select] = useState('')
  const tab = path[1] || 'horarios'
  const selected = posts.filter(
    (p) => (net === 'all' || p.network === net) && key(index[p.edition]?.title).includes(key(q)),
  )
  const opts = [
    ['horarios', 'Próximas'],
    ['planos', 'Sem horário'],
    ['conferir', 'Conferir'],
    ['historico', 'Publicadas'],
  ]
  const rows = grouped(
    selected.filter((p) => outlook(p) === tab).map((p) => (p.published ? { ...p, due: '' } : p)),
  )
  if (tab === 'historico') rows.sort((a, b) => (b.published || '').localeCompare(a.published || ''))
  const show = date ? rows.filter((p) => p.time && ymd(p.time) === date) : rows
  const days = Array.from(
    { length: 7 },
    (_, i) => new Date(+new Date(ymd() + 'T12:00:00-03:00') + (anchor + i) * 864e5),
  )
  const future = items.filter((e) => e.stage === 'ready' || e.stage === 'final')
  return (
    <>
      <Header title="Agenda" note="Horários de Fortaleza · verifique cada destino antes de repetir um envio.">
        <UpdateLinks filter={net} />
      </Header>
      <div className="row between sectionbar">
        <Platforms
          value={net}
          setValue={(v) => {
            choose(v)
            select('')
          }}
        />
        <SearchField value={q} setValue={find} icon={Search} hint="Buscar na agenda" />
      </div>
      <NavTabs
        tabs={opts.map(([k, t]) => [k, t, null, selected.filter((p) => outlook(p) === k).length])}
        value={tab}
        on={(k) => {
          go('agenda/' + k)
          select('')
        }}
      />
      {['horarios', 'historico'].includes(tab) && (
        <section className="panel calendar">
          <div className="row between">
            <h3>{day(days[0]) + ' – ' + day(days[6])}</h3>
            <div className="row tight">
              <Btn
                small
                icon={ChevronLeft}
                title="Semana anterior"
                onClick={() => {
                  move((n) => n - 7)
                  select('')
                }}
              />
              <Btn
                small
                onClick={() => {
                  move(0)
                  select('')
                }}
              >
                Hoje
              </Btn>
              <Btn
                small
                icon={ChevronRight}
                title="Próxima semana"
                onClick={() => {
                  move((n) => n + 7)
                  select('')
                }}
              />
            </div>
          </div>
          <div className="week">
            {days.map((d, i) => {
              const key = ymd(d),
                cards = rows.filter((p) => p.time && ymd(p.time) === key)
              return (
                <button
                  key={i}
                  className={(key === ymd() ? 'today ' : '') + (date === key ? 'active' : '')}
                  onClick={() => select(key === date ? '' : key)}
                >
                  <span>
                    {fmt(d, { weekday: 'short' }).replace('.', '')} <b>{fmt(d, { day: '2-digit' })}</b>
                  </span>
                  {cards.length ? (
                    cards.slice(0, 3).map((p) => (
                      <div className={'miniCal ' + p.status} key={p.id}>
                        <strong>{clock(p.time)}</strong>
                        <div className="row tight">
                          {p.nets.map((n) => (
                            <Net key={n} name={n} size={13} />
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <em>—</em>
                  )}
                  {cards.length > 3 && <small>+ {cards.length - 3}</small>}
                </button>
              )
            })}
          </div>
          {date && (
            <button className="textlink" onClick={() => select('')}>
              Limpar filtro de data
            </button>
          )}
        </section>
      )}
      <div className="pubLayoutAgenda">
        <section className="stack">
          {tab === 'conferir' && (
            <Feedback kind="warn">
              Um recibo com horário passado pode ter virado postagem, falha ou rascunho. Confira na rede e
              registre o link público antes de decidir.
            </Feedback>
          )}
          {show.length ? (
            show.map((p) => {
              const e = index[p.edition]
              return (
                <a
                  key={p.id}
                  className="panel calrow"
                  href={urlVideo(e.id, tab === 'historico' ? 'resultado' : 'publicar')}
                >
                  <Art v={e.asset} />
                  <div className="stacksm">
                    <strong>{shortTitle(e.title)}</strong>
                    <div className="row">
                      {p.nets.map((n) => (
                        <Net key={n} name={n} size={15} label />
                      ))}
                      <small>{p.origin}</small>
                    </div>
                  </div>
                  <div className="sideinfo">
                    <b>
                      {p.time
                        ? fullDate(p.time)
                        : p.status === 'published'
                          ? 'Hora desconhecida'
                          : 'Sem horário'}
                    </b>
                    <Badge value={p.status} />
                  </div>
                  <ChevronRight size={17} />
                </a>
              )
            })
          ) : (
            <div className="panel">
              <Empty
                title={
                  tab === 'conferir' ? 'Sem pendências nessa seleção' : 'Nenhuma publicação nesta seleção'
                }
                icon={CalendarDays}
              >
                Abra um arquivo final aprovado para escolher o horário e os destinos.
              </Empty>
            </div>
          )}
        </section>
        <aside className="stack">
          <div className="panel stacksm">
            <h3>Antes de publicar</h3>
            <p className="muted">
              <b>Plano local</b> aguarda sua autorização de envio.
            </p>
            <p className="muted">
              <b>Agendado</b> tem um registro externo com horário futuro. O botão de conferência busca
              mudanças na rede.
            </p>
            <p className="muted">
              <b>Publicado</b> tem link registrado ou confirmação da rede.
            </p>
          </div>
          {future.length > 0 && (
            <div className="panel stacksm">
              <h3>Próximos mestres</h3>
              {future.slice(0, 6).map((e) => (
                <a
                  key={e.id}
                  href={urlVideo(e.id, e.stage === 'ready' ? 'publicar' : 'revisao')}
                  className="miniEntry flat"
                >
                  <Art v={e.asset} />
                  <span>
                    <b>{shortTitle(e.title)}</b>
                    <small>{e.next}</small>
                  </span>
                  <ArrowRight size={15} />
                </a>
              ))}
            </div>
          )}
        </aside>
      </div>
    </>
  )
}

const labels = {
  views: 'Visualizações',
  viewers: 'Espectadores',
  reach: 'Alcance',
  shares: 'Envios',
  saves: 'Salvamentos',
  followers: 'Novos seguidores',
  likes: 'Curtidas',
  comments: 'Comentários',
  interactions: 'Interações',
  engaged: 'Contas engajadas',
  profileActivity: 'Atividade no perfil',
  nonFollowers: 'Visualizações de não seguidores',
  nonFollowerInteractions: 'Interações de não seguidores',
  impressions: 'Impressões',
  watchSec: 'Tempo médio (s)',
  retention3: 'Retenção aos 3 s',
  retention5: 'Retenção aos 5 s',
  retention9: 'Retenção aos 9 s',
  retention15: 'Retenção aos 15 s',
  completion: 'Conclusão',
  skip: 'Pulos',
  ctr: 'Cliques (CTR)',
  avgPercent: 'Percentual visto',
  sharesPerK: 'Envios por mil contas alcançadas',
  savesPerK: 'Salvos por mil contas alcançadas',
  followsPerK: 'Seguidores por mil contas alcançadas',
  sharesPerKViewers: 'Envios por mil espectadores',
  savesPerKViewers: 'Salvos por mil espectadores',
  followsPerKViewers: 'Seguidores por mil espectadores',
  sharesPerKViews: 'Envios por mil visualizações',
  savesPerKViews: 'Salvos por mil visualizações',
  followsPerKViews: 'Seguidores por mil visualizações',
}
const pct = [
  'retention3',
  'retention5',
  'retention9',
  'retention15',
  'ctr',
  'avgPercent',
  'completion',
  'skip',
  'nonFollowers',
  'nonFollowerInteractions',
]
const basic = Object.keys(labels).filter((k) => !k.includes('PerK'))
const keys = Object.keys(labels)
const display = (k, v) =>
  v == null ? '—' : num(v, 2) + (pct.includes(k) ? '%' : k === 'watchSec' ? ' s' : '')
const age = (n) =>
  n == null
    ? 'Idade desconhecida'
    : n < 1
      ? num(n * 60, 0) + ' min no ar'
      : n < 72
        ? num(n, 1) + ' h no ar'
        : num(n / 24, 1) + ' dias no ar'
const toCsv = (rows: any[]) =>
  [
    ['publicacao', 'coleta', 'horas', ...basic].join(';'),
    ...rows.map((r) =>
      [r.url || r.post, r.observed, r.hours, ...basic.map((k) => r.data?.[k])].map(csvCell).join(';'),
    ),
  ].join('\n')
function ReadingChange({ m, rows, choose }) {
  const delta = changes(m, rows)
  const retained = rows.find(
    (x) => x.values.curve || [3, 5, 9, 15].some((k) => x.values['retention' + k] != null),
  )
  const otherCurve = retained && retained.id !== m.id && !m.values.curve
  if (!delta && !otherCurve) return null
  const t = delta?.elapsed || 0
  const span =
    t >= 86400
      ? num(t / 86400) + ' dias'
      : t >= 3600
        ? num(t / 3600) + ' h'
        : t >= 60
          ? num(t / 60, 0) + ' min'
          : num(t, 0) + ' s'
  return (
    <div className="readingChange stacksm">
      {delta && (
        <>
          <div className="row between">
            <b>Variação em {span}</b>
            <button className="textlink" onClick={() => choose(delta.prev.id)}>
              Ver leitura de {fullDate(delta.prev.observed)} <ChevronRight size={14} />
            </button>
          </div>
          <div className="changeCells">
            {delta.delta.slice(0, 4).map(([k, v]) => (
              <div key={k}>
                <b>
                  {Number(v) > 0 ? '+' : ''}
                  {num(v, 0)}
                </b>
                <small>{labels[k]}</small>
              </div>
            ))}
          </div>
          <small>
            Diferença entre os totais informados por {m.origin}. A rede pode atualizar contagens com atraso.
          </small>
        </>
      )}
      {otherCurve && (
        <button className="textlink" onClick={() => choose(retained.id)}>
          Ver retenção registrada em {fullDate(retained.observed)} <ArrowRight size={14} />
        </button>
      )}
    </div>
  )
}
function NextMeasures({ published, readings, index }) {
  const steps = published
    .map((p) => nextReading(p, readings))
    .filter(Boolean)
    .sort((a, b) => +b.due - +a.due || a.at - b.at)
  if (!steps.length) return null
  const n = steps.filter((x) => x.due).length
  return (
    <details className="windowSteps">
      <summary>
        <Clock size={17} />
        <b>{n ? 'Hora de medir · ' + n : 'Próximas medições'}</b>
        <span>
          {shortTitle(index[steps[0].post.edition].title)} · {steps[0].hour} h
        </span>
        <ChevronDown size={17} />
      </summary>
      <div className="stacksm">
        <small>
          Registre os números perto de 1 h, 24 h, 72 h e 7 dias no ar. Cada leitura guarda a fonte e o tempo
          real da publicação. Horário de Fortaleza.
        </small>
        {steps.map(({ post: p, at, hour, due, close }) => (
          <a className="miniEntry flat" key={p.id} href={urlVideo(p.edition, 'resultado') + '/' + p.id}>
            <Net name={p.network} />
            <span>
              <b>{shortTitle(index[p.edition].title)}</b>
              <small>
                {hour} h · {fullDate(at)}
              </small>
            </span>
            <small>{due ? 'Medir até ' + fullDate(close) : 'A seguir'}</small>
            <ChevronRight size={16} />
          </a>
        ))}
      </div>
    </details>
  )
}
function Graph({ points, secMax, seek }) {
  const [hit, select] = useState(points[0])
  const near = useRef<SVGSVGElement>(null)
  const lookup = (x) => {
    const box = near.current!.getBoundingClientRect()
    const t = (secMax * (((x - box.left) / box.width) * 600 - 40)) / 538
    return points.reduce((a, v) => (Math.abs(v[0] - t) < Math.abs(a[0] - t) ? v : a))
  }
  const top = Math.max(100, ...points.map((p) => Math.ceil(p[1] / 10) * 10))
  const xx = (t) => 40 + (t / secMax) * 538,
    yy = (v) => 181 - (v / top) * 152
  const coords = points.map(([x, y]) => xx(x) + ',' + yy(y))
  return (
    <div className="graph">
      <div className="row between">
        <h3>Retenção por segundo</h3>
        <Btn small icon={PlayCircle} onClick={() => seek(hit[0])}>
          {sec(hit[0])} · {num(hit[1])}%
        </Btn>
      </div>
      <svg
        viewBox="0 0 600 216"
        role="img"
        aria-label="Retenção do público ao longo do vídeo"
        ref={near}
        onPointerMove={(e) => select(lookup(e.clientX))}
        onClick={(e) => seek(lookup(e.clientX)[0])}
      >
        {[0, top / 2, top].map((n) => (
          <g key={n}>
            <line x1="40" x2="578" y1={yy(n)} y2={yy(n)} stroke="#dedfe7" />
            <text x="32" y={yy(n) + 4} textAnchor="end">
              {n}%
            </text>
          </g>
        ))}
        <polygon
          points={[xx(points[0][0]) + ',181', ...coords, xx(points.at(-1)[0]) + ',181'].join(' ')}
          fill="#0a867e12"
        />
        <polyline
          points={coords.join(' ')}
          fill="none"
          stroke="#0c8071"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1={xx(hit[0])}
          x2={xx(hit[0])}
          y1={yy(hit[1])}
          y2="181"
          stroke="#0c8071"
          strokeDasharray="4 4"
        />
        <circle cx={xx(hit[0])} cy={yy(hit[1])} r="6" fill="#ffba0a" stroke="#171725" strokeWidth="2" />
        {[0, 0.25, 0.5, 0.75, 1].map((x) => (
          <text key={x} x={xx(secMax * x)} y="204" textAnchor="middle">
            {elapsed(secMax * x)}
          </text>
        ))}
      </svg>
      <small>Toque na curva para rever o ponto medido.</small>
    </div>
  )
}
function Highlight({ items, index }) {
  const choices = items.filter(
    (r) => r.network === 'instagram' && r.values.sharesPerKViewers != null && r.values.viewers > 0,
  )
  const best = choices.slice().sort((a, b) => b.values.sharesPerKViewers - a.values.sharesPerKViewers)[0]
  if (!best || !best.values.shares) return null
  const others = choices
    .filter((r) => r.post !== best.post && r.account === best.account && r.format === best.format)
    .sort((a, b) => a.values.sharesPerKViewers - b.values.sharesPerKViewers)
  if (others.length < 2) return null
  const med =
    (others[Math.floor(others.length / 2)].values.sharesPerKViewers +
      others[Math.floor((others.length - 1) / 2)].values.sharesPerKViewers) /
    2
  return (
    <a className="metricFeature" href={urlVideo(best.edition, 'resultado') + '/' + best.post + '/' + best.id}>
      <Art v={index[best.edition].asset} />
      <div className="stacksm">
        <div className="row">
          <Net name="instagram" label />
          <span>Mais envios por mil espectadores</span>
        </div>
        <h2>{shortTitle(best.title)}</h2>
        <p>
          <b>{num(best.values.sharesPerKViewers)}</b> envios por mil espectadores. A mediana dos outros{' '}
          {others.length} vídeos com esses dados foi {num(med)}.
        </p>
        <small>
          Leituras com durações e idades diferentes. Use a comparação para escolher o que investigar.
        </small>
      </div>
      <div className="summaryData">
        {[
          ['shares', 'Envios'],
          ['followers', 'Seguidores ganhos'],
        ]
          .filter(([k]) => best.values[k] != null)
          .map(([k, label]) => (
            <div key={k}>
              <strong>{num(best.values[k])}</strong>
              <small>{label}</small>
            </div>
          ))}
      </div>
      <ArrowRight size={20} />
    </a>
  )
}
export function Report() {
  const { revision, posts, index, account, base } = useStudio()
  const [data, , err] = useData('metrics', revision)
  const [net, choose] = useState('all'),
    [metric, sort] = useState('views'),
    [q, find] = useState(''),
    [mode, show] = useState(''),
    [range, window] = useState('latest')
  if (!data) return <Loading error={err} />
  const published = posts.filter((p) => p.status === 'published' && (net === 'all' || net === p.network))
  const all = data.rows.filter(
    (m) =>
      published.find((p) => p.id === m.post) &&
      key(m.title).includes(key(q)) &&
      (range === 'latest' || inside(m, Number(range))),
  )
  const fresh = selectReadings(all, range, metric)
  const missing = published.filter(
    (p) => !fresh.find((m) => m.post === p.id) && key(index[p.edition]?.title).includes(key(q)),
  )
  const rows = fresh.sort((a, b) => (b.values[metric] ?? -1) - (a.values[metric] ?? -1))
  const tests = data.tests.filter(
    (t) => index[t.edition] && [index[t.edition].account, 'all'].includes(account),
  )
  const cols = [
    metric,
    ...['views', 'shares', 'followers', 'retention3', 'likes', 'comments', 'completion', 'watchSec'].filter(
      (x) => x !== metric && rows.some((r) => r.values[x] != null),
    ),
  ].slice(0, 5)
  return (
    <>
      <Header
        title="Resultados"
        note="Aprenda com o que já foi ao ar. Compare vídeos da mesma rede e com tempo de exposição semelhante."
      >
        <UpdateLinks filter={net} />
      </Header>
      <div className="row between sectionbar">
        <Platforms value={net} setValue={choose} />
        <div className="row tight">
          <Btn small icon={Upload} onClick={() => show('csv')} disabled={!published.length}>
            Importar CSV
          </Btn>
          <Btn
            small
            icon={Download}
            disabled={!all.length}
            onClick={() => linkCsv(toCsv(all), 'leituras-manual.csv')}
          >
            Exportar
          </Btn>
          <Btn small tone="ink" icon={Plus} disabled={!published.length} onClick={() => show('manual')}>
            Nova medição
          </Btn>
        </div>
      </div>
      <Highlight items={rows} index={index} />
      {range === 'latest' && !q && <NextMeasures published={published} readings={all} index={index} />}
      <section className="panel stack metricsbox">
        <div className="row between">
          <h2>Desempenho por publicação</h2>
          <small>
            {rows.length} de {rows.length + missing.length} com leitura no período
          </small>
        </div>
        <div className="row between">
          <div className="row compactfilter">
            <select value={metric} aria-label="Ordenar por métrica" onChange={(e) => sort(e.target.value)}>
              {keys.map((k) => (
                <option key={k} value={k}>
                  {labels[k]}
                </option>
              ))}
            </select>
            <select aria-label="Janela de medição" value={range} onChange={(e) => window(e.target.value)}>
              <option value="latest">Última medição</option>
              <option value="1">Primeira hora</option>
              <option value="24">24 horas</option>
              <option value="72">72 horas</option>
              <option value="168">7 dias</option>
            </select>
          </div>
          <SearchField value={q} setValue={find} hint="Buscar vídeos" icon={Search} />
        </div>
        {rows.length > 0 && (
          <div className="tablewrap">
            <table className="metricstable">
              <thead>
                <tr>
                  <th>Vídeo e janela</th>
                  {cols.map((k) => (
                    <th key={k}>{labels[k]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr
                    key={m.post}
                    onClick={() => go(video(m.edition, 'resultado') + '/' + m.post + '/' + m.id)}
                  >
                    <td>
                      <a
                        className="row nowrap"
                        href={urlVideo(m.edition, 'resultado') + '/' + m.post + '/' + m.id}
                      >
                        <Art v={index[m.edition]?.asset} />
                        <div>
                          <strong>{shortTitle(m.title)}</strong>
                          <small>
                            <Net name={m.network} size={14} /> {age(m.hours)} · {fullDate(m.observed)}
                          </small>
                        </div>
                      </a>
                    </td>
                    {cols.map((k) => (
                      <td key={k} data-label={labels[k]} className={m.values[k] == null ? 'absent' : ''}>
                        {display(k, m.values[k])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!rows.length && (
          <Empty title="Sem leituras nesta seleção" icon={ChartLine}>
            Conecte a rede ou registre as métricas diretamente dos Insights. Campos ausentes ficam em branco.
          </Empty>
        )}
        <small>
          {range === 'latest'
            ? 'Mostramos a leitura mais recente que informa a métrica escolhida.'
            : 'A leitura mais perto da hora escolhida tem prioridade entre as que informam essa métrica.'}{' '}
          Todos os valores da linha são da mesma coleta. O traço indica informação indisponível. Espectadores,
          contas alcançadas e visualizações são medidas distintas.
        </small>
      </section>
      <div className="halves sectionbar">
        <div className="panel stack">
          <h3>Faltam medições</h3>
          {missing.map((p) => (
            <a className="miniEntry flat" key={p.id} href={urlVideo(p.edition, 'resultado') + '/' + p.id}>
              <Art v={index[p.edition].asset} />
              <span>
                <b>{shortTitle(index[p.edition].title)}</b>
                <small>
                  <Net name={p.network} label size={14} />
                </small>
              </span>
              <ChevronRight size={16} />
            </a>
          ))}
          {!missing.length && (
            <small>Todas as publicações desta seleção com registro têm dados ou estão fora da busca.</small>
          )}
        </div>
        <div className="panel stack">
          <h3>Hipóteses e aprendizados</h3>
          {tests.slice(0, 8).map((t) => (
            <a href={urlVideo(t.edition, 'resultado')} className="lesson" key={t.id}>
              <b>{shortTitle(index[t.edition].title)}</b>
              <p>{t.body}</p>
              {t.result ? <p className="goodtext">{t.result}</p> : <small>A confirmar com as métricas</small>}
            </a>
          ))}
          {!tests.length && <small>Abra uma produção e anote o que vale testar na próxima abertura.</small>}
        </div>
      </div>
      {mode === 'csv' && <ImportCSV posts={published} close={() => show('')} />}
      {mode === 'manual' && <Reading posts={published} close={() => show('')} />}
    </>
  )
}

function UseReading({ m, tests }) {
  const { open } = useStudio()
  const priority = [
    'sharesPerKViewers',
    'followsPerKViewers',
    'sharesPerK',
    'followsPerK',
    'retention5',
    'retention9',
    'retention3',
    'retention15',
    'completion',
    'sharesPerKViews',
    'followsPerKViews',
    'avgPercent',
    'watchSec',
  ]
  const choices = [...new Set([...priority, ...keys])].filter((k) => m.values[k] != null)
  const [k, pick] = useState(choices[0])
  if (!choices.length || m.hours == null) return null
  const lesson =
    k === 'sharesPerKViewers' &&
    tests.find((t) => t.post === m.post && t.result && /envios por mil espectadores/i.test(t.body))
  const goal =
    lesson?.body?.slice(0, 600) ||
    'Mudar só o primeiro gesto. Comparar ' + labels[k].toLowerCase() + ' na mesma rede e janela.'
  const summary =
    m.title +
    ' · ' +
    nets[m.network] +
    ' · ' +
    age(m.hours) +
    ' · ' +
    labels[k] +
    ' · ' +
    display(k, m.values[k])
  return (
    <div className="panel stack">
      <h3>Levar para o próximo vídeo</h3>
      <Field label="Indicador de referência">
        <select value={k} onChange={(x) => pick(x.target.value)}>
          {choices.map((field) => (
            <option key={field} value={field}>
              {labels[field]}
            </option>
          ))}
        </select>
      </Field>
      <div className="row between">
        <strong>{display(k, m.values[k])}</strong>
        <small>
          {nets[m.network]} · {age(m.hours)}
        </small>
      </div>
      <Btn
        icon={Target}
        tone="ink"
        onClick={() =>
          open('topic', {
            seed: {
              baseline: m.id,
              metric: k,
              summary,
              goal,
              account: m.account,
              format: m.format,
              seconds: m.seconds,
              target: Math.max(5, Math.min(1200, Math.round(m.seconds))),
            },
          })
        }
      >
        Testar em outra pauta
      </Btn>
      <small>Esta medição fica fixa. O Estúdio compara o novo vídeo quando houver dados equivalentes.</small>
    </div>
  )
}
function Experiment({ test }) {
  const { reference: b, candidate: x, metric: k } = test
  return (
    <div className="panel stack">
      <div className="row between">
        <h3>Teste em outra pauta</h3>
        <Net name={b.network} label />
      </div>
      <strong>{labels[k]}</strong>
      <div className="line2">
        <div className="lesson stacksm">
          <small>Referência · {age(b.hours)}</small>
          <h2>{display(k, b.value)}</h2>
          <a className="textlink" href={urlVideo(b.edition, 'resultado') + '/' + b.post + '/' + b.id}>
            {b.title} <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="lesson stacksm">
          <small>Neste vídeo{x ? ' · ' + age(x.hours) : ''}</small>
          <h2>{display(k, x?.value)}</h2>
          {x ? (
            <a className="textlink" href={urlVideo(x.edition, 'resultado') + '/' + x.post + '/' + x.id}>
              Ver medição <ArrowRight size={14} />
            </a>
          ) : (
            test.due && <small>Janela centrada em {fullDate(test.due)}</small>
          )}
        </div>
      </div>
      {x && (
        <b>
          Diferença de {test.delta > 0 ? '+' : ''}
          {pct.includes(k) ? num(test.delta, 2) + ' p.p.' : display(k, test.delta)}
        </b>
      )}
      <p>{test.reason}</p>
      <small>
        Mesmo perfil, formato e rede. Até 25% de diferença na duração e {num(test.margin, 2)} h de tolerância
        no tempo no ar.
      </small>
    </div>
  )
}

export function EpisodeResults({ data, view }) {
  const { revision, path, task, active, open, index } = useStudio(),
    e = data.edition
  const [all, , err] = useData('metrics', revision),
    [setup] = useData('settings', revision)
  const published = data.posts.filter((p) => p.status === 'published')
  const [selected, pick] = useState(path[3] || '')
  const [show, mode] = useState(''),
    [old, at] = useState(path[4] || ''),
    [test, write] = useState<any>(null)
  useEffect(() => {
    pick(path[3] || '')
    at(path[4] || '')
  }, [path[3], path[4]])
  const p =
    published.find((p) => p.id === selected) ||
    published.find((x) => x.network === 'instagram') ||
    published[0]
  const rows = all?.rows?.filter((m) => m.post === p?.id) || []
  const m = rows.find((r) => r.id === old) || rows[0]
  const seek = (t: number) => view(m?.version || p?.version || e.current, t)
  const tests = data.hypotheses
  if (!all) return <Loading error={err} />
  const days = p?.published ? (Date.now() - +new Date(p.published)) / 36e5 : null
  const next = nextReading(p, rows)
  const peer = m?.peers?.map((id) => all.rows.find((x) => x.id === id)).filter(Boolean) || []
  return (
    <div className="publayout">
      <section className="stack">
        <div className="row between">
          <h2>Resultados desta edição</h2>
          {p && (
            <Btn icon={Plus} tone="ink" onClick={() => mode('manual')}>
              Registrar medição
            </Btn>
          )}
        </div>
        {data.experiment && <Experiment test={data.experiment} />}
        {published.length ? (
          <>
            <div className="platforms">
              {published.map((r) => (
                <button
                  key={r.id}
                  className={p.id === r.id ? 'active' : ''}
                  onClick={() => {
                    pick(r.id)
                    at('')
                  }}
                >
                  <Net name={r.network} label />
                </button>
              ))}
            </div>
            <div className="panel stack">
              <div className="row between">
                <div>
                  <b>
                    {p.published
                      ? fullDate(p.published) + ' · ' + age(days)
                      : 'Sem horário exato da publicação'}
                  </b>
                  <div className="row">
                    <Ext href={p.url}>Abrir vídeo na rede</Ext>
                    {m?.insight && <Ext href={m.insight}>Abrir Insights</Ext>}
                  </div>
                </div>
                <UpdateLinks filter={p.network} />
              </div>
              {p.network === 'youtube' &&
                e.account === 'manual' &&
                (setup?.services?.analytics ? (
                  <Btn
                    icon={AreaChart}
                    onClick={() => task('analytics', { ...jobData(e), post: p.id })}
                    busy={active.some((x) => x.kind === 'analytics')}
                  >
                    Consultar curva do YouTube
                  </Btn>
                ) : (
                  <a className="textlink" href="#ajustes">
                    Habilitar o acesso ao YouTube Analytics para retenção <ArrowRight size={15} />
                  </a>
                ))}
              {next && (
                <small>
                  {next.due
                    ? 'Hora de medir · janela de '
                    : 'Próxima medição em ' + fullDate(next.at) + ' · '}
                  {next.hour} h no ar
                </small>
              )}
              {!p.published && (
                <a className="textlink" href={urlVideo(e.id, 'publicar')}>
                  Informar a data para comparar por idade <ChevronRight size={14} />
                </a>
              )}
            </div>
            {m ? (
              <>
                <div className="panel stack">
                  <Field label="Medições deste vídeo">
                    <select value={m.id} onChange={(x) => at(x.target.value)}>
                      {rows.map((x) => (
                        <option value={x.id} key={x.id}>
                          {fullDate(x.observed)} · {x.origin} · {age(x.hours)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <ReadingChange m={m} rows={rows} choose={at} />
                  <div className="metricsGrid">
                    {keys
                      .filter(
                        (k) =>
                          m.values[k] != null &&
                          (!k.endsWith('PerKViews') || (!m.values.viewers && !m.values.reach)),
                      )
                      .map((k) => (
                        <div key={k}>
                          <small>{labels[k]}</small>
                          <strong>{display(k, m.values[k])}</strong>
                          {m.comparison[k] && (
                            <em>
                              Mediana de {m.comparison[k].n} · {display(k, m.comparison[k].median)}
                            </em>
                          )}
                        </div>
                      ))}
                  </div>
                  {m.values.curve && (
                    <Graph key={m.id} points={m.values.curve} secMax={m.seconds} seek={seek} />
                  )}
                  {m.values.drop ? (
                    <button className="issue" onClick={() => seek(m.values.drop.start)}>
                      <PlayCircle size={20} />
                      {m.note}
                    </button>
                  ) : (
                    <Feedback>{m.note}</Feedback>
                  )}
                  {[3, 5, 9, 15].some((n) => m.values['retention' + n] != null) && (
                    <div className="row">
                      {[3, 5, 9, 15]
                        .filter((q) => m.values['retention' + q] != null)
                        .map((q) => (
                          <Btn small icon={PlayCircle} key={q} onClick={() => seek(q)}>
                            {q} s · {display('retention' + q, m.values['retention' + q])}
                          </Btn>
                        ))}
                    </div>
                  )}
                </div>
                <div className="panel stacksm">
                  <h3>Comparação justa</h3>
                  {peer.length < 2 ? (
                    <p>
                      Há {peer.length} {peer.length === 1 ? 'vídeo comparável' : 'vídeos comparáveis'} nesta
                      janela. A mediana aparece quando houver pelo menos dois outros vídeos com a mesma
                      métrica.
                    </p>
                  ) : (
                    peer.map((x) => (
                      <a
                        key={x.id}
                        href={urlVideo(x.edition, 'resultado') + '/' + x.post + '/' + x.id}
                        className="miniEntry flat"
                      >
                        <Art v={index[x.edition]?.asset} />
                        <span>
                          <b>{x.title}</b>
                          <small>
                            {elapsed(x.seconds)} · {age(x.hours)} · {num(x.values.views)} visualizações
                          </small>
                        </span>
                        <ArrowUpRight size={16} />
                      </a>
                    ))
                  )}
                  <small>
                    Mesmo perfil, rede e orientação. A duração pode variar até 25%. A idade de publicação pode
                    variar 20%, com tolerância de 30 minutos a 24 horas. A comparação indica o que testar e
                    não demonstra causa.
                  </small>
                </div>
              </>
            ) : (
              <div className="panel">
                <Empty
                  icon={Activity}
                  title="Sem indicadores registrados"
                  act={
                    <Btn icon={Plus} onClick={() => mode('manual')}>
                      Registrar dados dos Insights
                    </Btn>
                  }
                >
                  Inclua a retenção aos 3, 5, 9 e 15 segundos, o alcance, os envios e os seguidores ganhos
                  quando estiverem disponíveis.
                </Empty>
              </div>
            )}
          </>
        ) : (
          <div className="panel">
            <Empty
              icon={BarChart3}
              title="Falta uma publicação confirmada"
              act={
                <a href={urlVideo(e.id, 'publicar')} className="btn">
                  Conferir publicações <ArrowRight size={16} />
                </a>
              }
            >
              Já dá para anotar aqui a hipótese que você pretende testar.
            </Empty>
          </div>
        )}
      </section>
      <aside className="stack">
        {m && <UseReading key={m.id} m={m} tests={tests} />}
        {data.related?.length > 0 && (
          <div className="panel stack">
            <h3>Pautas que usam este vídeo</h3>
            {data.related.map((t) => (
              <a key={t.id} className="textlink" href={urlVideo(t.id, 'resultado')}>
                {t.title} <ArrowRight size={15} />
              </a>
            ))}
          </div>
        )}
        <div className="panel stack">
          <div className="row between">
            <h3>O que funcionou?</h3>
            <Btn
              icon={Plus}
              title="Anotar hipótese"
              small
              onClick={() => write({ body: data.doc.hypothesis || '', result: '', post: p?.id })}
            />
          </div>
          {!tests.length && (
            <>
              <p className="muted">
                {data.doc.hypothesis ||
                  'Registre uma mudança específica. Ex. Entregar a primeira resposta antes de mostrar a segunda pergunta.'}
              </p>
              <Btn
                icon={Lightbulb}
                onClick={() => write({ body: data.doc.hypothesis || '', result: '', post: p?.id })}
              >
                Registrar hipótese
              </Btn>
            </>
          )}
          {tests.map((t) => (
            <div className="lesson stacksm" key={t.id}>
              <p>{t.body}</p>
              {t.result ? <p className="goodtext">{t.result}</p> : <small>Falta conferir nos dados</small>}
              <div className="row">
                <button className="textlink" onClick={() => write(t)}>
                  {t.result ? 'Editar conclusão' : 'Anotar resultado'}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
          <small>
            O Estúdio considera as conclusões deste perfil ao pesquisar novas pautas no mesmo formato.
          </small>
        </div>
        {(p?.version || e.current) && (
          <div className="panel stacksm">
            <h3>Compare com o vídeo</h3>
            <div className="row">
              {[0, 3, 5, 9, 15]
                .filter((n) => n < (m?.seconds || data.current?.duration || 0))
                .map((n) => (
                  <Btn key={n} icon={PlayCircle} small onClick={() => seek(n)}>
                    {n ? n + ' s' : 'Abertura'}
                  </Btn>
                ))}
            </div>
            <button className="textlink" onClick={() => open('fork', { e })}>
              Testar outra versão <ArrowRight size={14} />
            </button>
          </div>
        )}
      </aside>
      {show === 'manual' && <Reading posts={[p]} close={() => mode('')} />}
      {test && <Hypothesis e={e} t={test} close={() => write(null)} />}
    </div>
  )
}
function Hypothesis({ e, t, close }) {
  const { act } = useStudio()
  const [body, write] = useState(t.body),
    [result, update] = useState(t.result),
    [error, fail] = useState('')
  return (
    <Dialog
      title="Teste editorial"
      close={close}
      foot={
        <>
          <Btn onClick={close}>Cancelar</Btn>
          <Btn
            tone="main"
            icon={Save}
            disabled={!body.trim()}
            onClick={async () => {
              try {
                await act('test', { ...jobData(e), id: t.id, post: t.post, body, result })
                close()
              } catch (ex) {
                fail(ex.message)
              }
            }}
          >
            Salvar
          </Btn>
        </>
      }
    >
      <Field label="Hipótese, mudança e métrica">
        <textarea
          rows={5}
          value={body}
          onChange={(x) => write(x.target.value)}
          placeholder="Que efeito você espera ver na curva de retenção?"
        />
      </Field>
      <Field
        label="Conclusão depois da medição"
        help="Deixe em branco se ainda não houver dados suficientes."
      >
        <textarea
          rows={5}
          value={result}
          onChange={(x) => update(x.target.value)}
          placeholder="Qual foi a evidência? O que vale repetir, retirar ou testar na próxima produção?"
        />
      </Field>
      {error && <Feedback kind="warn">{error}</Feedback>}
    </Dialog>
  )
}
function Reading({ posts, close }) {
  const { act, index } = useStudio()
  const [post, pick] = useState(posts[0].id),
    [time, setTime] = useState(localTime(new Date())),
    [hours, age] = useState(''),
    [curve, set] = useState(''),
    [d, edit] = useState<any>({}),
    [error, fail] = useState(''),
    [busy, wait] = useState(false)
  const p = posts.find((x) => x.id === post)
  const [paste, setPaste] = useState(''),
    [parsed, announce] = useState('')
  async function fillInsights() {
    try {
      wait(true)
      fail('')
      announce('')
      const r = await api('insights', { text: paste })
      edit({ ...d, ...r.data })
      setPaste('')
      announce(
        'Preenchi ' + Object.keys(r.data).length + ' indicadores. Confira os campos e salve a medição.',
      )
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  async function save() {
    try {
      fail('')
      wait(true)
      const data: any = { ...d }
      if (curve.trim()) {
        data.curve = curve
          .trim()
          .split('\n')
          .map((l) =>
            l
              .trim()
              .replaceAll(',', '.')
              .split(/[\t ;]+/)
              .map((x) => Number(x.replace('%', ''))),
          )
        if (data.curve.some((x) => x.length !== 2 || x.some((v) => !isFinite(v))))
          throw Error('Use um par de segundo e percentual por linha, com um espaço entre os valores.')
      }
      await act('measure', { post, observed: time, data, hours: hours || null })
      close()
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <Dialog
      large
      close={close}
      title="Registrar medição"
      subtitle="Use os valores acumulados exibidos pela plataforma. Deixe em branco o que ela não informa."
      foot={
        <>
          {error && <small className="high grow">{error}</small>}
          <Btn disabled={busy} onClick={close}>
            Cancelar
          </Btn>
          <Btn busy={busy} icon={Save} tone="main" onClick={save}>
            Salvar medição
          </Btn>
        </>
      }
    >
      <Field label="Publicação">
        <select
          value={post}
          onChange={(x) => {
            pick(x.target.value)
            edit({})
            set('')
            fail('')
            setPaste('')
            announce('')
            age('')
          }}
        >
          {posts.map((p) => (
            <option value={p.id} key={p.id}>
              {nets[p.network]} · {shortTitle(index[p.edition].title)}
            </option>
          ))}
        </select>
      </Field>
      {p.network === 'instagram' && (
        <details className="copyInsights">
          <summary>Colar indicadores do Instagram</summary>
          <div className="stacksm">
            <Field
              label="Copie os números dos Insights de um único Reel"
              help="Aceita português e inglês. Cole só os indicadores, entre visualizações e novos seguidores. O texto fica no Mac e é descartado depois da leitura."
            >
              <textarea
                rows={4}
                value={paste}
                onChange={(x) => setPaste(x.target.value)}
                placeholder="Visualizações, espectadores, envios…"
              />
            </Field>
            <div className="row">
              <Btn small disabled={!paste.trim()} busy={busy} onClick={fillInsights}>
                Preencher campos
              </Btn>
              {parsed && <small className="goodtext">{parsed}</small>}
            </div>
          </div>
        </details>
      )}
      <div className="line2">
        <Field label="Coleta · horário de Fortaleza">
          <input type="datetime-local" value={time} onChange={(x) => setTime(x.target.value)} />
        </Field>
        {!p.published ? (
          <Field label="Tempo no ar em horas · se souber">
            <input type="number" step={0.1} min={0} value={hours} onChange={(x) => age(x.target.value)} />
          </Field>
        ) : (
          <Field label="Publicado em">
            <input value={fullDate(p.published)} disabled />
          </Field>
        )}
      </div>
      <div className="line3">
        {basic.map((k) => (
          <Field label={labels[k] + (pct.includes(k) ? ' (%)' : '')} key={k}>
            <input
              type="number"
              min={0}
              step={pct.includes(k) || k === 'watchSec' ? 0.01 : 1}
              placeholder="—"
              value={d[k] ?? ''}
              onChange={(ev) => edit({ ...d, [k]: ev.target.value })}
            />
          </Field>
        ))}
      </div>
      <Field
        label="Curva de retenção · opcional"
        help="Um ponto por linha, com segundo e percentual separados por espaço. Transcreva os dados reais."
      >
        <textarea
          rows={4}
          value={curve}
          onChange={(x) => set(x.target.value)}
          placeholder={'0 100\n3 76\n5 69\n9 63'}
        />
      </Field>
    </Dialog>
  )
}
function ImportCSV({ posts, close }) {
  const { act, index } = useStudio()
  const [txt, set] = useState(''),
    [time, at] = useState(localTime(new Date())),
    [sample, show] = useState<any>(),
    [err, fail] = useState('')
  async function parse() {
    try {
      fail('')
      const r = await act('csv', { csv: txt, observed: time, confirm: !!sample }, !sample)
      if (sample) close()
      else show(r.rows)
    } catch (e) {
      fail(e.message)
    }
  }
  const download = () =>
    linkCsv(
      toCsv(posts.map((p) => ({ post: p.id, url: p.url, observed: time, data: {} }))),
      'modelo-insights.csv',
    )
  return (
    <Dialog
      title="Importar indicadores"
      large
      close={close}
      subtitle="Uma linha por publicação. O vínculo usa o link ou ID exato do vídeo."
      foot={
        <>
          <Btn onClick={close}>Voltar</Btn>
          <Btn icon={sample ? Save : FileSpreadsheet} tone="main" disabled={!txt} onClick={parse}>
            {sample ? 'Confirmar importação' : 'Conferir planilha'}
          </Btn>
        </>
      }
    >
      <div className="row between">
        <Btn icon={Download} onClick={download}>
          Baixar modelo com links
        </Btn>
        <small>CSV em português ou inglês · até mil linhas</small>
      </div>
      <div className="line2">
        <Field label="Arquivo CSV">
          <input
            type="file"
            accept=".txt,.csv,.tsv"
            onChange={async (x) => {
              const f = x.target.files?.[0]
              if (f) {
                set(await f.text())
                show(null)
              }
            }}
          />
        </Field>
        <Field label="Data da coleta caso falte na tabela">
          <input
            type="datetime-local"
            value={time}
            onChange={(x) => {
              show(null)
              at(x.target.value)
            }}
          />
        </Field>
      </div>
      <Field label="Prévia dos dados importados">
        <textarea
          rows={5}
          value={txt}
          placeholder={'publicacao;visualizacoes;alcance;envios;salvamentos'}
          onChange={(x) => {
            set(x.target.value)
            show(null)
          }}
        />
      </Field>
      {err && <Feedback kind="warn">{err}</Feedback>}
      {sample && (
        <>
          <b>{sample.length} registros para conferir</b>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Vídeo</th>
                  <th>Rede</th>
                  <th>Leitura</th>
                  <th>Métricas</th>
                </tr>
              </thead>
              <tbody>
                {sample.slice(0, 60).map((row, i) => (
                  <tr key={i}>
                    <td>{row.title}</td>
                    <td>{nets[row.network]}</td>
                    <td>{fullDate(row.observed)}</td>
                    <td>
                      {Object.keys(row.data)
                        .map((k) => labels[k] + ' ' + row.data[k])
                        .join(' · ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Dialog>
  )
}
