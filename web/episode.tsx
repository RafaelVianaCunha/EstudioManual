import React, { useState, useEffect, useRef } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownToLine,
  ArrowLeft,
  ChevronRight,
  CheckCheck,
  Check,
  Video,
  ClipboardCheck,
  MessageSquarePlus,
  Pencil,
  CopyPlus,
  FolderOpen,
  FolderUp,
  FileText,
  History,
  Share2,
  Clapperboard,
  NotebookText,
  BarChart3,
  LineChart,
  BookOpen,
  MonitorPlay,
  TriangleAlert,
  VolumeX,
  Volume2,
  RotateCcw,
  ScanLine,
  Scan,
  Upload,
  Plus,
  Clock,
  Eye,
  Layers,
  ChevronDown,
  CheckCircle2,
  Package,
  Mic2,
  Image as ImageIcon,
  Play,
  PlayCircle,
  Download,
  Archive,
  RefreshCcw,
  MoreHorizontal,
  Activity,
  ScanEye,
  FileCheck2,
  ChartNoAxesCombined,
  Camera,
  Save,
  Link,
  ArrowUpFromLine,
  ClipboardPenLine,
  MessageCircle,
  SkipBack,
  SkipForward,
} from 'lucide-react'
import {
  useStudio,
  api,
  useData,
  Btn,
  Field,
  NavTabs,
  Toggle,
  Art,
  Seg,
  Copy,
  Feedback,
  Loading,
  Dialog,
  Confirm,
  Empty,
  Badge,
  Progress,
  Ext,
  jobData,
  accounts,
  handles,
  phases,
  statuses,
  stages,
  shortTitle,
  asset,
  go,
  video,
  urlVideo,
  fullDate,
  elapsed,
  sec,
  num,
  actionTab,
  jnames,
} from './common'
import { Writer } from './writer'
import { Publishing, Authorization } from './publishing'
import { EpisodeResults } from './results'

export function Episode({ id, tab, target }: any) {
  const { revision, index, open, active, act, run, task, toast, account, setAccount } = useStudio()
  const [data, reload, error] = useData('edition/' + id, revision)
  const [pop, modal] = useState<any>('')
  const [auth, authorize] = useState<any>()
  const [vid, choose] = useState(''),
    [jump, to] = useState<any>(null)
  const e = data?.edition
  const playing = data?.versions.find((v) => v.id === vid) || data?.current
  const job = active.find((j) => j.edition === id)
  useEffect(() => {
    if (data && account !== 'all' && account !== data.edition.account) setAccount(data.edition.account)
  }, [data?.edition.id])
  useEffect(() => {
    if (data?.current?.id) {
      choose(data.current.id)
    }
  }, [data?.current?.id])
  useEffect(() => {
    if (tab === 'revisao' && target && /^\d+(\.\d+)?$/.test(target)) to({ t: +target })
  }, [target, tab])
  if (!data) return <Loading error={error} />
  const props = jobData(e)
  const next = (v: string, t?: number) => {
    choose(v)
    if (tab !== 'revisao') go(video(id))
    to(t != null ? { t } : null)
  }
  const reviewCount = data.comments.filter((c) => !c.resolved).length
  const tabs = [
    ['revisao', 'Revisão', MonitorPlay, reviewCount],
    ['roteiro', 'Roteiro e cenas', ClipboardPenLine],
    ['publicar', 'Publicação', Share2],
    ['resultado', 'Resultados', ChartNoAxesCombined],
    ['historico', 'Histórico', History],
  ]
  const targets = data.siblings
  const close = () => modal('')
  const make = async (kind: string) => {
    if (kind === 'final' && data.nicolas && !data.nicolas.existing) {
      const r = await run('challenge', { kind, ...props })
      if (r) authorize(r)
    } else if (kind === 'final') modal('final')
    else await task(kind, props)
  }
  const view = e.format === 'vertical' ? 'Vertical · 9∶16' : 'Horizontal · 16∶9'
  const copy = () => open('fork', { e })
  return (
    <>
      <header className="epHead">
        <div className="grow">
          <div className="row subhead">
            <Badge value={e.stage} />
            <span>{view}</span>
            <span>{elapsed(e.target)}</span>
            {e.label && <span>{e.label}</span>}
            {e.owner && <span>{e.owner}</span>}
            {e.due && <span>Prazo em {fullDate(e.due)}</span>}
          </div>
          <h1>{shortTitle(e.title)}</h1>
        </div>
        <div className="row epActions">
          <Btn icon={Pencil} onClick={() => open('edit', { e })} title="Editar pauta" small>
            Editar
          </Btn>
          <Btn small icon={CopyPlus} onClick={copy}>
            Outra edição
          </Btn>
          <Btn title="Arquivos e ações" small icon={MoreHorizontal} onClick={() => modal('menu')} />
        </div>
      </header>
      {targets.length > 1 && (
        <div className="editions">
          {targets.map((x) => (
            <a key={x.id} className={x.id === id ? 'active' : ''} href={urlVideo(x.id, tab)}>
              {x.label || (x.format === 'vertical' ? 'Vertical' : 'Horizontal')}
              {x.label && ' · ' + (x.format === 'vertical' ? '9∶16' : '16∶9')}
            </a>
          ))}
        </div>
      )}
      {!!e.archived && (
        <Feedback kind="warn">Esta produção está arquivada. Você pode reativá-la em Ajustes.</Feedback>
      )}
      <NavTabs value={tab} on={(v) => go(video(id, v))} tabs={tabs} />
      {job && (
        <a href="#tarefas" className="jobstrip">
          <div className="row between">
            <strong>{jnames[job.kind]}</strong>
            <span>{job.message}</span>
            <span>{Math.round(job.progress)}%</span>
          </div>
          <Progress j={job} />
        </a>
      )}
      <div className="tabcontent">
        {tab === 'roteiro' ? (
          <Writer data={data} job={job} copy={copy} reload={reload} make={make} />
        ) : tab === 'publicar' ? (
          <Publishing data={data} job={job} authorize={authorize} />
        ) : tab === 'resultado' ? (
          <EpisodeResults data={data} view={next} />
        ) : tab === 'historico' ? (
          <HistoryView data={data} view={next} />
        ) : (
          <>
            <Steps data={data} />
            {playing ? (
              <ReviewScreen key={playing.id} {...{ data, playing, job, jump, make, choose: next, copy, modal }} />
            ) : (
              <section className="stack no-video">
                {data.current === null && data.versions.length > 0 && (
                  <Feedback>
                    Uma versão do roteiro está em revisão. Para consultar vídeos anteriores, abra o histórico.
                  </Feedback>
                )}
                {e.script ? (
                  <div className="line2">
                    <div className="panel stack">
                      <h2>Roteiro</h2>
                      <p>{data.doc.promise || e.title}</p>
                      <div className="quote">{data.doc.shots[0]?.text || 'O roteiro ainda não tem falas.'}</div>
                      <a className="btn" href={urlVideo(e.id, 'roteiro')}>
                        Ver roteiro, fontes e planos <ArrowRight size={16} />
                      </a>
                    </div>
                    <Decide data={data} make={make} job={job} copy={copy} />
                  </div>
                ) : (
                  <div className="panel">
                    <Empty
                      title="Comece pelo roteiro"
                      icon={FileText}
                      act={
                        <a className="btn main" href={urlVideo(e.id, 'roteiro')}>
                          Abrir o roteiro <ArrowRight size={16} />
                        </a>
                      }
                    >
                      Você pode pesquisar fontes e ganchos, colar a narração ou escrever cena por cena.
                    </Empty>
                  </div>
                )}
                {data.versions.length > 0 && <Versions data={data} view={next} />}
              </section>
            )}
          </>
        )}
      </div>
      {pop === 'menu' && (
        <Dialog close={close} title="Arquivos e ações">
          {playing && (
            <>
              <Btn icon={FolderOpen} onClick={() => run('show', { what: 'video', version: playing.id })}>
                Mostrar no Finder
              </Btn>
              <a className="btn" href={asset(playing.id) + '?baixar'}>
                <Download size={16} />
                Baixar vídeo desta versão
              </a>
            </>
          )}
          {!e.catalog && !data.posts.some((p) => p.state !== 'planned') && (
            <Btn icon={Upload} onClick={() => modal('import')}>
              Anexar vídeo produzido fora do Estúdio
            </Btn>
          )}
          <Btn
            icon={CopyPlus}
            onClick={() => {
              close()
              copy()
            }}
          >
            Criar outra versão de trabalho
          </Btn>
          <Btn icon={Archive} tone="warn" onClick={() => modal('archive')}>
            Arquivar a pauta e suas edições
          </Btn>
        </Dialog>
      )}
      {pop === 'archive' && (
        <Confirm
          close={close}
          title="Arquivar esta pauta?"
          text="A produção e seus formatos sairão da fila de trabalho. Os arquivos e o histórico continuam disponíveis ao reativar a pauta em Ajustes."
          ok="Arquivar"
          onOK={async () => {
            await act('archive', props)
            go('producao')
          }}
        />
      )}
      {pop === 'import' && <ImportVideo data={data} close={close} />}
      {pop === 'final' && (
        <Confirm
          close={close}
          title="Gerar o mestre Full HD?"
          text={
            <div className="stack">
              <p>
                Será gerada uma nova versão de {e.title}, em{' '}
                {e.format === 'vertical' ? '1080 × 1920' : '1920 × 1080'} a 30 fps.
              </p>
              <Feedback kind="good">
                {e.account === 'manual'
                  ? 'A narração do Nicolas já existe e será reutilizada sem nova compra.'
                  : 'A montagem usará a tomada selecionada e a voz original, sem dublagem.'}
              </Feedback>
            </div>
          }
          ok="Gerar Full HD"
          onOK={() => act('job', { kind: 'final', ...props })}
        />
      )}
      {auth && <Authorization info={auth} close={() => authorize(null)} />}
    </>
  )
}

function Steps({ data }) {
  const e = data.edition
  const all = [
    ['idea', 'Pauta'],
    ['script', 'Roteiro'],
    ['short', 'POC curta'],
    ['full', 'POC completa'],
    ...(e.account === 'rafaela' ? [['record', 'Gravação']] : []),
    ['final', 'Full HD'],
    ['post', 'Publicação'],
    ['results', 'Análise'],
  ]
  const k = e.stage === 'changes' ? data.current?.kind || 'script' : e.stage
  const now = ['ready', 'planned', 'scheduled', 'check'].includes(k)
    ? 'post'
    : k === 'published'
      ? 'results'
      : k === 'take'
        ? 'record'
        : k === 'legacy'
          ? 'final'
          : k
  const ix = all.findIndex((v) => v[0] === now)
  return (
    <div className="steps">
      {all.map(([k, label], i) => (
        <span key={k} className={i === ix ? 'here' : i < ix ? 'past' : ''}>
          <i>{i + 1}</i>
          {label}
        </span>
      ))}
    </div>
  )
}
const modeList = [
  ['video', 'Vídeo'],
  ['start', 'Abertura'],
  ['loop', 'Emenda'],
  ['cover', 'Capa'],
  ['sheet', 'Quadros'],
]
const fileNames = {
  cover: 'Capa',
  cc: 'Legendas SRT',
  script: 'Narração',
  caption: 'Texto da postagem',
  timeline: 'Tempos das falas',
  voice: 'Voz',
  plan: 'Planos 3D',
  guide: 'Guia',
  qa: 'Relatório',
  project: 'Direção e fontes',
  sheet: 'Quadros',
  dist: 'Redes · acervo',
  start: 'Abertura',
  loop: 'Emenda',
}
export function Files({ v }: { v: any }) {
  return (
    <div className="fileGrid">
      <a className="btn sm" href={asset(v.id) + '?baixar'}>
        <Download size={14} />
        Vídeo
      </a>
      {Object.entries(fileNames)
        .filter(([k]) => v.files?.[k])
        .map(([k, n]) => (
          <a key={k} className="btn sm" href={asset(v.id, k) + '?baixar'}>
            <Download size={14} />
            {n}
          </a>
        ))}
    </div>
  )
}
function ReviewScreen({ data, playing: v, job, jump, make, choose, copy, modal }) {
  const e = data.edition
  const ref = useRef<HTMLVideoElement>(null),
    wrap = useRef<HTMLDivElement>(null),
    note = useRef<HTMLTextAreaElement>(null)
  const { run, task } = useStudio()
  const [t, time] = useState(0),
    [mode, setMode] = useState('video'),
    [muted, mute] = useState(false)
  const [text, setText] = useState(''),
    [at, mark] = useState<any>(null),
    [show, focus] = useState('decision')
  const isCurrent = data.current?.id === v.id
  const comments = data.comments.filter((n) => n.item === v.id)
  const qa = v.qa || {}
  const [image, lightbox] = useState(false)
  const position = useRef<number | null>(null)
  const seek = (n: number, scroll = true) => {
    if (n == null) return
    position.current = Math.max(0, n)
    if (mode !== 'video') {
      setMode('video')
    } else if (ref.current) {
      ref.current.pause()
      ref.current.currentTime = position.current
      time(position.current)
      position.current = null
    }
    if (scroll) wrap.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
  useEffect(() => {
    if (jump) {
      position.current = jump.t
      seek(jump.t)
    }
  }, [jump])
  const src = asset(v.id, mode)
  const picture = ['cover', 'sheet'].includes(mode)
  const enterNote = () => {
    ref.current?.pause()
    mark(mode === 'video' ? ref.current?.currentTime || 0 : null)
    focus('notes')
    setTimeout(() => note.current?.focus(), 120)
  }
  const add = async () => {
    const r = await run('note', { ...jobData(e), item: v.id, sec: at, text })
    if (r) {
      setText('')
      mark(null)
    }
  }
  const qCount = qa.issues?.length || 0
  const jumpIssue = (n: any) => {
    if (n != null) seek(n)
  }
  const modes = modeList.filter(([m]) => m === 'video' || v.files?.[m])
  return (
    <div className={'reviewGrid ' + (e.format === 'horizontal' ? 'horizontal' : '')}>
      <div className="leftwatch" ref={wrap}>
        <div className="viewtop">
          <select aria-label="Versão para assistir" value={v.id} onChange={(x) => choose(x.target.value)}>
            {data.versions.map((a) => (
              <option key={a.id} value={a.id}>
                V{a.seq} · {a.title}
                {a.id === data.current?.id ? ' · atual' : ''}
              </option>
            ))}
          </select>
          <Btn
            small
            icon={FolderOpen}
            title="Mostrar no Finder"
            onClick={() => run('show', { what: 'video', version: v.id })}
          />
        </div>
        <div className={'player ' + (picture ? 'still' : '')}>
          {v.available ? (
            picture ? (
              <button title="Ampliar" onClick={() => lightbox(true)}>
                <img src={src} alt={mode === 'cover' ? 'Capa separada' : 'Quadros amostrados'} />
                <Scan size={22} />
              </button>
            ) : (
              <video
                ref={ref}
                key={src}
                src={src}
                playsInline
                preload="auto"
                controls
                muted={muted}
                loop={mode !== 'video'}
                onLoadedMetadata={(x) => {
                  if (position.current !== null) {
                    x.currentTarget.currentTime = position.current
                    position.current = null
                  }
                }}
                onTimeUpdate={(x) => time(x.currentTarget.currentTime)}
                onVolumeChange={(x) => mute(x.currentTarget.muted)}
              />
            )
          ) : (
            <Feedback kind="warn">O arquivo não está disponível. Atualize a videoteca.</Feedback>
          )}
        </div>
        <div className="seekbar">
          <div className="row tight">
            <Btn
              small
              icon={muted ? VolumeX : Volume2}
              disabled={picture}
              title={muted ? 'Ligar som' : 'Ver sem som'}
              onClick={() => mute(!muted)}
            />
            <Btn
              small
              disabled={mode !== 'video'}
              title="Voltar um quadro"
              icon={SkipBack}
              onClick={() => seek((ref.current?.currentTime || 0) - 1 / (v.fps || 30), false)}
            />
            <span className="num">
              {elapsed(t)}
              <small>,{String(Math.floor((t % 1) * 100)).padStart(2, '0')}</small>
            </span>
            <Btn
              small
              disabled={mode !== 'video'}
              title="Avançar um quadro"
              icon={SkipForward}
              onClick={() => seek((ref.current?.currentTime || 0) + 1 / (v.fps || 30), false)}
            />
          </div>
          <Btn small icon={MessageSquarePlus} disabled={mode !== 'video'} onClick={enterNote}>
            Anotar
          </Btn>
        </div>
        {modes.length > 1 && (
          <div className="watchmodes">
            <Seg
              value={mode}
              setValue={(m) => {
                position.current = null
                time(0)
                setMode(m)
              }}
              opts={modes}
            />
          </div>
        )}
        {mode === 'loop' && <small>O último trecho emenda no primeiro para você ouvir e ver a transição.</small>}
        {mode === 'cover' && <small>A capa fica em um arquivo separado do vídeo.</small>}
      </div>
      <section className="rightwatch">
        <NavTabs
          value={show}
          on={focus}
          tabs={[
            ['decision', 'Decisão', ClipboardCheck],
            ...(v.files.timeline || v.files.cc ? [['pace', 'Ritmo', Activity]] : []),
            ['checks', 'Técnica', ScanLine, qCount],
            ['notes', 'Notas', MessageCircle, comments.filter((n) => !n.resolved).length],
            ['files', 'Arquivos', FolderOpen],
          ]}
        />
        {show === 'pace' && <Pace key={v.id} v={v} time={mode === 'video' ? t : -1} seek={seek} />}
        {show === 'decision' && (
          <div className="stack">
            {!isCurrent ? (
              <div className="panel stack">
                <h2>
                  V{v.seq} · {stages[v.kind]}
                </h2>
                <Feedback>
                  Você está assistindo a uma versão anterior. As decisões ficam registradas no histórico.
                </Feedback>
                {data.current && <Btn onClick={() => choose(data.current.id)}>Voltar à versão atual</Btn>}
              </div>
            ) : (
              <>
                {!!job && <small>{job.message}</small>}
                <div className="summaryline">
                  <strong>{stages[v.kind]}</strong>
                  <span>{v.voice}</span>
                  <span>{elapsed(v.duration)}</span>
                  <span>
                    {v.width} × {v.height}
                  </span>
                  <span>{num(v.fps, 2)} fps</span>
                </div>
                {v.notes && <small>{v.notes}</small>}
                {qa.checked ? (
                  <button
                    className={'qcstrip ' + (qa.blocked ? 'blocked' : qCount ? 'warn' : '')}
                    onClick={() => focus('checks')}
                  >
                    {qCount ? <TriangleAlert size={18} /> : <CheckCircle2 size={18} />}
                    <span>
                      <b>
                        {qCount
                          ? qCount + ' ' + (qCount === 1 ? 'trecho para revisar' : 'trechos para revisar')
                          : 'Verificação técnica concluída'}
                      </b>
                      <small>
                        {num(qa.frames)} quadros {qa.levels?.lufs != null && '· ' + num(qa.levels.lufs) + ' LUFS'}
                      </small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <Btn
                    icon={ScanLine}
                    busy={job?.kind === 'qc'}
                    onClick={() => task('qc', { ...jobData(e), version: v.id })}
                  >
                    Conferir o arquivo
                  </Btn>
                )}
                {comments.some((n) => !n.resolved) && (
                  <button className="inlineLink" onClick={() => focus('notes')}>
                    Revisar observações abertas <ArrowRight size={14} />
                  </button>
                )}
                <Decide data={data} make={make} job={job} copy={copy} />
                {v.kind === 'full' && e.account === 'rafaela' && data.approved && (
                  <Recorder data={data} make={make} job={job} />
                )}
                {v.kind === 'take' && <Recorder data={data} make={make} job={job} />}
                {!!data.doc.hypothesis && (
                  <div className="panel stacksm">
                    <h3>O que estamos testando</h3>
                    <p>{data.doc.hypothesis}</p>
                  </div>
                )}
                {data.doc.sources?.length > 0 && (
                  <details className="details">
                    <summary>{data.doc.sources.length} fontes no roteiro</summary>
                    <div className="stack">
                      {data.doc.sources.map((s, i) => (
                        <div key={i} className="stacksm">
                          <p>{s.note}</p>
                          <Ext href={s.url}>Conferir fonte {i + 1}</Ext>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
                {data.status && (
                  <details className="details">
                    <summary>Notas do projeto original</summary>
                    <p className="pre">{data.status}</p>
                  </details>
                )}
              </>
            )}
          </div>
        )}
        {show === 'checks' && (
          <div className="panel stack">
            <div className="headingrow">
              <h2>Conferência técnica</h2>
              <Btn
                small
                icon={RefreshCcw}
                busy={job?.kind === 'qc'}
                onClick={() => task('qc', { ...jobData(e), version: v.id })}
              >
                {qa.checked ? 'Refazer' : 'Verificar agora'}
              </Btn>
            </div>
            {!qa.checked ? (
              <Feedback>O teste decodifica a imagem e verifica som, resolução, fluidez e bordas.</Feedback>
            ) : (
              <>
                <div className="meters">
                  {[
                    [num(qa.frames), 'quadros'],
                    [num(v.fps, 2), 'fps'],
                    [num(qa.levels?.lufs), 'LUFS'],
                    [num(qa.levels?.peak), 'dBTP'],
                  ].map(([a, b]) => (
                    <div key={b}>
                      <strong>{a}</strong>
                      <small>{b}</small>
                    </div>
                  ))}
                </div>
                <small>
                  {v.width} × {v.height} · {v.meta.codec?.toUpperCase()} · {v.meta.audio?.toUpperCase()} ·{' '}
                  {v.meta.sampleRate / 1000} kHz · {v.meta.channels} canais
                </small>
                {!qCount ? (
                  <Feedback kind="good">
                    Sem alertas técnicos. Confira a narrativa e a imagem do vídeo inteiro.
                  </Feedback>
                ) : (
                  <>
                    <small>Clique no tempo para ver o trecho. Um aviso pode ser uma pausa intencional.</small>
                    {qa.issues.map((q, i) => (
                      <button key={i} className="issue" onClick={() => jumpIssue(q.at)}>
                        <span className={q.level === 'block' ? 'high' : ''}>
                          {q.at != null ? sec(q.at) : q.level === 'block' ? 'Bloqueio' : 'Arquivo'}
                        </span>
                        <div>
                          {q.label}
                          {q.end != null && <small> Até {sec(q.end)}</small>}
                        </div>
                        {q.at != null && <PlayCircle size={17} />}
                      </button>
                    ))}
                  </>
                )}
                {v.files.sheet && (
                  <button
                    className="qaSheet"
                    onClick={() => {
                      setMode('sheet')
                      lightbox(true)
                    }}
                  >
                    <img src={asset(v.id, 'sheet')} alt="Quadros do vídeo" />
                  </button>
                )}
                <small>
                  Medido em {fullDate(qa.checked)} · arquivo {v.hash}
                </small>
              </>
            )}
          </div>
        )}
        {show === 'notes' && (
          <div className="panel stack">
            <h2>Notas da versão {v.seq}</h2>
            <Field label={at != null ? 'Observação em ' + sec(at) : 'Observação geral'}>
              <textarea
                rows={3}
                ref={note}
                placeholder="O que você gostaria de ajustar?"
                value={text}
                onChange={(x) => setText(x.target.value)}
              />
            </Field>
            <div className="row between">
              <Btn
                small
                icon={Clock}
                disabled={mode !== 'video' && at == null}
                onClick={() => (at != null ? mark(null) : enterNote())}
              >
                {at != null ? 'Remover tempo' : 'Marcar este segundo'}
              </Btn>
              <Btn small tone="main" icon={Plus} onClick={add} disabled={!text.trim()}>
                Salvar nota
              </Btn>
            </div>
            {isCurrent && data.approved && (
              <Feedback kind="warn">
                Uma nova observação reabre a revisão e invalida planos locais desta versão.
              </Feedback>
            )}
            {comments.map((n) => (
              <div className={'note ' + (n.resolved ? 'resolved' : '')} key={n.id}>
                <div className="row between">
                  {n.sec != null ? (
                    <button onClick={() => seek(n.sec)} className="inlineLink">
                      <PlayCircle size={16} />
                      {sec(n.sec)}
                    </button>
                  ) : (
                    <small>Geral</small>
                  )}
                  <small>{fullDate(n.created)}</small>
                </div>
                <p className="pre">{n.text}</p>
                <Btn
                  small
                  icon={n.resolved ? RotateCcw : Check}
                  onClick={() => run('resolve', { ...jobData(e), id: n.id })}
                >
                  {n.resolved ? 'Reabrir' : 'Marcar como resolvida'}
                </Btn>
              </div>
            ))}
            {!comments.length && (
              <small>Pause o vídeo no detalhe que precisa mudar e marque o segundo exato.</small>
            )}
          </div>
        )}
        {show === 'files' && (
          <div className="panel stack">
            <h2>Arquivos da versão {v.seq}</h2>
            <div className="pre">{v.filename}</div>
            <small>
              {v.origin} · {fullDate(v.created)} · {v.hash}
            </small>
            <Files v={v} />
            <Btn icon={FolderOpen} onClick={() => run('show', { what: 'video', version: v.id })}>
              Mostrar no Finder
            </Btn>
            {isCurrent && data.approved && e.canRegister && (
              <Btn icon={Archive} onClick={() => task('gallery', { ...jobData(e), version: v.id })}>
                {e.catalog ? 'Atualizar vídeo na videoteca' : 'Guardar na videoteca original'}
              </Btn>
            )}
            {!e.catalog && !data.posts.length && (
              <Btn icon={Upload} onClick={() => modal('import')}>
                Importar outra versão
              </Btn>
            )}
          </div>
        )}
        <Versions data={data} view={choose} selected={v.id} />
      </section>
      {image && (
        <Dialog large title={mode === 'cover' ? 'Capa' : 'Quadros do vídeo'} close={() => lightbox(false)}>
          <img className="lightbox" src={src} alt="Imagem ampliada" />
        </Dialog>
      )}
    </div>
  )
}

export function Decide({ data, make, job, copy }: any) {
  const { act, task } = useStudio()
  const { edition: e, current: v, approved, checks, analysis } = data
  const [checked, set] = useState<any>({}),
    [text, write] = useState(''),
    [err, fail] = useState(''),
    [busy, wait] = useState(false),
    [changes, ask] = useState(false)
  const item = e.current || e.script
  useEffect(() => {
    set({})
    write('')
    fail('')
    ask(false)
  }, [item, approved])
  const send = async (decision) => {
    wait(true)
    fail('')
    try {
      await act('review', { ...jobData(e), item, decision, text, checks: checked })
      write('')
      ask(false)
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  const revision = data.reviews.find((r) => r.item === item)
  const isPosted = data.posts.some((p) => !['cancelled', 'planned', 'superseded'].includes(p.state))
  const block =
    !!v?.qa?.blocked ||
    (!v && analysis.blocked && !analysis.openingReady) ||
    data.comments.some((n) => n.item === item && !n.resolved)
  const legacy = e.origin === 'catalog' && v?.origin !== 'Estúdio'
  const missing = legacy && (!e.script || analysis.blocked)
  if (isPosted)
    return (
      <div className="panel stack">
        <h2>Distribuição registrada</h2>
        <p>O arquivo fica preservado junto dos seus recibos. Abra outra edição para testar uma mudança.</p>
        {data.posts.map((p) => (
          <a href={urlVideo(e.id, 'publicar')} className="row between" key={p.id}>
            <b>{p.network === 'tiktok' ? 'TikTok' : p.network === 'youtube' ? 'YouTube' : 'Instagram'}</b>
            <Badge value={p.status} />
          </a>
        ))}
        <div className="row">
          <a className="btn ink" href={urlVideo(e.id, e.stage === 'published' ? 'resultado' : 'publicar')}>
            {e.stage === 'published' ? 'Ver resultados' : 'Conferir as redes'}
            <ArrowRight size={15} />
          </a>
          <Btn icon={CopyPlus} onClick={copy}>
            Outra edição
          </Btn>
        </div>
      </div>
    )
  return (
    <div className="panel stack">
      <div className="row between">
        <h2>
          {changes
            ? 'Solicitar ajustes'
            : approved
              ? 'Versão aprovada'
              : revision?.decision === 'changes'
                ? 'Revisar ajustes'
                : v
                  ? 'Decisão editorial'
                  : 'Revisão do roteiro'}
        </h2>
        {approved && !changes && <CheckCircle2 className="goodtext" size={22} />}
      </div>
      {revision?.text && <p className="pre">{revision.text}</p>}
      {approved && !changes ? (
        <>
          {e.action && e.action !== 'take' ? (
            <>
              {missing ? (
                <>
                  <Feedback kind="warn">
                    Esta versão antiga precisa de direção de cena ou roteiro antes de renderizar. Trabalhe em uma
                    cópia.
                  </Feedback>
                  <Btn icon={CopyPlus} onClick={copy}>
                    Preparar revisão
                  </Btn>
                </>
              ) : e.action === 'full' && analysis.blocked ? (
                <>
                  <Feedback kind="warn">
                    A abertura já foi aprovada. Complete os planos do restante do vídeo para produzir a POC
                    completa.
                  </Feedback>
                  <a className="btn ink" href={urlVideo(e.id, 'roteiro')}>
                    Completar o roteiro <ArrowRight size={16} />
                  </a>
                </>
              ) : (
                <>
                  {e.action === 'final' && e.account === 'manual' && (
                    <p>
                      {data.nicolas?.existing
                        ? 'Nicolas · gravação já disponível.'
                        : 'Nicolas · ' +
                          num(data.nicolas?.characters) +
                          ' caracteres. A próxima tela pede autorização de uso dos créditos.'}
                    </p>
                  )}
                  <Btn tone="main" busy={!!job} icon={Clapperboard} onClick={() => make(e.action)}>
                    {e.action === 'short'
                      ? e.reuseTrial
                        ? 'Usar a prévia como POC curta'
                        : 'Gerar POC curta com Faber'
                      : e.action === 'full'
                        ? 'Gerar POC completa com Faber'
                        : e.action === 'final' && e.account === 'manual' && !data.nicolas?.existing
                          ? 'Revisar uso de créditos'
                          : 'Gerar Full HD'}
                  </Btn>
                  {e.action === 'short' && e.reuseTrial && (
                    <>
                      <small>
                        A abertura é a mesma da amostra. Vou conferir os arquivos e guardar uma cópia para sua
                        revisão.
                      </small>
                      <Btn
                        tone="quiet"
                        disabled={!!job}
                        onClick={() => task('short', { ...jobData(e), rerender: true })}
                      >
                        Renderizar do zero com Faber
                      </Btn>
                    </>
                  )}
                </>
              )}
            </>
          ) : e.action === 'take' ? (
            <p>Prepare a guia, grave a apresentadora e revise a montagem antes de finalizar.</p>
          ) : (
            <a className="btn main" href={urlVideo(e.id, 'publicar')}>
              Planejar publicação <ArrowRight size={16} />
            </a>
          )}
          <button className="textlink" onClick={() => ask(true)}>
            Pedir um novo ajuste
          </button>
        </>
      ) : (
        <>
          {!changes && (
            <>
              {Object.entries(checks).map(([k, v]) => (
                <Toggle key={k} value={checked[k]} setValue={(x) => set({ ...checked, [k]: x })}>
                  {v}
                </Toggle>
              ))}
              {block && <Feedback kind="warn">Resolva os bloqueios e observações pendentes primeiro.</Feedback>}
              {v && ['legacy', 'final'].includes(v.kind) && !v.qa?.checked && (
                <Btn
                  icon={ScanLine}
                  busy={job?.kind === 'qc'}
                  onClick={() => task('qc', { ...jobData(e), version: v.id })}
                >
                  Rodar verificação obrigatória
                </Btn>
              )}
              {data.draft && (
                <Feedback kind="warn">Salve ou descarte o rascunho para decidir sobre esta versão.</Feedback>
              )}
            </>
          )}
          <Field label={changes ? 'O que precisa mudar?' : 'Comentário de revisão · opcional'}>
            <textarea
              rows={2}
              value={text}
              onChange={(x) => write(x.target.value)}
              placeholder={
                changes ? 'Ex. A fala começa depois do corte.' : 'O que funcionou ou deve ser preservado?'
              }
            />
          </Field>
          <div className="row">
            {changes ? (
              <>
                <Btn onClick={() => ask(false)}>Voltar</Btn>
                <Btn busy={busy} disabled={text.trim().length < 3} tone="ink" onClick={() => send('changes')}>
                  Registrar ajustes
                </Btn>
              </>
            ) : (
              <>
                <Btn
                  tone="main"
                  busy={busy}
                  disabled={!!block || !!data.draft || !Object.keys(checks).every((k) => checked[k])}
                  icon={Check}
                  onClick={() => send('approved')}
                >
                  Aprovar {v ? (stages[v.kind] === 'Full HD' ? 'Full HD' : 'versão') : 'roteiro'}
                </Btn>
                <Btn onClick={() => ask(true)}>Pedir ajustes</Btn>
              </>
            )}
          </div>
          {revision?.decision === 'changes' &&
            !changes &&
            (legacy ? (
              <Btn icon={CopyPlus} onClick={copy}>
                Trabalhar em outra edição
              </Btn>
            ) : (
              <a className="btn" href={urlVideo(e.id, 'roteiro')}>
                Editar o roteiro e as cenas
              </a>
            ))}
        </>
      )}
      {err && <Feedback kind="warn">{err}</Feedback>}
    </div>
  )
}

function Versions({ data, view, selected }: any) {
  return (
    <div className="panel stacksm">
      <h3>Versões do vídeo</h3>
      {data.versions.map((v) => {
        const r = data.reviews.find((r) => r.item === v.id)
        return (
          <button key={v.id} onClick={() => view(v.id)} className={'vrow ' + (v.id === selected ? 'active' : '')}>
            <Art v={v} />
            <span>
              <b>
                V{v.seq} · {v.title}
              </b>
              <small>
                {fullDate(v.created)} · {v.voice} · {elapsed(v.duration)}
              </small>
            </span>
            {r ? (
              <Badge value={r.decision} text={r.decision === 'approved' ? 'Aprovada' : 'Ajustes'} />
            ) : v.id === data.edition.current ? (
              <Badge value="atual" text="Atual" />
            ) : (
              <ChevronRight size={15} />
            )}
          </button>
        )
      })}
    </div>
  )
}
function HistoryView({ data, view }) {
  const [selected, select] = useState('')
  const [doc, , err] = useData(selected ? 'script/' + selected : '')
  return (
    <div className="halves">
      <div className="stack">
        {data.versions.length > 0 && <Versions data={data} view={view} />}
        <div className="panel stacksm">
          <h3>Roteiros guardados</h3>
          {data.scripts.map((s) => (
            <button className="vrow" key={s.id} onClick={() => select(s.id)}>
              <FileText size={18} />
              <span>
                <b>
                  R{s.seq} · {s.origin}
                </b>
                <small>
                  {fullDate(s.created)} · {s.hash.slice(0, 10)}
                </small>
              </span>
              <ChevronRight size={15} />
            </button>
          ))}
          {!data.scripts.length && <small>Nenhum roteiro salvo.</small>}
        </div>
        {data.voices.length > 0 && (
          <div className="panel stacksm">
            <h3>Locuções autorizadas</h3>
            {data.voices.map((v) => (
              <div className="row between" key={v.id}>
                {fullDate(v.created)} · {v.credits || 'Sem consumo informado'} ·{' '}
                {v.state === 'ready'
                  ? 'Recebida'
                  : v.state === 'uncertain'
                    ? 'Conferir no ElevenLabs'
                    : 'Verificar'}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="panel stack">
        <h2>Decisões e atividade</h2>
        {data.events.map((x) => (
          <div className="event" key={x.id}>
            <b>{x.action}</b>
            <small>{fullDate(x.created)}</small>
            <p>{x.text}</p>
          </div>
        ))}
      </div>
      {selected && (
        <Dialog close={() => select('')} title="Roteiro anterior" large>
          {doc ? (
            <>
              <Copy value={doc.shots.map((s) => s.text).join('\n')} />
              {doc.shots.map((s, i) => (
                <p key={i}>
                  <b>{i + 1}.</b> {s.text}
                </p>
              ))}
            </>
          ) : (
            <Loading error={err} />
          )}
        </Dialog>
      )}
    </div>
  )
}
function ImportVideo({ data, close }) {
  const { act } = useStudio()
  const [form, set] = useState<any>({ stage: 'short', voice: 'Faber', caption: '', external: false }),
    [files, attach] = useState<any>({})
  const [busy, wait] = useState(false),
    [err, fail] = useState('')
  const save = async () => {
    try {
      wait(true)
      fail('')
      const uploaded: any = {}
      for (const [k, f] of Object.entries(files) as any) {
        if (f) uploaded[k] = (await api(f.name.split('.').pop().toLowerCase(), undefined, f)).name
      }
      await act('upload', { ...jobData(data.edition), ...form, ...uploaded, draftStamp: data.draft?.updated })
      close()
      go(video(data.edition.id))
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <Dialog
      close={close}
      title="Anexar uma versão"
      subtitle="Para vídeos produzidos em outro projeto. A entrada é local e precisa de revisão."
      foot={
        <>
          <Btn onClick={close} disabled={busy}>
            Cancelar
          </Btn>
          <Btn tone="main" icon={Upload} disabled={!files.video} busy={busy} onClick={save}>
            Anexar versão
          </Btn>
        </>
      }
    >
      <div className="line2">
        <Field label="Etapa">
          <select
            value={form.stage}
            onChange={(x) =>
              set({
                ...form,
                stage: x.target.value,
                voice:
                  x.target.value === 'final'
                    ? data.edition.account === 'manual'
                      ? 'Nicolas'
                      : 'Dra. Rafaela'
                    : 'Faber',
              })
            }
          >
            <option value="short">POC curta</option>
            <option value="full">POC completa</option>
            <option value="final">Full HD</option>
          </select>
        </Field>
        <Field label="Voz">
          <input value={form.voice} onChange={(x) => set({ ...form, voice: x.target.value })} />
        </Field>
      </div>
      {[
        ['video', 'Vídeo', '.mp4,.m4v,.mov'],
        ['cover', 'Capa Full HD', '.jpg,.jpeg,.png'],
        ['cc', 'Legendas opcionais', '.srt'],
      ].map(([k, label, ext]) => (
        <Field key={k} label={label}>
          <input type="file" accept={ext} onChange={(x) => attach({ ...files, [k]: x.target.files?.[0] })} />
        </Field>
      ))}
      <Field label="Legenda para publicar">
        <textarea
          rows={3}
          placeholder={
            form.stage === 'final' ? 'Se deixar em branco, o título vira a primeira sugestão de legenda.' : ''
          }
          value={form.caption}
          onChange={(x) => set({ ...form, caption: x.target.value })}
        />
      </Field>
      {form.stage === 'final' && (
        <Toggle value={form.external} setValue={(v) => set({ ...form, external: v })}>
          A ideia e as prévias foram aprovadas na produção externa. Este é o mestre final.
        </Toggle>
      )}
      {err && <Feedback kind="warn">{err}</Feedback>}
    </Dialog>
  )
}
function Recorder({ data, job, make }) {
  const { task, act, run } = useStudio(),
    e = data.edition
  const [take, set] = useState<any>(null),
    [err, fail] = useState('')
  const last = async () => {
    try {
      set({ ...(await api('latest/' + e.id)), light: true, center: 0.5 })
      fail('')
    } catch (e) {
      fail(e.message)
    }
  }
  const record = async () => {
    try {
      await act('take', { ...jobData(e), ...take })
      set(null)
      fail('')
    } catch (e) {
      fail(e.message)
    }
  }
  return (
    <div className="panel stack">
      <h2>Gravar com a Dra. Rafaela</h2>
      {e.recorder ? (
        <>
          <p>
            Guia <strong>{e.recorder}</strong> · vídeo e voz da tomada original
          </p>
          <div className="row">
            <Btn icon={Camera} onClick={() => run('show', { what: 'recorder', edition: e.id })}>
              Abrir Voz em Cena
            </Btn>
            <Btn icon={RefreshCcw} onClick={last}>
              Última tomada
            </Btn>
          </div>
        </>
      ) : data.current.origin === 'Estúdio' ? (
        <Btn icon={Mic2} tone="ink" busy={!!job} onClick={() => task('guide', jobData(e))}>
          Preparar guia e teleprompter
        </Btn>
      ) : (
        <Feedback>Cadastre um roteiro e gere uma prévia completa no Estúdio para criar uma nova guia.</Feedback>
      )}
      {take && (
        <>
          <p>{take.name}</p>
          {take.mov ? (
            <video
              className="recordclip"
              controls
              src={'/recording/' + e.id + '?nome=' + encodeURIComponent(take.name)}
            />
          ) : (
            <audio controls src={'/recording/' + e.id + '?nome=' + encodeURIComponent(take.name)} />
          )}
          <div className="line2">
            <Field label="Começar em segundos">
              <input
                type="number"
                min={0}
                step={0.01}
                value={take.offset}
                onChange={(x) => set({ ...take, offset: x.target.value })}
              />
            </Field>
            <Field label="Terminar em segundos">
              <input
                type="number"
                step={0.01}
                max={take.duration}
                value={take.until}
                onChange={(x) => set({ ...take, until: x.target.value })}
              />
            </Field>
          </div>
          <Field label="Centro do enquadramento">
            <input
              type="range"
              min={0.15}
              max={0.85}
              step={0.01}
              value={take.center}
              onChange={(x) => set({ ...take, center: x.target.value })}
            />
          </Field>
          <Toggle value={take.light} setValue={(v) => set({ ...take, light: v })}>
            Aplicar luz suave
          </Toggle>
          <small>{take.note}</small>
          <Btn tone="main" onClick={record}>
            Escolher esta tomada
          </Btn>
        </>
      )}
      {e.takeInfo?.guide && (
        <>
          <p>Selecionada · {e.takeInfo.name}</p>
          <Btn icon={Clapperboard} busy={!!job} tone="main" onClick={() => make('take')}>
            Gerar prévia com a tomada
          </Btn>
        </>
      )}
      {err && <Feedback kind="warn">{err}</Feedback>}
    </div>
  )
}

function Pace({ v, time, seek }) {
  const [data, _, error] = useData('ritmo/' + v.id)
  const [term, filter] = useState(''),
    [follow, track] = useState(true)
  const list = useRef<HTMLDivElement>(null)
  const rows = data?.lines || []
  const label = data?.source === 'cc' ? 'legendas' : 'falas'
  const current = rows.findIndex((r) => r.start <= time && time < r.end)
  const gaps = rows
    .slice(1)
    .map((row, i) => ({ seconds: row.start - rows[i].end, at: rows[i].end }))
    .sort((a, b) => b.seconds - a.seconds)
  const gap = gaps[0]
  const simplified = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
  const search = simplified(term)
  const usable = rows.filter((x) => simplified(x.text).includes(search))
  useEffect(() => {
    if (!list.current || !follow || current < 0 || term) return
    const holder = list.current,
      el = holder.querySelector<HTMLElement>('[aria-current]')
    if (!el) return
    const y = el.offsetTop - holder.scrollTop
    if (y < 0 || y + el.offsetHeight > holder.clientHeight)
      holder.scrollTop = el.offsetTop - holder.clientHeight * 0.25
  }, [current, follow, term])
  if (!data) return <Loading error={error} />
  return (
    <div className="panel stack">
      <div className="row between">
        <h2>Ritmo da edição</h2>
        <small>
          {rows.length} {label}
        </small>
      </div>
      <small>
        Confira a promessa, a primeira resposta e a mudança de assunto. Clique no tempo para parar naquele ponto.
      </small>
      <div className="row tight">
        {[0, 3, 5, 9, 15, 30]
          .filter((x) => x < v.duration)
          .map((x) => (
            <Btn key={x} small onClick={() => seek(x)}>
              {x} s
            </Btn>
          ))}
      </div>
      {data.estimated && (
        <Feedback kind="warn">Os tempos são estimados. Confira de ouvido antes de decidir um corte.</Feedback>
      )}
      {gap?.seconds > 0.15 && (
        <button className="textlink" onClick={() => seek(gap.at)}>
          <Clock size={15} /> Maior intervalo entre {label} · {sec(gap.seconds)} em {elapsed(gap.at)}
        </button>
      )}
      <div className="paceFilter">
        <input
          aria-label="Pesquisar nesta versão"
          type="search"
          placeholder="Buscar uma frase nesta versão"
          value={term}
          onChange={(e) => filter(e.target.value)}
        />
        <label>
          <input type="checkbox" checked={follow} onChange={(e) => track(e.target.checked)} /> Acompanhar
        </label>
      </div>
      <div className="transcript" ref={list}>
        {usable.map((r) => (
          <button
            key={r.start + '-' + r.end + '-' + r.text}
            aria-current={r === rows[current] ? 'true' : undefined}
            onClick={() => seek(r.start)}
          >
            <span>{elapsed(r.start)}</span>
            <span>{r.text}</span>
          </button>
        ))}
        {!usable.length && <p>Nenhum trecho encontrado.</p>}
      </div>
    </div>
  )
}
