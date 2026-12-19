import React, { useEffect, useRef, useState } from 'react'
import {
  SlidersHorizontal,
  Search,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  CalendarDays,
  Clock3,
  SquarePlay,
  LayoutGrid,
  List,
  Columns3,
  Plus,
  RefreshCw,
  FolderOpen,
  Clapperboard,
  HeartPulse,
  MessageCircle,
  Play,
  Film,
  Archive,
  Eye,
  Flag,
  TrendingUp,
  ClipboardList,
  ArrowUpRight,
  TriangleAlert,
  Dot,
  Activity,
  CopyPlus,
} from 'lucide-react'
import {
  useStudio,
  Art,
  Btn,
  Field,
  Search as SearchField,
  NavTabs,
  Badge,
  Empty,
  Net,
  Seg,
  Header,
  Feedback,
  elapsed,
  clock,
  fullDate,
  day,
  ymd,
  key,
  video,
  urlVideo,
  shortTitle,
  titleParts,
  phases,
  posting,
  actionTab,
  accounts,
  stages,
  nets,
  go,
  fmt,
  asset,
} from './common'
export const needsReview = (x: any) =>
  x.asset && ['short', 'full', 'record', 'final', 'changes'].includes(x.stage) && x.decision !== 'approved'
export const activeWork = (x: any) => !['legacy', 'scheduled', 'planned', 'check', 'published'].includes(x.stage)
export function reviewList(rows: any[]) {
  return rows
    .filter(needsReview)
    .sort(
      (a, b) =>
        b.priority - a.priority ||
        Number(!!b.unresolved) - Number(!!a.unresolved) ||
        +new Date(b.updated) - +new Date(a.updated),
    )
}
function Carousel({ rows }) {
  const ref = useRef<HTMLDivElement>(null),
    [edge, set] = useState([true, false])
  const { open } = useStudio()
  const edges = () => {
    const node = ref.current
    if (node) set([node.scrollLeft < 6, node.scrollWidth - node.scrollLeft - node.clientWidth < 8])
  }
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ob = new ResizeObserver(edges)
    ob.observe(el)
    edges()
    return () => ob.disconnect()
  }, [rows.length])
  const move = (dir: number) =>
    ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: 'smooth' })
  return (
    <div className="shelf">
      <div className="headingrow">
        <h2>
          Para revisar <i className="count">{rows.length}</i>
        </h2>
        <span className="row tight">
          <Btn title="Revisões anteriores" icon={ChevronLeft} small disabled={edge[0]} onClick={() => move(-1)} />
          <Btn title="Próximas revisões" small icon={ChevronRight} disabled={edge[1]} onClick={() => move(1)} />
        </span>
      </div>
      {rows.length ? (
        <div ref={ref} className="reel" onScroll={edges}>
          {rows.map((e) => {
            const t = titleParts(e.title)
            return (
              <a key={e.id} href={urlVideo(e.id)} className="film" title={e.title}>
                <Art v={e.asset} play time />
                <strong>{t.name}</strong>
                <small>
                  {e.stage === 'changes' ? 'Ajustes solicitados' : stages[e.asset.kind]}
                  {e.unresolved > 0 && (
                    <span>
                      <MessageCircle size={12} />
                      {e.unresolved}
                    </span>
                  )}
                </small>
              </a>
            )
          })}
        </div>
      ) : (
        <Empty
          title="Revisões em dia"
          icon={CheckCircle2}
          act={
            <Btn icon={Plus} onClick={() => open('topic')}>
              Criar pauta
            </Btn>
          }
        >
          Quando uma prévia ficar pronta, ela aparece aqui.
        </Empty>
      )}
    </div>
  )
}
export function grouped(posts: any[]) {
  const map = new Map()
  for (const p of posts) {
    const time = p.due || p.published
    const k = [p.edition, time, p.status].join('/')
    if (!map.has(k)) map.set(k, { ...p, time, nets: [p.network], ids: [p.id] })
    else {
      map.get(k).nets.push(p.network)
      map.get(k).ids.push(p.id)
    }
  }
  return Array.from(map.values()).sort((a, b) => (a.time || 'z').localeCompare(b.time || 'z'))
}
function Schedule() {
  const { posts, index } = useStudio()
  const next = grouped(posts.filter((p) => ['scheduled', 'planned'].includes(p.status) && p.due))
  const review = posts.filter((p) =>
    ['check', 'uncertain', 'failed', 'remote_sent', 'draft', 'private'].includes(p.status),
  )
  return (
    <aside className="upnext">
      <div className="headingrow">
        <h2>Próximas publicações</h2>
        <a href="#agenda" className="arrowLink" aria-label="Abrir agenda">
          <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="agendaMini">
        {next.length ? (
          next.slice(0, 3).map((p) => {
            const e = index[p.edition]
            return (
              <a href={urlVideo(e.id, 'publicar')} className="agPost" key={p.id}>
                <div className="when">
                  <b>{ymd(p.time) === ymd() ? 'Hoje' : day(p.time)}</b>
                  <span>{clock(p.time)}</span>
                </div>
                <div>
                  <strong>{shortTitle(e.title)}</strong>
                  <div className="row tight">
                    {p.nets.map((n) => (
                      <Net key={n} name={n} size={15} />
                    ))}
                    {p.status === 'planned' && <small>Local</small>}
                  </div>
                </div>
              </a>
            )
          })
        ) : (
          <div className="nothing">
            <CalendarDays size={22} />
            <span>
              Sem horários futuros.
              <br />
              <a href="#agenda">Abrir agenda</a>
            </span>
          </div>
        )}
      </div>
      {review.length > 0 && (
        <a href="#agenda/conferir" className="pending">
          <Clock3 size={16} />
          <span>
            {review.length} {review.length === 1 ? 'registro para conferir' : 'registros para conferir'}
          </span>
          <ChevronRight size={15} />
        </a>
      )}
      <div className="footnote">Horário de Fortaleza</div>
    </aside>
  )
}
function Phase({ e }: any) {
  return (
    <Badge
      value={e.stage}
      tone={e.decision === 'approved' && activeWork(e) ? 'ready' : e.stage}
      text={e.decision === 'approved' && activeWork(e) ? '✓ ' + phases[e.stage] : phases[e.stage]}
    />
  )
}
function Destinations({ e }) {
  if (!e.destinations.length) return <span className="muted">{e.format === 'horizontal' ? '16∶9' : '9∶16'}</span>
  return (
    <span className="row tight">
      {e.destinations.map((p) => (
        <Net key={p.network} name={p.network} />
      ))}
    </span>
  )
}
function Entry({ e, all = false }: any) {
  return (
    <a className="jobrow" href={urlVideo(e.id, actionTab(e))}>
      <div className="entrytitle">
        <Art v={e.asset} />
        <div>
          <strong>
            {shortTitle(e.title)} {e.label && <em>· {e.label}</em>}
          </strong>
          <div className="submeta">
            {e.priority === 2 && <Flag size={12} className="high" />}
            {all && <span>{accounts[e.account]}</span>}
            <span>{elapsed(e.asset?.duration || e.target)}</span>
            <span>{e.format === 'vertical' ? 'Vertical' : 'Horizontal'}</span>
            {e.asset?.voice && e.asset.voice !== 'A conferir' && <span>{e.asset.voice}</span>}
            {e.draft && <span className="highlight">Rascunho</span>}
          </div>
        </div>
      </div>
      <div>
        <Phase e={e} />
      </div>
      <div className="nextstep">
        {e.unresolved > 0 ? (
          <>
            <MessageCircle size={14} />
            {e.unresolved} {e.unresolved === 1 ? 'observação' : 'observações'}
          </>
        ) : (
          e.next
        )}
      </div>
      <div className="deadline">
        {e.due ? (
          <span className={+new Date(e.due) < Date.now() && activeWork(e) ? 'high' : ''}>{day(e.due)}</span>
        ) : (
          day(e.updated)
        )}
        {e.owner && <small>{e.owner}</small>}
      </div>
      <ChevronRight size={17} className="muted" />
    </a>
  )
}
function Board({ rows }) {
  const groups = [
    ['Pautas e roteiros', ['idea', 'script']],
    ['Abertura', ['short']],
    ['Vídeo completo', ['full', 'record']],
    ['Ajustes', ['changes']],
    ['Finalização', ['final', 'ready']],
    ['Distribuição', ['planned', 'scheduled', 'check']],
    ['Publicado', ['published']],
    ['Acervo', ['legacy']],
  ]
  return (
    <div className="board">
      {groups.map(([name, ph]: any) => {
        const list = rows.filter((x) => ph.includes(x.stage))
        return (
          <section key={name}>
            <h3>
              {name}
              <i className="count">{list.length}</i>
            </h3>
            {list.length ? (
              list.map((e) => (
                <a href={urlVideo(e.id, actionTab(e))} key={e.id}>
                  <span className="row nowrap">
                    <Art v={e.asset} />
                    <b>{shortTitle(e.title)}</b>
                  </span>
                  <small>{e.next}</small>
                  <div className="row between">
                    <Destinations e={e} />
                    <small>{e.owner || day(e.due || e.updated)}</small>
                  </div>
                </a>
              ))
            ) : (
              <small>Sem itens</small>
            )}
          </section>
        )
      })}
    </div>
  )
}
export function Productions() {
  const { items, account, open, active, base, task } = useStudio()
  const [mode, setMode] = useState('list'),
    [section, choose] = useState('active'),
    [search, find] = useState(''),
    [stage, filter] = useState(''),
    [showFilters, toggle] = useState(false),
    [fmt, setFormat] = useState(''),
    [order, sort] = useState('priority')
  const work = items.filter(activeWork),
    reviews = reviewList(items)
  const rows = items
    .filter(
      (e) =>
        section === 'all' ||
        (section === 'active' ? activeWork(e) : section === 'notes' ? e.unresolved : e.stage === 'published'),
    )
    .filter(
      (e) =>
        (!stage || e.stage === stage) &&
        (!fmt || e.format === fmt) &&
        key([e.title, e.owner, e.label, phases[e.stage], e.asset?.voice].join(' ')).includes(key(search)),
    )
  const high = (a, b) =>
    b.priority - a.priority ||
    Number(!!b.draft) - Number(!!a.draft) ||
    Number(b.origin === 'studio') - Number(a.origin === 'studio') ||
    +new Date(b.updated) - +new Date(a.updated)
  rows.sort(
    order === 'due'
      ? (a, b) => (a.due || 'z').localeCompare(b.due || 'z')
      : order === 'name'
        ? (a, b) => a.title.localeCompare(b.title, 'pt-BR')
        : order === 'last'
          ? (a, b) => +new Date(b.updated) - +new Date(a.updated)
          : high,
  )
  const opt = [
    ['active', 'Em produção', null, work.length],
    ['all', 'Todos', null, items.length],
    ['notes', 'Com notas', null, items.filter((e) => e.unresolved > 0).length],
    ['pub', 'Publicados'],
  ]
  return (
    <>
      <Header
        title="Produção"
        note={
          work.length +
          ' ' +
          (work.length === 1 ? 'edição em andamento' : 'edições em andamento') +
          ' · ' +
          accounts[account]
        }
      >
        {active.length > 0 && (
          <a className="btn" href="#tarefas">
            <Activity size={16} />
            {active.length} na fila
          </a>
        )}
        <a className="btn" href="#radar">
          <TrendingUp size={17} />
          Descobrir temas
        </a>
      </Header>
      {base.catalogChanges?.length > 0 && (
        <div className="panel syncHint row between">
          <div className="grow">
            <b>
              {base.catalogChanges.length === 1
                ? 'Uma novidade na videoteca'
                : base.catalogChanges.length + ' novidades na videoteca'}
            </b>
            <p className="muted">
              {base.catalogChanges.slice(0, 2).join(' · ')}
              {base.catalogChanges.length > 2 ? '…' : ''}
            </p>
          </div>
          <Btn busy={active.some((j) => j.kind === 'sync')} icon={RefreshCw} onClick={() => task('sync')}>
            Atualizar acervo
          </Btn>
        </div>
      )}
      <section className="hero">
        <Carousel rows={reviews} />
        <Schedule />
      </section>
      <section className="workspace">
        <div className="headingrow worktitle">
          <h2>Fluxo de trabalho</h2>
          <div className="row">
            <SearchField icon={Search} value={search} setValue={find} hint="Filtrar produções" />
            <Btn
              small
              tone={showFilters || stage || fmt ? 'ink' : ''}
              icon={SlidersHorizontal}
              onClick={() => toggle(!showFilters)}
            >
              Filtros
            </Btn>
            <Seg
              cls="mode"
              opts={[
                ['list', 'Lista', List],
                ['board', 'Quadro', Columns3],
              ]}
              value={mode}
              setValue={setMode}
            />
          </div>
        </div>
        {showFilters && (
          <div className="filters">
            <Field label="Etapa">
              <select value={stage} onChange={(e) => filter(e.target.value)}>
                <option value="">Todas as etapas</option>
                {Object.entries(phases).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Formato">
              <select value={fmt} onChange={(e) => setFormat(e.target.value)}>
                <option value="">Todos</option>
                <option value="vertical">Vertical</option>
                <option value="horizontal">Horizontal</option>
              </select>
            </Field>
            <Field label="Ordenar por">
              <select value={order} onChange={(e) => sort(e.target.value)}>
                <option value="priority">Prioridade</option>
                <option value="due">Prazo</option>
                <option value="last">Mais recente</option>
                <option value="name">Título</option>
              </select>
            </Field>
            <Btn
              tone="quiet"
              onClick={() => {
                filter('')
                setFormat('')
                sort('priority')
                find('')
              }}
            >
              Limpar
            </Btn>
          </div>
        )}
        <NavTabs
          tabs={opt}
          value={section}
          on={(k) => {
            choose(k)
            filter('')
          }}
        />
        {!rows.length ? (
          <Empty
            title="Nenhum vídeo nesta seleção"
            act={
              <Btn icon={Plus} onClick={() => open('topic')}>
                Nova pauta
              </Btn>
            }
          >
            Mude os filtros ou comece com uma pergunta.
          </Empty>
        ) : mode === 'board' ? (
          <Board rows={rows} />
        ) : (
          <div className="worklist">
            <div className="jobrow labelrow">
              <span>Vídeo</span>
              <span>Etapa</span>
              <span>Próximo passo</span>
              <span>{order === 'due' ? 'Prazo' : 'Data'}</span>
              <span />
            </div>
            {rows.map((e) => (
              <Entry key={e.id} e={e} all={account === 'all'} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
export function Library() {
  const { items, base, run, task, active, open, revision, path, account } = useStudio()
  const [q, find] = useState(''),
    [orientation, fmt] = useState(''),
    [tab, choose] = useState(path[1] || 'videos'),
    [rows, setRows] = useState<any[]>([]),
    [group, setGroup] = useState('')
  const [err, fail] = useState('')
  useEffect(() => {
    if (tab === 'planos' && !rows.length)
      import('./common')
        .then(({ api }) => api('scenes'))
        .then(setRows)
        .catch((e) => fail(e.message))
  }, [tab])
  const data = items
    .filter(
      (e) =>
        e.asset &&
        key(e.title + ' ' + e.label + ' ' + e.asset.voice).includes(key(q)) &&
        (!orientation || e.format === orientation),
    )
    .sort((a, b) => +new Date(b.updated) - +new Date(a.updated))
  const accessible = rows.filter((x) => !x.account || account === 'all' || account === x.account)
  const sceneRows = accessible.filter(
    (x) => (!group || group === x.group) && key(x.name + ' ' + x.group).includes(key(q)),
  )
  useEffect(() => {
    setGroup('')
  }, [account])
  return (
    <>
      <Header
        title="Videoteca"
        note={
          items.filter((x) => x.asset).length +
          ' edições com vídeo · ' +
          items.reduce((n, e) => n + e.versions, 0) +
          ' versões preservadas'
        }
      >
        <Btn icon={FolderOpen} onClick={() => run('show', { what: 'gallery' })}>
          Abrir original
        </Btn>
        <Btn icon={RefreshCw} busy={active.some((j) => j.kind === 'sync')} onClick={() => task('sync')}>
          Sincronizar
        </Btn>
      </Header>
      <NavTabs
        value={tab}
        on={(k) => {
          choose(k)
          find('')
          go('videoteca/' + k)
        }}
        tabs={[
          ['videos', 'Vídeos', Film],
          ['planos', 'Planos 3D', LayoutGrid],
        ]}
      />
      <div className="row between sectionbar">
        <SearchField
          hint={tab === 'videos' ? 'Buscar por título ou voz' : 'Buscar uma cena'}
          value={q}
          setValue={find}
          icon={Search}
        />
        {tab === 'videos' ? (
          <Seg
            value={orientation}
            setValue={fmt}
            opts={[
              ['', 'Todos'],
              ['vertical', 'Verticais'],
              ['horizontal', 'Horizontais'],
            ]}
          />
        ) : (
          <select value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">Todos os grupos</option>
            {Array.from(new Set(accessible.map((x) => x.group)))
              .sort()
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
          </select>
        )}
      </div>
      {tab === 'videos' ? (
        <>
          {base.sync?.warnings?.length > 0 && <Feedback kind="warn">{base.sync.warnings.join(' ')}</Feedback>}
          <div className="librarygrid">
            {data.map((e) => (
              <a key={e.id} href={urlVideo(e.id)} className="film">
                <Art v={e.asset} time play />
                <strong>{shortTitle(e.title)}</strong>
                <small>
                  {e.versions} {e.versions === 1 ? 'versão' : 'versões'} · {phases[e.stage]}
                </small>
              </a>
            ))}
          </div>
          {!data.length && <Empty title="Nenhum vídeo encontrado" />}
        </>
      ) : (
        <>
          {err && <Feedback kind="warn">{err}</Feedback>}
          <p className="muted">
            {sceneRows.length} planos disponíveis no editor de roteiro. Escolha um plano para começar uma pauta com
            essa referência.
          </p>
          <div className="librarygrid scenes">
            {sceneRows.map((x) => (
              <button
                type="button"
                key={x.id}
                className="film"
                onClick={() =>
                  open('topic', {
                    seed: {
                      account: x.account,
                      brief: 'Plano de partida sugerido — ' + x.name + ' (' + x.id + ').',
                    },
                  })
                }
              >
                <span className="art">
                  <img loading="lazy" src={'/planos/' + x.id + '.jpg'} alt="" />
                  <span className="dur">{Number(x.seconds).toFixed(1).replace('.', ',')} s</span>
                </span>
                <strong>{x.name}</strong>
                <small>{x.group}</small>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
