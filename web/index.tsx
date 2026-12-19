import React, { useEffect, useRef, useState, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  Search,
  CalendarDays,
  ChartNoAxesCombined,
  Compass,
  LibraryBig,
  Settings2,
  Plus,
  Menu,
  X,
  ChevronsUpDown,
  PanelsTopLeft,
  ChevronRight,
  Clapperboard,
  TriangleAlert,
  Check,
  MonitorPlay,
  LifeBuoy,
  Activity,
  Inbox,
  LoaderCircle,
  CircleHelp,
  FolderOpen,
  RefreshCw,
  SquareArrowOutUpRight,
  ArrowLeft,
  ClipboardCheck,
  FilePlus2,
  CopyPlus,
  Trash2,
  Columns3,
  Workflow,
} from 'lucide-react'
import {
  Studio,
  useStudio,
  api,
  now,
  day,
  fullDate,
  clock,
  accounts,
  handles,
  phases,
  go,
  video,
  urlVideo,
  shortTitle,
  jobData,
  actionTab,
  inQueue,
  jnames,
  states,
  Dialog,
  Field,
  Btn,
  Toggle,
  Feedback,
  Loading,
  Badge,
  Progress,
  Seg,
  Art,
  Search as SearchField,
  key,
} from './common'
import { Productions, Library } from './home'
import { Agenda, Report } from './results'
import { Discover, Settings, Tasks, Help } from './explore'
import { Episode } from './episode'
import './style.css'

const nav = [
  ['producao', 'Produção', Clapperboard],
  ['radar', 'Descobrir', Compass],
  ['agenda', 'Agenda', CalendarDays],
  ['resultados', 'Resultados', ChartNoAxesCombined],
  ['videoteca', 'Videoteca', LibraryBig],
] as const
const more = [
  ['tarefas', 'Tarefas', Activity],
  ['ajustes', 'Ajustes', Settings2],
  ['ajuda', 'Como usar', CircleHelp],
] as const
const readPath = () => location.hash.slice(1).split('/').filter(Boolean)
function App() {
  const [path, setPath] = useState(readPath())
  const area = path[0] || 'producao'
  const [account, choice] = useState(localStorage.getItem('perfil') || 'manual')
  const setAccount = (a: string) => {
    choice(a)
    localStorage.setItem('perfil', a)
  }
  const [menu, setMenu] = useState(false)
  const [modal, show] = useState<any>(null)
  const [base, put] = useState<any>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [revision, bump] = useState(0)
  const [error, fail] = useState('')
  const [pop, showPop] = useState<any>()
  const [offline, off] = useState(false)
  const toastFn = useRef<any>(null),
    serial = useRef(0),
    known = useRef<any>(null),
    seen = useRef<Set<string>>(new Set())
  const toast = (text, bad = false, href = '') => {
    clearTimeout(toastFn.current)
    showPop({ text, bad, href })
    toastFn.current = setTimeout(() => showPop(null), bad ? 9500 : 5100)
  }
  async function refresh() {
    const i = ++serial.current
    try {
      const b = await api('overview')
      if (i !== serial.current) return
      put(b)
      setJobs(b.jobs)
      known.current = b.jobs
      off(false)
      fail('')
      bump((x) => x + 1)
    } catch (e) {
      fail(e.message)
      off(true)
    }
  }
  async function act(name: string, d: any = {}, quiet = false) {
    const result = await api(name, d)
    if (result.job) {
      seen.current.add(result.job)
      const js = await api('jobs')
      known.current = js
      setJobs(js)
      if (!quiet) toast('Tarefa na fila. Você pode continuar trabalhando.', false, 'tarefas')
    } else {
      if (!quiet && result.message) toast(result.message)
      if (!['show', 'check', 'challenge', 'draft', 'simulate'].includes(name)) await refresh()
    }
    return result
  }
  const run = async (name, d = {}, quiet = false) => {
    try {
      return await act(name, d, quiet)
    } catch (e) {
      toast(e.message, true)
      return null
    }
  }
  const task = (kind, d = {}) => run('job', { kind, ...d })
  useEffect(() => {
    refresh()
    const loc = () => {
      const route = readPath()
      setPath(route)
      show(null)
      setMenu(false)
      window.scrollTo(0, 0)
    }
    const hot = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        if (!document.querySelector('dialog[open]')) show({ kind: 'search' })
      }
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('hashchange', loc)
    window.addEventListener('keydown', hot)
    let timer: number,
      live = true,
      checks = 0
    const poll = async () => {
      let next = 4500
      try {
        let js = await api('jobs')
        if (!live) return
        let prev = known.current
        known.current = js
        setJobs(js)
        off(false)
        const end = js.filter(
          (j) => !inQueue(j) && (prev?.some((p) => p.id === j.id && inQueue(p)) || seen.current.has(j.id)),
        )
        if (end.length) {
          for (const j of end) seen.current.delete(j.id)
          const j = end[0]
          const href =
            j.state === 'done' && j.edition
              ? video(
                  j.edition,
                  ['research', 'script', 'critique', 'guided', 'design', 'batch', 'frames'].includes(j.kind)
                    ? 'roteiro'
                    : ['send', 'dist'].includes(j.kind)
                      ? 'publicar'
                      : 'revisao',
                )
              : j.kind === 'pitch'
                ? 'radar'
                : 'tarefas'
          toast(j.message, j.state === 'error', href)
        }
        if (end.length || !prev || ++checks >= 14) {
          checks = 0
          await refresh()
        }
        if (js.some(inQueue)) next = 1400
      } catch {
        off(true)
      }
      if (live) timer = window.setTimeout(poll, next)
    }
    timer = window.setTimeout(poll, 2000)
    return () => {
      live = false
      clearTimeout(timer)
      window.removeEventListener('hashchange', loc)
      window.removeEventListener('keydown', hot)
    }
  }, [])
  const list = base?.items?.filter((e) => !e.archived && [e.account, 'all'].includes(account)) || []
  const index = Object.fromEntries((base?.items || []).map((e) => [e.id, e]))
  const posts =
    base?.posts?.filter((p) => [p.account, 'all'].includes(account) && !index[p.edition]?.archived) || []
  const active = jobs.filter(inQueue)
  const open = (kind, args = {}) => show({ kind, ...args })
  const actions = {
    show,
    open,
    toast,
    act,
    run,
    task,
    refresh,
    account,
    setAccount,
    revision,
    index,
    base,
    items: list,
    posts,
    jobs,
    active,
    path,
    area,
  }
  const focus = area === 'video' ? index[path[1]] : null
  useEffect(() => {
    document.title =
      (focus?.title || [...nav, ...more].find((n) => n[0] === area)?.[1] || 'Estúdio') + ' · Estúdio Manual'
  }, [area, focus?.title])
  function sidebarLink([id, title, Icon]) {
    const sel = area === id || (area === 'video' && id === 'producao')
    return (
      <a
        key={id}
        href={'#' + id}
        aria-current={sel ? 'page' : undefined}
        className={sel ? 'sel' : ''}
        onClick={() => setMenu(false)}
      >
        <Icon size={19} strokeWidth={1.85} />
        {title}
        {id === 'tarefas' && active.length > 0 && <b>{active.length}</b>}
      </a>
    )
  }
  return (
    <Studio.Provider value={actions}>
      <div className={'shell ' + (menu ? 'menu-on' : '') + ' ' + (area === 'video' ? 'inside' : '')}>
        {menu && <div className="shade" onClick={() => setMenu(false)} />}
        <aside className="sidebar">
          <a href="#producao" className="brand">
            <img src="/Simbolo.svg" alt="" />
            <span>
              Estúdio<strong>Manual</strong>
            </span>
          </a>
          <div className="profile">
            {account === 'manual' ? <img src="/Selo.png" alt="" /> : <i>{account === 'all' ? '2' : 'DR'}</i>}
            <span>
              {account === 'manual' ? 'Manual de Ser Humano' : accounts[account]}
              <small>{handles[account] || 'Produção conjunta'}</small>
            </span>
            <ChevronsUpDown size={15} />
            <select
              aria-label="Perfil"
              value={account}
              onChange={(e) => {
                setAccount(e.target.value)
                setMenu(false)
                if (area === 'video') go('producao')
              }}
            >
              {Object.entries(accounts).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="navtitle">Espaço de trabalho</div>
          <nav>{nav.map(sidebarLink)}</nav>
          <div className="spacer" />
          {active.length > 0 && (
            <a href="#tarefas" className="sidejob">
              <div className="row between">
                <LoaderCircle className="spin" size={14} />
                {jnames[active[0].kind]} <span>{Math.round(active[0].progress)}%</span>
              </div>
              <Progress j={active[0]} />
            </a>
          )}
          <nav className="bottomnav">{more.map(sidebarLink)}</nav>
          <div className="sidefoot">
            <i className={'dot ' + (offline ? 'bad' : '')} />
            {offline ? 'Reconectando…' : base?.test ? 'Ambiente de testes' : 'Local neste Mac'}
          </div>
        </aside>
        <main>
          <div className="appbar">
            <Btn icon={Menu} cls="mobilemenu" title="Abrir menu" tone="quiet" onClick={() => setMenu(true)} />
            <div className="crumb">
              {area === 'video' ? (
                <>
                  <a href="#producao" className="row">
                    <ArrowLeft size={16} />
                    Produção
                  </a>
                  <ChevronRight size={13} />
                  <span>{accounts[focus?.account]}</span>
                </>
              ) : (
                <>
                  <span>Estúdio</span>
                  <ChevronRight size={14} />
                  <strong>{[...nav, ...more].find((n) => n[0] === area)?.[1]}</strong>
                </>
              )}
            </div>
            <div className="spacer" />
            <button className="topsearch" onClick={() => open('search')}>
              <Search size={17} />
              <span>Buscar vídeos</span>
              <kbd>⌘ K</kbd>
            </button>
            <Btn tone="main" icon={Plus} onClick={() => open('topic')}>
              Nova pauta
            </Btn>
          </div>
          {base?.test && <div className="testbar">Base de testes · envio e compra de voz desativados</div>}
          {offline && (
            <Feedback kind="warn">
              Sem conexão com o Estúdio. Abra Estudio.command e atualize esta aba.
            </Feedback>
          )}
          {base ? (
            <div className={'page page-' + area}>
              {area === 'video' ? (
                <Episode key={path[1]} id={path[1]} tab={path[2] || 'revisao'} target={path[3]} />
              ) : area === 'videoteca' ? (
                <Library />
              ) : area === 'radar' ? (
                <Discover />
              ) : area === 'agenda' ? (
                <Agenda />
              ) : area === 'resultados' ? (
                <Report />
              ) : area === 'tarefas' ? (
                <Tasks />
              ) : area === 'ajustes' ? (
                <Settings />
              ) : area === 'ajuda' ? (
                <Help />
              ) : (
                <Productions />
              )}
            </div>
          ) : (
            <Loading error={error} />
          )}
        </main>
        {modal?.kind === 'search' && <Finder close={() => show(null)} />}
        {['topic', 'edit', 'fork'].includes(modal?.kind) && (
          <Topic key={modal.kind} {...modal} close={() => show(null)} />
        )}
        {pop && (
          <div role="status" className={'toast ' + (pop.bad ? 'bad' : '')}>
            {pop.bad ? <TriangleAlert size={18} /> : <Check size={18} />}
            <span>{pop.text}</span>
            {pop.href && (
              <a href={'#' + pop.href} onClick={() => showPop(null)}>
                Ver
              </a>
            )}
            <button aria-label="Fechar aviso" onClick={() => showPop(null)}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </Studio.Provider>
  )
}
function Finder({ close }) {
  const { base, setAccount, account } = useStudio(),
    [q, set] = useState('')
  const found = base.items
    .filter((e) => !e.archived && key(e.title + ' ' + e.label).includes(key(q)))
    .slice(0, 30)
  return (
    <Dialog title="Buscar no Estúdio" close={close}>
      <SearchField icon={Search} value={q} setValue={set} hint="Título ou versão em todos os perfis" />
      {found.length ? (
        found.map((e) => (
          <a
            key={e.id}
            className="finder"
            href={urlVideo(e.id, actionTab(e))}
            onClick={() => {
              if (account !== 'all') setAccount(e.account)
              close()
            }}
          >
            <Art v={e.asset} />
            <span>
              {shortTitle(e.title)}{' '}
              <small>
                {accounts[e.account]} · {e.format} {e.label}
              </small>
            </span>
            <Badge value={e.stage} />
          </a>
        ))
      ) : (
        <p>Nenhuma produção encontrada.</p>
      )}
    </Dialog>
  )
}
function Topic({ close, kind, e, signal, seed = {} }: any) {
  const { account, setAccount, act } = useStudio()
  const copy = kind === 'fork',
    edit = kind === 'edit'
  const [busy, setBusy] = useState(false),
    [err, fail] = useState('')
  const [d, set] = useState<any>({
    title: e?.title || seed.title || signal?.title?.slice(0, 180) || '',
    brief: e?.brief || seed.brief || '',
    goal: e?.goal || seed.goal || '',
    ref: e?.ref || signal?.url || '',
    account: e?.account || seed.account || (account === 'all' ? 'manual' : account),
    target: e?.target || seed.target || 60,
    format: e?.format || seed.format || 'vertical',
    baseline: seed.baseline,
    metric: seed.metric,
    owner: e?.owner || '',
    priority: e?.priority ?? 1,
    due: localDate(e?.due),
    label: '',
    newTopic: false,
    copyScript: !!e?.script,
    signal: signal?.id,
  })
  function localDate(t) {
    return t ? new Date(+new Date(t) - 10800000).toISOString().slice(0, 16) : ''
  }
  const change = (o: any) => set((d: any) => ({ ...d, ...o }))
  const bind = (k) => ({ value: d[k], onChange: (x) => change({ [k]: x.target.value }) })
  const send = async () => {
    setBusy(true)
    fail('')
    try {
      const r = await act(kind, { ...d, ...(e ? jobData(e) : {}) })
      if (account !== 'all') setAccount(d.account)
      close()
      if (r.edition) go(video(r.edition, 'roteiro'))
    } catch (e) {
      fail(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      title={
        copy
          ? 'Criar outra edição'
          : edit
            ? 'Editar pauta'
            : seed.baseline
              ? 'Testar em outra pauta'
              : 'Nova pauta'
      }
      subtitle={
        copy
          ? 'O vídeo anterior e suas decisões ficam preservados.'
          : edit
            ? 'Título, ideia e prazo valem para os formatos desta pauta.'
            : seed.baseline
              ? 'Escolha outro tema e preserve o que deseja testar. O novo roteiro começa em branco.'
              : 'Comece com uma pergunta. O roteiro pode vir depois.'
      }
      close={close}
      foot={
        <>
          <Btn onClick={close}>Cancelar</Btn>
          <Btn busy={busy} tone="main" onClick={send} icon={copy ? CopyPlus : Check}>
            {copy ? 'Criar edição' : edit ? 'Salvar pauta' : 'Criar pauta'}
          </Btn>
        </>
      }
    >
      {copy && (
        <Seg
          value={d.newTopic ? 'new' : 'same'}
          setValue={(s) => change({ newTopic: s === 'new' })}
          opts={[
            ['same', 'Outra versão'],
            ['new', 'Novo assunto'],
          ]}
        />
      )}
      {seed.baseline && <Feedback>{seed.summary}</Feedback>}
      {!copy && (
        <Field label="Perfil">
          <select {...bind('account')} disabled={edit || !!seed.baseline}>
            <option value="manual">Manual de Ser Humano</option>
            <option value="rafaela">Dra. Rafaela</option>
          </select>
        </Field>
      )}
      {(!copy || d.newTopic) && (
        <Field label="Título provisório">
          <input
            autoFocus
            maxLength={180}
            placeholder="Qual é a dúvida de quem vai assistir?"
            {...bind('title')}
          />
        </Field>
      )}
      {copy && (
        <Field label="Nome desta edição">
          <input maxLength={60} {...bind('label')} placeholder="Ex. Outra abertura ou corte para YouTube" />
        </Field>
      )}
      <div className="line2">
        <Field label="Formato">
          <select {...bind('format')} disabled={edit || !!seed.baseline}>
            <option value="vertical">Vertical · 9∶16</option>
            <option value="horizontal">Horizontal · 16∶9</option>
          </select>
        </Field>
        <Field label="Duração prevista em segundos">
          <input type="number" min={5} max={1200} {...bind('target')} />
        </Field>
      </div>
      {seed.baseline && Math.abs(Number(d.target) - seed.seconds) > 0.25 * seed.seconds && (
        <Feedback kind="warn">
          Para comparar as medições, a duração final precisa ficar entre {Math.ceil(seed.seconds * 0.75)} e{' '}
          {Math.floor(seed.seconds * 1.25)} segundos.
        </Feedback>
      )}
      {copy && e.script && (
        <Toggle value={d.copyScript} setValue={(v) => change({ copyScript: v })}>
          Partir do roteiro e das cenas atuais
        </Toggle>
      )}
      {(!copy || d.newTopic) && (
        <>
          <Field label="Ideia e primeira imagem">
            <textarea
              rows={3}
              {...bind('brief')}
              placeholder="O que acontece no primeiro segundo? O que o público descobre no fim?"
            />
          </Field>
          {!copy && (
            <>
              <Field label="O que testar">
                <input
                  {...bind('goal')}
                  maxLength={600}
                  placeholder="Ex. Comparar a retenção após a primeira resposta"
                />
              </Field>
              <Field label="Referência opcional">
                <input type="url" placeholder="https://…" {...bind('ref')} readOnly={!!signal} />
              </Field>
            </>
          )}
        </>
      )}
      {edit && (
        <>
          <div className="line2">
            <Field label="Responsável">
              <input {...bind('owner')} />
            </Field>
            <Field label="Prioridade">
              <select {...bind('priority')}>
                <option value="0">Baixa</option>
                <option value="1">Normal</option>
                <option value="2">Alta</option>
              </select>
            </Field>
          </div>
          <Field label="Prazo de produção · Fortaleza">
            <input type="datetime-local" {...bind('due')} />
          </Field>
        </>
      )}
      {err && <Feedback kind="warn">{err}</Feedback>}
    </Dialog>
  )
}
class SafeApp extends React.Component<any, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <div className="loading">
        <h2>O Estúdio precisa recarregar esta tela.</h2>
        <Btn
          tone="main"
          onClick={() => {
            location.hash = 'producao'
            location.reload()
          }}
        >
          Voltar à produção
        </Btn>
      </div>
    ) : (
      this.props.children
    )
  }
}
createRoot(document.getElementById('root')!).render(
  <SafeApp>
    <App />
  </SafeApp>,
)
