import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  MonitorPlay,
  ArrowUpRight,
  Instagram,
  Youtube,
  LoaderCircle,
  Play,
  BookOpen,
  FolderOpen,
  TriangleAlert,
  ExternalLink,
  Clapperboard,
  Clock,
  FileText,
  Copy as CopyIcon,
  Lightbulb,
  RefreshCw,
  Podcast,
  Info,
} from 'lucide-react'
export type Any = any
export const Studio = createContext<Any>(null)
export const useStudio = () => useContext(Studio)
const token = document.querySelector<HTMLMetaElement>('[name=estudio]')!.content
export async function api(path: string, body?: Any, file?: File) {
  const r = await fetch(
    (file ? '/upload/' : '/api/') + path,
    body === undefined && !file
      ? { cache: 'no-store' }
      : {
          method: 'POST',
          body: file || JSON.stringify(body),
          headers: { 'X-Estudio': token, 'Content-Type': file ? 'application/octet-stream' : 'application/json' },
        },
  ).catch(() => {
    throw Error('O Estúdio ficou offline. Abra Estudio.command no Mac e tente de novo.')
  })
  let data
  try {
    data = await r.json()
  } catch {
    throw Error('Resposta incompleta. Tente atualizar a página.')
  }
  if (!r.ok) throw Error(data.error || 'Não consegui completar a operação.')
  return data
}
export function useData(path: string, revision = 0) {
  const [r, set] = useState<Any>({ path: '', value: null, error: '' })
  const [n, bump] = useState(0)
  useEffect(() => {
    let live = true
    if (path)
      api(path)
        .then((v) => live && set({ path, value: v }))
        .catch((e) => live && set({ path, error: e.message }))
    return () => {
      live = false
    }
  }, [path, revision, n])
  return [r.path === path ? r.value : null, () => bump((x) => x + 1), r.path === path ? r.error : null] as const
}
export function go(path: string) {
  location.hash = path
}
export const video = (id, tab = 'revisao') => 'video/' + id + '/' + tab
export const urlVideo = (id, tab = 'revisao') => '#' + video(id, tab)
export const asset = (id, key = 'video') => '/media/' + id + '/' + key
export const now = (d?: Any) => new Date(d || Date.now())
export const zone = 'America/Fortaleza'
export const fmt = (d: Any, opts: Any = {}) =>
  d ? new Date(d).toLocaleString('pt-BR', { timeZone: zone, ...opts }) : '—'
export const day = (d: Any) => fmt(d, { day: '2-digit', month: 'short' }).replace(' de ', ' ').replace('.', '')
export const clock = (d: Any) => fmt(d, { hour: '2-digit', minute: '2-digit' })
export const fullDate = (d: Any) => (d ? day(d) + ' · ' + clock(d) : 'Sem horário')
export const localTime = (d: Any) => (d ? new Date(+new Date(d) - 3 * 36e5).toISOString().slice(0, 16) : '')
export const ymd = (d?: Any) => localTime(d || new Date()).slice(0, 10)
export const elapsed = (t: Any) => {
  const s = Math.max(0, Math.floor(t || 0))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
export const sec = (t: Any) => Number(t || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' s'
export const num = (n: Any, dec = 1) =>
  n == null ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: dec })
export const compact = (n: Any) =>
  n == null ? '—' : Number(n).toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
export const key = (x: Any) =>
  (x || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
export const networking = ['instagram', 'tiktok', 'youtube']
export const accounts = { manual: 'Manual de Ser Humano', rafaela: 'Dra. Rafaela', all: 'Todos os perfis' }
export const handles = { manual: '@manualdeserhumano', rafaela: '@drarafaelatinoco' }
export const nets = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' }
export const phases = {
  idea: 'Pauta',
  script: 'Roteiro',
  short: 'POC curta',
  full: 'POC completa',
  record: 'Gravação',
  final: 'Full HD',
  ready: 'Aprovado',
  changes: 'Em ajuste',
  legacy: 'Acervo',
  planned: 'Plano local',
  scheduled: 'Agendado',
  check: 'Conferir rede',
  published: 'Publicado',
}
export const statuses = {
  planned: 'Plano local',
  scheduled: 'Agendado',
  sending: 'Em envio',
  published: 'Publicado',
  draft: 'Rascunho',
  check: 'Conferir',
  private: 'Privado',
  uncertain: 'Sem confirmação',
  failed: 'Falha no envio',
  remote_sent: 'Enviado',
  sending_remote: 'Processando',
}
export const stages = {
  script: 'Roteiro',
  short: 'POC curta',
  full: 'POC completa',
  take: 'Montagem',
  final: 'Full HD',
  legacy: 'Acervo',
}
export const jnames = {
  guided: 'Da pauta à prévia',
  sync: 'Videoteca',
  news: 'Atualizar radar',
  search: 'Busca no YouTube',
  pitch: 'Ideias para o canal',
  youtube: 'Atualizar YouTube',
  buffer: 'Conferir Buffer',
  analytics: 'Retenção do YouTube',
  connect: 'Conectar YouTube',
  critique: 'Revisão editorial',
  research: 'Pesquisa e aberturas',
  script: 'Proposta de roteiro',
  design: 'Desenho 3D',
  frames: 'Prévia do plano',
  batch: 'Novas cenas',
  qc: 'Conferência técnica',
  guide: 'Guia de gravação',
  short: 'POC curta',
  full: 'POC completa',
  take: 'Montagem',
  final: 'Full HD',
  dist: 'Cópia para redes',
  send: 'Envio',
  backup: 'Cópia de segurança',
  gallery: 'Guardar na videoteca',
}
export const states = {
  queued: 'Na fila',
  running: 'Em andamento',
  cancelling: 'Cancelando',
  cancelled: 'Cancelada',
  interrupted: 'Interrompida',
  done: 'Pronta',
  error: 'Falhou',
}
export const inQueue = (j: Any) => ['queued', 'running', 'cancelling'].includes(j.state)
export const posting = ['ready', 'planned', 'scheduled', 'check', 'published']
export const actionTab = (e: Any) =>
  e.stage === 'idea' || e.stage === 'script'
    ? 'roteiro'
    : posting.includes(e.stage)
      ? e.stage === 'published'
        ? 'resultado'
        : 'publicar'
      : 'revisao'
export const shortTitle = (t: string) => (t || '').replace(/ ?• (Dra\. Rafaela|Manual de Ser Humano).*$/i, '')
export const titleParts = (t: string) => {
  let a = shortTitle(t).split(' • ')
  return { name: a[0], subtitle: a.slice(1).join(' · ') }
}
export const jobData = (e: Any) => ({ edition: e.id, rev: e.rev })
export function Net({ name, label = false, size = 17 }: Any) {
  return (
    <span className={'net ' + name} title={nets[name]} aria-label={nets[name]}>
      {name === 'instagram' ? (
        <Instagram size={size} />
      ) : name === 'youtube' ? (
        <Youtube size={size + 1} />
      ) : (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M14.15 2h3.45a5.53 5.53 0 0 0 5.1 5.41v3.5a9.73 9.73 0 0 1-5.12-1.6v7.01a6.77 6.77 0 1 1-6.81-6.79c.4 0 .72.04 1.05.1v3.76a3.1 3.1 0 1 0 2.33 2.97z" />
        </svg>
      )}
      {label && nets[name]}
    </span>
  )
}
export function Badge({ value, text: label, tone = '' }: Any) {
  return (
    <span className={'badge b-' + (tone || value)}>
      {label || phases[value] || statuses[value] || states[value] || value}
    </span>
  )
}
export function Art({ v, cls = '', play = false, time = false, cover = false }: Any) {
  const [err, set] = useState(false)
  const src = v?.id && (cover && v.files?.cover ? 'cover' : v.thumb)
  return (
    <span className={'art ' + cls}>
      {src && !err ? (
        <img loading="lazy" alt="" onError={() => set(true)} src={asset(v.id, src)} />
      ) : v?.available && !err ? (
        <video muted playsInline preload="metadata" src={asset(v.id) + '#t=0.42'} onError={() => set(true)} />
      ) : (
        <Clapperboard size={26} />
      )}
      {play && (
        <span className="playcircle">
          <Play size={18} fill="currentColor" />
        </span>
      )}
      {time && v?.duration && <span className="dur">{elapsed(v.duration)}</span>}
    </span>
  )
}
export function Ext({ href, children, cls = 'textlink' }: Any) {
  return /^https:\/\/[^\s]+$/i.test(href || '') ? (
    <a target="_blank" rel="noopener noreferrer" href={href} className={cls}>
      {children}
      <ArrowUpRight size={14} />
    </a>
  ) : null
}
export function Btn({ icon: Icon, children, tone = '', small = false, cls = '', busy = false, ...rest }: Any) {
  return (
    <button
      type="button"
      {...rest}
      className={['btn', tone, small ? 'sm' : '', !children ? 'iconbtn' : '', cls].join(' ')}
      disabled={busy || rest.disabled}
      aria-label={rest['aria-label'] || rest.title}
    >
      {busy ? <LoaderCircle className="spin" size={16} /> : Icon ? <Icon size={small ? 15 : 17} /> : null}
      {children}
    </button>
  )
}
export function Field({ label, help, children, cls = '' }: Any) {
  return (
    <label className={'field ' + cls}>
      <span>{label}</span>
      {children}
      {help && <small>{help}</small>}
    </label>
  )
}
export function Toggle({ value, setValue, children, disabled = false }: Any) {
  return (
    <label className="toggle">
      <input type="checkbox" disabled={disabled} checked={!!value} onChange={(e) => setValue(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}
export function Seg({ opts, value, setValue, cls = '' }: Any) {
  return (
    <div className={'seg ' + cls}>
      {opts.map(([k, v, I]) => (
        <button
          type="button"
          title={typeof v === 'string' ? v : ''}
          key={k}
          className={value === k ? 'sel' : ''}
          aria-pressed={value === k}
          onClick={() => setValue(k)}
        >
          {I && <I size={16} />}
          <span>{v}</span>
        </button>
      ))}
    </div>
  )
}
export function Feedback({ children, kind = 'info' }: Any) {
  return (
    <div className={'notice ' + kind}>
      {kind === 'warn' ? <TriangleAlert /> : kind === 'good' ? <Check /> : <Info />}
      <div>{children}</div>
    </div>
  )
}
export function Empty({ icon: I = FolderOpen, title, children, act }: Any) {
  return (
    <div className="empty">
      <I size={31} />
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {act}
    </div>
  )
}
export function Loading({ error }: Any) {
  return error ? (
    <Feedback kind="warn">{error}</Feedback>
  ) : (
    <div className="loading">
      <LoaderCircle size={20} className="spin" />
      Carregando…
    </div>
  )
}
export function Dialog({ title, subtitle, close, children, foot, large = false, cls = '' }: Any) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    let el = ref.current!
    el.showModal()
    document.body.classList.add('modal-open')
    return () => {
      el.close()
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open')
    }
  }, [])
  return (
    <dialog
      className={(large ? 'large ' : '') + cls}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current && e.clientX && e.clientY) {
          const b = ref.current!.getBoundingClientRect()
          if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close()
        }
      }}
    >
      <div className="dlg-top">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <Btn icon={X} title="Fechar" tone="quiet" onClick={close} />
      </div>
      <div className="dlg-body">{children}</div>
      {foot && <div className="dlg-foot">{foot}</div>}
    </dialog>
  )
}
export function Confirm({ title, text, ok = 'Confirmar', onOK, close, danger = false }: Any) {
  const [busy, set] = useState(false)
  const [error, fail] = useState('')
  return (
    <Dialog
      title={title}
      close={close}
      foot={
        <>
          <Btn onClick={close}>Voltar</Btn>
          <Btn
            tone={danger ? 'danger' : 'main'}
            busy={busy}
            onClick={async () => {
              set(true)
              try {
                let r = await onOK()
                if (r !== false) close()
              } catch (e) {
                fail(e.message)
              } finally {
                set(false)
              }
            }}
          >
            {ok}
          </Btn>
        </>
      }
    >
      <div>{text}</div>
      {error && <Feedback kind="warn">{error}</Feedback>}
    </Dialog>
  )
}
export function Header({ title, note, children }: Any) {
  return (
    <header className="pagehead">
      <div>
        <h1>{title}</h1>
        {note && <p>{note}</p>}
      </div>
      <div className="row">{children}</div>
    </header>
  )
}
export function Copy({ value, label = 'Copiar' }: Any) {
  const { toast } = useStudio()
  return (
    <Btn
      small
      icon={CopyIcon}
      disabled={!value}
      onClick={() =>
        navigator.clipboard
          .writeText(value)
          .then(() => toast('Copiado.'))
          .catch(() => toast('Selecione o texto e use ⌘ C.', true))
      }
    >
      {label}
    </Btn>
  )
}
export function Progress({ j }: Any) {
  return (
    <div className="progress">
      <div style={{ width: Math.max(3, j.progress) + '%' }} />
    </div>
  )
}
export function Model({ value, setValue }: Any) {
  return (
    <Field label="Modelo do Codex CLI">
      <select value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="luna">Luna · econômico</option>
        <option value="sol">Sol · revisão detalhada</option>
      </select>
    </Field>
  )
}
export function linkCsv(text: string, name: string) {
  const x = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8;' }),
    href = URL.createObjectURL(x),
    a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(href), 2000)
}
export function csvCell(v: any) {
  return '"' + (v == null ? '' : String(v)).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"'
}
export function Search({ value, setValue, hint = 'Pesquisar', icon: Icon }: Any) {
  return (
    <label className="searchbox">
      {Icon && <Icon size={17} />}
      <input
        type="search"
        aria-label={hint}
        placeholder={hint}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </label>
  )
}
export function NavTabs({ tabs, value, on }: Any) {
  return (
    <nav className="tabs">
      {tabs.map(([k, label, I, n]) => (
        <button key={k} className={k === value ? 'active' : ''} onClick={() => on(k)}>
          {I && <I size={16} />}
          {label}
          {n > 0 && <i>{n}</i>}
        </button>
      ))}
    </nav>
  )
}
