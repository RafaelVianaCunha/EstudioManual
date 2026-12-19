import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Plus,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  Save,
  Check,
  CopyPlus,
  FileText,
  FilePlus2,
  FilePen,
  TriangleAlert,
  FileSearch2,
  CheckCircle2,
  RotateCcw,
  Search,
  PlayCircle,
  Sparkles,
  SlidersHorizontal,
  Trash2,
  Outdent,
  Copy as CopyIcon,
  Link2,
  PanelsTopLeft,
  BookOpen,
  Pencil,
  Camera,
  MapPin,
  MonitorPlay,
  Volume2,
  Clapperboard,
  Eye,
  BrainCircuit,
  Scissors,
  MessageCircle,
  ScanLine,
  Mic2,
  Lightbulb,
  FileCheck,
  SquarePen,
  Box,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  WandSparkles,
  CloudCheck,
  NotebookTabs,
  Film,
  Image,
  Mic,
  ClipboardPaste,
  ChevronRight,
  Flag,
  Star,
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
  key,
  jnames,
  Model,
  Search as SearchField,
} from './common'
import { Decide } from './episode'
const fields = {
  promise: 'O que a pessoa vai descobrir?',
  question: 'Que pergunta mantém a atenção depois da resposta?',
  audience: 'Quem teria motivo para enviar este vídeo?',
  takeaway: 'Qual é a resposta ou ação útil?',
  hypothesis: 'O que queremos testar e em qual segundo?',
  limits: 'O que evitar, ressalvas e dúvidas abertas',
}
const blank = (text = '') => ({ text, action: '', scene: '', label: '', spoken: '', source: '', fx: '' })
const labels = {
  strength: 'O que funciona',
  weakness: 'Onde pode perder a atenção',
  firstChange: 'Primeira mudança sugerida',
  opening: 'Abertura',
  proof: 'Evidências',
  sharing: 'Motivo para compartilhar',
}
const names = { base: 'Pauta', lines: 'Falas e cenas', finish: 'Acabamento', review: 'Conferência' }
function storyText(doc) {
  return doc.shots.map((s) => s.text).join('\n')
}
function fmtStatus(n) {
  return n === 1 ? '1 fala' : n + ' falas'
}
export function Writer({ data, job, copy, reload, make }) {
  const e = data.edition
  return <Editor key={e.id + '-' + e.script} {...{ data, job, copy, reload, make }} />
}
function Editor({ data, job, copy, reload, make }) {
  const { edition: e, doc: original, draft } = data
  const { run, act, open, toast, active, revision } = useStudio()
  const { id } = e
  const lock = !!e.catalog || !!data.posts.some((p) => p.state !== 'planned')
  const [doc, set] = useState<any>(draft?.doc || original),
    [tab, choose] = useState((draft?.doc || original).shots.length ? 'lines' : 'base')
  const [sources, sourceIndex] = useState(-1),
    [index, sel] = useState(-1),
    [paste, pasteText] = useState<any>(null),
    [confirm, ask] = useState('')
  const [saveStage, stage] = useState(draft ? 'saved' : ''),
    [dirty, dirtySet] = useState(!!draft)
  const [error, fail] = useState(''),
    [busy, wait] = useState(false),
    [check, report] = useState<any>(data.analysis),
    [problem, inspect] = useState('')
  const [options, dialog] = useState<any>(),
    [proposal, propose] = useState<any>(null),
    [result, view] = useState<string>(''),
    [page, limit] = useState(22)
  const [scenes, loadScenes, err] = useData('scenes')
  const plans = useMemo(() => Object.fromEntries((scenes || []).map((s) => [s.id, s])), [scenes])
  const latest = useRef<any>(null),
    timer = useRef<any>(null),
    sequence = useRef(Promise.resolve()),
    stamp = useRef(draft?.updated),
    turn = useRef(0),
    alive = useRef(true)
  const ref = jobData(e)
  const modelHint = useRef('luna')
  const appendResult = (d) => {
    if (d.state === 'done') propose({ ...d.result, params: d.params, kind: d.kind, id: d.id })
    else fail(d.message)
  }
  async function showResult(jid) {
    try {
      const d = await api('job/' + jid)
      appendResult(d)
    } catch (error) {
      fail(error.message)
    }
  }
  useEffect(() => {
    if (!result) return
    const item = data.jobs.find((x) => x.id === result)
    if (item) {
      view('')
      showResult(result)
    }
  }, [data.jobs, result])
  function flush() {
    clearTimeout(timer.current)
    const pending = latest.current
    if (!pending) return sequence.current
    latest.current = null
    sequence.current = sequence.current
      .catch(() => {})
      .then(async () => {
        try {
          const a = await api('draft', { ...ref, doc: pending.value, draftStamp: stamp.current })
          stamp.current = a.updated
          if (alive.current && pending.turn === turn.current) stage('saved')
        } catch (ex) {
          if (alive.current) {
            stage('error')
            fail(ex.message)
          }
          if (!latest.current) latest.current = pending
          throw ex
        }
      })
    sequence.current.catch(() => {})
    return sequence.current
  }
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      flush().catch(() => {})
    }
  }, [])
  useEffect(() => {
    const before = (ev: BeforeUnloadEvent) => {
      if (saveStage === 'saving' || saveStage === 'error') {
        ev.preventDefault()
        ev.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', before)
    return () => window.removeEventListener('beforeunload', before)
  }, [saveStage])
  function edit(patch) {
    if (lock || busy) return
    const value = { ...doc, ...patch }
    if (value.shortCount > value.shots.length) value.shortCount = value.shots.length
    set(value)
    dirtySet(true)
    stage('saving')
    fail('')
    turn.current++
    latest.current = { value, turn: turn.current }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => flush(), 420)
  }
  function line(i, patch) {
    const next = [...doc.shots]
    next[i] = { ...next[i], ...patch }
    edit({ shots: next })
  }
  function jump(i) {
    choose('lines')
    limit((n) => Math.max(n, i + 3))
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.querySelector('#fala-' + i)?.scrollIntoView({ block: 'center' })),
    )
  }
  function move(i, step) {
    const next = [...doc.shots]
    if (step === 'delete') next.splice(i, 1)
    else if (step === 'copy') next.splice(i + 1, 0, { ...next[i] })
    else if (step === 'insert') next.splice(i + 1, 0, blank())
    else {
      next.splice(i + step, 0, next.splice(i, 1)[0])
      jump(i + step)
    }
    edit({ shots: next })
  }
  useEffect(() => {
    if (!dirty || lock) return
    let alive = true
    const t = setTimeout(
      () =>
        api('check', { doc, account: e.account })
          .then((x) => {
            if (alive) {
              report(x)
              inspect('')
            }
          })
          .catch((e) => alive && inspect(e.message)),
      470,
    )
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [doc, dirty, lock])
  async function save(discard = false) {
    wait(true)
    fail('')
    try {
      await flush()
      const result = await act(discard ? 'discard' : 'save', { ...ref, doc, draftStamp: stamp.current })
      stamp.current = undefined
      dirtySet(false)
      stage('')
      ask('')
      if (discard) {
        set(original)
        report(data.analysis)
        inspect('')
      } else {
        choose('review')
        if (result.script !== e.script) go(video(e.id, 'revisao'))
      }
    } catch (e) {
      fail(e.message)
      ask('')
    } finally {
      wait(false)
    }
  }
  async function launch(kind, args = {}) {
    try {
      await flush()
      let r = await act('job', { ...ref, kind, doc, draftStamp: stamp.current || '', ...args })
      view(r.job)
      dialog(null)
    } catch (e) {
      if (options) throw e
      fail(e.message)
    }
  }
  function openJob(kind, line?: number) {
    dialog({ kind, line })
  }
  function apply() {
    let r = proposal.proposal
    if (proposal.kind === 'design') {
      const i = proposal.line - 1
      line(i, r.shots[i])
      jump(i)
    } else {
      edit(r)
      choose(['script', 'batch', 'guided'].includes(proposal.kind) ? 'lines' : 'base')
    }
    propose(null)
    toast('Proposta aplicada ao rascunho. Confira e salve uma versão.')
  }
  const lines = doc.shots || []
  const missing = lines.filter((s) => s.scene === 'novo' && !s.design).length
  const projected = lines.reduce((a, b) => a + (b.text.trim() ? b.text.trim().split(/\s+/).length : 0), 0)
  const optionsCount = doc.shortCount || check.count || Math.min(lines.length, 6)
  const blocked = (check.issues || []).filter((i) => i.level === 'block')
  const displayTask = (k) => data.jobs.find((x) => x.kind === k)
  const jobActive = !!job || busy
  const saveButton = (
    <Btn
      icon={Save}
      tone="main"
      disabled={!!lock || !dirty || !!problem}
      busy={busy}
      onClick={() => (data.current ? ask('save') : save())}
    >
      Salvar versão
    </Btn>
  )
  const planChange = (s) => {
    const row = {
      ...lines[index],
      scene: s.id,
      design: undefined,
      native: undefined,
      in: undefined,
      out: undefined,
      focus: undefined,
    }
    if (!row.action) row.action = s.name || ''
    line(index, row)
    sel(-1)
  }
  const bind = (k) => ({
    value: doc[k] ?? '',
    readOnly: lock,
    onChange: (ev) => edit({ [k]: ev.target.value }),
  })
  return (
    <div className="writer stack">
      {lock ? (
        <Feedback>
          Esta edição está preservada com os arquivos originais.{' '}
          <button className="textlink" onClick={copy}>
            Criar uma revisão editável <ArrowRight size={14} />
          </button>
        </Feedback>
      ) : (
        <div className="row between">
          <span className="row tight">
            {saveStage === 'saved' && <CloudCheck size={17} className="goodtext" />}
            <small>
              {saveStage === 'saving'
                ? 'Salvando rascunho…'
                : saveStage === 'error'
                  ? 'Falha ao guardar rascunho'
                  : saveStage === 'saved'
                    ? 'Rascunho salvo neste Mac'
                    : e.script
                      ? 'Roteiro R' + data.scripts[0]?.seq + ' · versão guardada'
                      : 'Primeiro rascunho'}
            </small>
          </span>
          <div className="row">
            {dirty && (
              <Btn small tone="quiet" icon={RotateCcw} onClick={() => ask('discard')}>
                Descartar rascunho
              </Btn>
            )}
            {saveButton}
          </div>
        </div>
      )}
      {error && <Feedback kind="warn">{error}</Feedback>}
      {problem && <Feedback kind="warn">{problem}</Feedback>}
      <div className="writerGrid">
        <section className="stack">
          <Seg cls="writerSeg" opts={Object.entries(names)} value={tab} setValue={choose} />
          {tab === 'base' && (
            <>
              <div className="panel stack">
                <div className="row between">
                  <h2>Ponto de partida</h2>
                  <Btn icon={Pencil} small onClick={() => open('edit', { e })}>
                    Editar pauta
                  </Btn>
                </div>
                <p className="pre">{e.brief || e.title}</p>
                {e.goal && <small>{e.goal}</small>}
                {data.experiment && (
                  <a className="textlink" href={urlVideo(e.id, 'resultado')}>
                    Ver referência de {data.experiment.label} <ArrowRight size={14} />
                  </a>
                )}
                {e.ref && <Ext href={e.ref}>Consultar referência da pauta</Ext>}
                {!lock && (
                  <div className="row">
                    <Btn
                      tone="main"
                      icon={Clapperboard}
                      disabled={jobActive}
                      busy={job?.kind === 'guided'}
                      onClick={() => openJob('guided')}
                    >
                      Da pauta à prévia
                    </Btn>
                    <Btn
                      busy={job?.kind === 'research'}
                      disabled={jobActive}
                      icon={FileSearch2}
                      onClick={() => openJob('research')}
                    >
                      Pesquisar e sugerir ganchos
                    </Btn>
                    <Btn icon={SquarePen} onClick={() => pasteText(storyText(doc))}>
                      Colar roteiro
                    </Btn>
                  </div>
                )}
              </div>
              <div className="panel stack">
                <div className="row between">
                  <h2>A primeira pergunta</h2>
                  {!lock && doc.hooks.length < 8 && (
                    <Btn icon={Plus} small onClick={() => edit({ hooks: [...doc.hooks, ''] })}>
                      Gancho
                    </Btn>
                  )}
                </div>
                {!doc.hooks.length && (
                  <small>
                    Escolha entre variações de gesto, consequência ou comparação. Teste o primeiro segundo sem
                    som.
                  </small>
                )}
                {doc.hooks.map((x, i) => (
                  <div className={'hook ' + (doc.hook === x && x ? 'chosen' : '')} key={i}>
                    <button
                      disabled={lock || !x}
                      onClick={() => edit({ hook: x })}
                      className="letter"
                      title="Usar esta abertura"
                    >
                      {String.fromCharCode(65 + i)}
                    </button>
                    <textarea
                      readOnly={lock}
                      rows={2}
                      value={x}
                      onChange={(event) => {
                        const hooks = [...doc.hooks]
                        hooks[i] = event.target.value
                        edit({ hooks, hook: doc.hook === x ? hooks[i] : doc.hook })
                      }}
                    />
                    {!lock && (
                      <div className="row tight">
                        <Btn
                          small
                          icon={Check}
                          tone={doc.hook === x && x ? 'safe' : ''}
                          title="Usar no roteiro sugerido"
                          onClick={() => edit({ hook: x })}
                        />
                        <Btn
                          small
                          tone="quiet"
                          icon={Trash2}
                          title="Remover opção"
                          onClick={() =>
                            edit({
                              hooks: doc.hooks.filter((_, n) => n !== i),
                              hook: x === doc.hook ? '' : doc.hook,
                            })
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}
                {Object.entries(fields).map(([k, label]) => (
                  <Field key={k} label={label}>
                    <textarea rows={2} {...bind(k)} />
                  </Field>
                ))}
              </div>
              <div className="panel stack" id="referencias">
                <div className="row between">
                  <h2>Fontes e limites</h2>
                  {!lock && (
                    <Btn
                      small
                      icon={Plus}
                      onClick={() => edit({ sources: [...doc.sources, { url: '', note: '' }] })}
                    >
                      Adicionar fonte
                    </Btn>
                  )}
                </div>
                <Toggle disabled={lock} value={doc.medical} setValue={(v) => edit({ medical: v })}>
                  Este vídeo aborda saúde ou faz afirmações médicas.
                </Toggle>
                {!doc.sources.length && (
                  <Feedback>
                    Use páginas oficiais, diretrizes ou artigos. Registre qual afirmação cada fonte sustenta e
                    confira o conteúdo antes de aprovar.
                  </Feedback>
                )}
                {doc.sources.map((x, i) => (
                  <div className="source stacksm" key={i}>
                    <div className="row between">
                      <b>Fonte {i + 1}</b>
                      <Ext href={x.url}>Conferir página</Ext>
                      {!lock && (
                        <Btn small icon={Trash2} title="Remover fonte" onClick={() => sourceIndex(i)} />
                      )}
                    </div>
                    <input
                      type="url"
                      readOnly={lock}
                      value={x.url}
                      placeholder="https://…"
                      onChange={(ev) => {
                        let sources = [...doc.sources]
                        sources[i] = { ...x, url: ev.target.value }
                        edit({ sources })
                      }}
                    />
                    <textarea
                      rows={3}
                      value={x.note}
                      readOnly={lock}
                      placeholder="Fato sustentado por esta referência e seus limites"
                      onChange={(ev) => {
                        let sources = [...doc.sources]
                        sources[i] = { ...x, note: ev.target.value }
                        edit({ sources })
                      }}
                    />
                  </div>
                ))}
                {!lock && (
                  <div className="row end">
                    <Btn icon={FilePen} tone="main" disabled={jobActive} onClick={() => openJob('script')}>
                      Propor roteiro com cenas
                    </Btn>
                  </div>
                )}
              </div>
            </>
          )}
          {tab === 'lines' && (
            <>
              <div className="row between">
                <h2>Falas e cenas</h2>
                <div className="row tight">
                  <Copy label="Copiar falas" value={storyText(doc)} />
                  {!lock && (
                    <Btn small icon={ClipboardPaste} onClick={() => pasteText(storyText(doc))}>
                      Colar texto
                    </Btn>
                  )}
                </div>
              </div>
              {!lines.length ? (
                <div className="panel">
                  <Empty
                    icon={NotebookTabs}
                    title="Nenhuma fala ainda"
                    act={
                      !lock && (
                        <div className="row">
                          <Btn icon={Plus} onClick={() => edit({ shots: [blank()] })}>
                            Primeira fala
                          </Btn>
                          <Btn
                            icon={FilePen}
                            tone="main"
                            disabled={jobActive}
                            onClick={() => openJob('script')}
                          >
                            Propor roteiro
                          </Btn>
                        </div>
                      )
                    }
                  >
                    Cada fala precisa de uma ação que você consiga mostrar.
                  </Empty>
                </div>
              ) : (
                <>
                  {!lock && (
                    <div className="line2 keep">
                      <Field label="Duração da POC em segundos">
                        <input type="number" min={5} max={45} {...bind('shortSec')} />
                      </Field>
                      <Field label="Última fala da POC curta">
                        <select {...bind('shortCount')}>
                          <option value={0}>Automático · por tempo</option>
                          {lines.map((x, i) => (
                            <option key={i} value={i + 1}>
                              Fala {i + 1}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  )}
                  {missing > 0 && !lock && (
                    <Feedback kind="warn">
                      {missing} {missing === 1 ? 'cena ainda precisa' : 'cenas ainda precisam'} de modelo.{' '}
                      <button className="inlineLink" onClick={() => openJob('batch')} disabled={jobActive}>
                        Desenhar por lote <ArrowRight size={14} />
                      </button>
                    </Feedback>
                  )}
                  <div className="scripts">
                    {lines.slice(0, page).map((s, i) => (
                      <React.Fragment key={i}>
                        <Shot
                          {...{
                            s,
                            i,
                            lock,
                            plan: plans[s.scene],
                            show: () => sel(i),
                            change: (o) => line(i, o),
                            move: (step) => move(i, step),
                            jobActive,
                            n: lines.length,
                            call: (k) =>
                              k === 'frames' ? launch('frames', { line: i + 1 }) : openJob(k, i + 1),
                            wide: e.format === 'horizontal',
                            reference: doc.sources.length,
                            doctor: e.account === 'rafaela',
                          }}
                        />
                        {i === optionsCount - 1 && (
                          <div className="barcut">
                            <Scissors size={14} />
                            Fim da POC curta
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  {page < lines.length && (
                    <Btn onClick={() => limit((n) => n + 24)}>
                      Mostrar próximas falas · {lines.length - page} restantes
                    </Btn>
                  )}
                  {!lock && (
                    <div className="row between">
                      <Btn
                        icon={Plus}
                        onClick={() => {
                          edit({ shots: [...lines, blank()] })
                          jump(lines.length)
                        }}
                      >
                        Nova fala
                      </Btn>
                      <Btn icon={ArrowRight} onClick={() => choose('finish')}>
                        Acabamento
                      </Btn>
                    </div>
                  )}
                </>
              )}
            </>
          )}
          {tab === 'finish' && (
            <div className="panel stack">
              <h2>Acabamento</h2>
              <Field
                label="Pergunta da capa"
                help="A capa é separada. Confira o enquadramento e a leitura no tamanho do celular."
              >
                <input maxLength={100} placeholder="Ex. Qual ainda transmite?" {...bind('cover')} />
              </Field>
              <div className="line2">
                <Field label="Instante da capa em segundos">
                  <input type="number" min={0} step={0.1} {...bind('coverSec')} />
                </Field>
                <Field label="Trilha instrumental">
                  <select {...bind('music')} disabled={lock}>
                    <option value="leve">Leve</option>
                    <option value="calma">Calma</option>
                    <option value="pulso">Pulso</option>
                    <option value="sem">Sem trilha</option>
                  </select>
                </Field>
              </div>
              <Feedback>
                {e.format === 'horizontal'
                  ? 'Vídeo em 16∶9, com legendas opcionais em SRT e destaques visuais pontuais.'
                  : 'Vídeo em 9∶16, com legendas na imagem e marca discreta de ' +
                    handles[e.account] +
                    '. A capa só entra no fim da cópia para redes.'}
              </Feedback>
              <Field
                label="Texto da publicação"
                help={
                  e.account === 'manual'
                    ? 'A primeira linha é reservada para Siga @manualdeserhumano.'
                    : 'Confira se o texto usa apenas a identidade da Dra. Rafaela.'
                }
              >
                <textarea rows={7} {...bind('caption')} />
              </Field>
              <Field label="Créditos e atribuições">
                <textarea rows={3} {...bind('credits')} />
              </Field>
              {lines.some((s) => plans[s.scene]?.credit) && (
                <Feedback>{lines.map((s) => plans[s.scene]?.credit).find(Boolean)}</Feedback>
              )}
              <div className="row between">
                <h3>Voz</h3>
                <b>Faber → {e.account === 'manual' ? 'Nicolas' : 'Dra. Rafaela'}</b>
              </div>
              <p>
                O Faber gera as prévias no Mac.{' '}
                {e.account === 'manual'
                  ? 'A versão final reutiliza uma voz idêntica já gravada ou pede autorização para uma tomada no ElevenLabs.'
                  : 'Após a prévia completa, prepare a guia para gravar vídeo e voz no Voz em Cena.'}
              </p>
              <div className="row end">
                <Btn icon={ArrowRight} onClick={() => choose('review')}>
                  Conferir
                </Btn>
              </div>
            </div>
          )}
          {tab === 'review' && (
            <>
              <div className="panel stack">
                <h2>Conferência editorial</h2>
                <small>
                  As regras locais sinalizam problemas objetivos. Assista à abertura antes de decidir.
                </small>
                {check.issues?.length ? (
                  check.issues.map((x, i) => (
                    <button
                      className="issue"
                      key={i}
                      onClick={() =>
                        x.line ? jump(x.line - 1) : choose(x.label.includes('capa') ? 'finish' : 'base')
                      }
                    >
                      <span className={x.level === 'block' ? 'high' : ''}>
                        {x.line ? 'Fala ' + x.line : x.level === 'block' ? 'Pendência' : 'Revisar'}
                      </span>
                      <div>{x.label}</div>
                      <ChevronRight size={15} />
                    </button>
                  ))
                ) : (
                  <Feedback kind="good">
                    Nenhuma pendência das regras de roteiro. Faça a leitura em voz alta.
                  </Feedback>
                )}
                {!lock && saveButton}
              </div>
              {e.script && !data.current && !dirty && <Decide {...{ data, make, job, copy }} />}
              {data.current && (
                <a href={urlVideo(id)} className="btn">
                  <MonitorPlay size={16} />
                  Assistir à versão atual
                </a>
              )}
            </>
          )}
        </section>
        <aside className="stack writerAside">
          <div className="panel stack">
            <div className="row between">
              <h3>Roteiro</h3>
              <small>{fmtStatus(lines.length)}</small>
            </div>
            <div className="timegoal">
              <strong>
                {!dirty && data.current
                  ? elapsed(data.current.duration)
                  : '≈ ' + elapsed(projected / 2.64 + lines.length * 0.16)}
              </strong>
              <span>meta de {elapsed(e.target)}</span>
            </div>
            <div className="progress">
              <div style={{ width: Math.min(100, (projected / 2.64 / e.target) * 100) + '%' }} />
            </div>
            <small>
              {num(projected)} palavras ·{' '}
              {lines.filter((x) => x.scene && (x.scene !== 'novo' || x.design)).length} planos definidos
            </small>
            <div className="row between">
              <button className="textlink" onClick={() => choose('review')}>
                {blocked.length ? blocked.length + ' pendências' : 'Ver conferência'} <ArrowRight size={14} />
              </button>
            </div>
            {check.openingReady && blocked.length > 0 && (
              <Feedback>
                A abertura está completa. Dá para testar a POC curta antes de terminar as outras cenas.
              </Feedback>
            )}
          </div>
          <div className="panel stack">
            <div className="row between">
              <h3>Com o Codex</h3>
              <Badge value="CLI" text="CLI" />
            </div>
            <p className="muted">
              A proposta fica separada até você aplicá-la. O modelo usa a sessão do Mac.
            </p>
            {!lock && (
              <>
                {tab !== 'base' && (
                  <Btn icon={Clapperboard} tone="ink" disabled={jobActive} onClick={() => openJob('guided')}>
                    Ensaiar a abertura
                  </Btn>
                )}
                <Btn icon={FileSearch2} disabled={jobActive} onClick={() => openJob('research')}>
                  Pesquisar tema
                </Btn>
                <Btn icon={NotebookTabs} disabled={jobActive} onClick={() => openJob('script')}>
                  {lines.length ? 'Revisar e reescrever' : 'Propor roteiro'}
                </Btn>
              </>
            )}
            <Btn icon={ScanEyeIcon} disabled={jobActive || !lines.length} onClick={() => openJob('critique')}>
              Pedir crítica editorial
            </Btn>
            {data.jobs.length > 0 && (
              <>
                <hr />
                <small>Propostas recentes</small>
                {data.jobs.slice(0, 8).map((a) => (
                  <button className="resultlink" key={a.id} onClick={() => showResult(a.id)}>
                    <span>
                      {jnames[a.kind]}
                      <small>{fullDate(a.created)}</small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                ))}
              </>
            )}
          </div>
          {data.reviews[0]?.decision === 'changes' && (
            <div className="panel stacksm">
              <h3>Ajuste pedido</h3>
              <p className="pre">{data.reviews[0].text}</p>
            </div>
          )}
          {!!data.comments.filter((n) => !n.resolved).length && (
            <div className="panel stacksm">
              <h3>Notas abertas</h3>
              {data.comments
                .filter((n) => !n.resolved)
                .map((n) => (
                  <p key={n.id}>
                    {n.sec != null && <b>{sec(n.sec)} · </b>}
                    {n.text}
                  </p>
                ))}
            </div>
          )}
          {data.current && (
            <a className="miniEntry" href={urlVideo(id)}>
              <Art v={data.current} />
              <span>
                <b>Ver vídeo atual</b>
                <small>{data.current.title}</small>
              </span>
              <PlayCircle size={18} />
            </a>
          )}
        </aside>
      </div>
      {index >= 0 && (
        <ChooseScene
          rows={scenes}
          e={e}
          refresh={loadScenes}
          err={err}
          current={lines[index]}
          close={() => sel(-1)}
          select={planChange}
          wide={e.format === 'horizontal'}
        />
      )}
      {options && (
        <AskEditor
          options={options}
          data={data}
          close={() => dialog(null)}
          run={launch}
          modelHint={modelHint}
          count={missing}
        />
      )}
      {proposal && (
        <Proposal
          {...{ proposal, doc, data, apply, lock, jump, plans }}
          draftStamp={saveStage === 'saving' ? 'alterando' : stamp.current || ''}
          close={() => propose(null)}
        />
      )}
      {confirm && (
        <Confirm
          title={confirm === 'discard' ? 'Descartar o rascunho?' : 'Iniciar uma nova revisão?'}
          text={
            confirm === 'discard'
              ? 'O Estúdio vai restaurar o último roteiro salvo.'
              : 'O vídeo, as decisões e as notas do trabalho anterior ficam no histórico. Um novo roteiro precisa de revisão. Planos de publicação ainda locais serão retirados da agenda.'
          }
          ok={confirm === 'discard' ? 'Descartar' : 'Salvar nova versão'}
          onOK={() => save(confirm === 'discard')}
          close={() => ask('')}
        />
      )}
      {sources >= 0 && (
        <Confirm
          title="Remover esta fonte?"
          text="Confira e renumere as referências das falas afetadas."
          ok="Remover"
          close={() => sourceIndex(-1)}
          onOK={() => edit({ sources: doc.sources.filter((_, n) => n !== sources) })}
        />
      )}
      {paste !== null && (
        <Dialog
          title="Colar narração"
          subtitle="Uma fala por linha. Falas idênticas mantêm seus planos. As demais voltam para a direção de cena."
          close={() => pasteText(null)}
          foot={
            <>
              <Btn onClick={() => pasteText(null)}>Voltar</Btn>
              <Btn
                tone="main"
                onClick={() => {
                  const list = paste
                    .split('\n')
                    .map((t) => t.trim())
                    .filter(Boolean)
                  edit({ shots: list.map((t, i) => (lines[i]?.text === t ? lines[i] : blank(t))) })
                  choose('lines')
                  pasteText(null)
                }}
                disabled={!paste.trim()}
              >
                Aplicar ao rascunho
              </Btn>
            </>
          }
        >
          <textarea rows={13} value={paste} onChange={(x) => pasteText(x.target.value)} />
        </Dialog>
      )}
    </div>
  )
}
const ScanEyeIcon = ScanLine

function Shot({ s, i, lock, plan, show, change, move, jobActive, n, call, wide, reference, doctor }) {
  const [expand, toggle] = useState(false),
    [raw, set] = useState('')
  const custom = s.scene === 'novo',
    unknown = !s.scene || (custom && !s.design)
  const [invalid, fail] = useState('')
  function commit() {
    try {
      let design = JSON.parse(raw)
      if (!Array.isArray(design.nodes)) throw new Error()
      change({ design })
      set('')
      fail('')
    } catch {
      fail('Cole o objeto JSON com a lista de peças 3D em nodes.')
    }
  }
  return (
    <article id={'fala-' + i} className="shot panel">
      <div className="row between">
        <b className="numbered">Fala {String(i + 1).padStart(2, '0')}</b>
        {!lock ? (
          <div className="row tight">
            {[
              [ArrowUp, -1, 'Subir fala'],
              [ArrowDown, 1, 'Descer fala'],
              [CopyPlus, 'copy', 'Duplicar fala'],
              [Plus, 'insert', 'Inserir após'],
              [Trash2, 'delete', 'Excluir fala'],
            ].map(([Icon, v, name]: any) => (
              <Btn
                key={name}
                tone="quiet"
                icon={Icon}
                title={name}
                small
                disabled={(v === -1 && !i) || (v === 1 && i === n - 1)}
                onClick={() => move(v)}
              />
            ))}
          </div>
        ) : (
          s.source && <small>Fonte {s.source}</small>
        )}
      </div>
      <div className="shotcontent">
        <button
          type="button"
          disabled={lock}
          className="sceneIcon"
          title={!lock ? 'Escolher plano 3D' : plan?.name}
          onClick={show}
        >
          {plan ? (
            <img loading="lazy" src={'/planos/' + plan.id + '.jpg'} alt={plan.name} />
          ) : (
            <span>
              <Box size={25} />
              {custom ? (s.design ? 'Cena 3D' : 'A desenhar') : lock ? 'Sem plano' : 'Escolher plano'}
            </span>
          )}
          {!lock && plan && <i>Trocar</i>}
        </button>
        <div className="stacksm">
          {lock ? (
            <>
              <p className="readtext">{s.text}</p>
              {s.action && <p className="muted">{s.action}</p>}
            </>
          ) : (
            <>
              <textarea
                className="speech"
                rows={2}
                value={s.text}
                onChange={(x) => change({ text: x.target.value })}
                placeholder="O que o narrador diz"
                aria-label={'Texto da fala ' + (i + 1)}
              />
              <textarea
                rows={2}
                value={s.action}
                onChange={(x) => change({ action: x.target.value })}
                placeholder="Descreva a ação que acontece na imagem"
                aria-label={'Ação da fala ' + (i + 1)}
              />
            </>
          )}
          <div className="row between">
            <small>
              {plan?.name || (!lock && custom ? 'Cena inédita' : '')}
              {s.native && ' · tempo original'}
            </small>
            {plan?.credit && <small>Requer crédito</small>}
          </div>
        </div>
      </div>
      <div className="row between">
        <button className="textlink" onClick={() => toggle(!expand)}>
          {expand ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {doctor ? 'Câmera, voz, fontes e efeitos' : 'Voz, fontes e efeitos'}
        </button>
        <div className="row tight">
          {!unknown && (
            <Btn small icon={Eye} disabled={jobActive} onClick={() => call('frames')}>
              Ver plano
            </Btn>
          )}
          {!lock && custom && (
            <Btn tone="ink" small icon={Box} disabled={jobActive || !s.action} onClick={() => call('design')}>
              {s.design ? 'Refazer em 3D' : 'Desenhar em 3D'}
            </Btn>
          )}
          {!lock && !plan && (
            <Btn small icon={Clapperboard} onClick={show}>
              Acervo
            </Btn>
          )}
        </div>
      </div>
      {expand && (
        <div className="stack">
          {doctor && (
            <Field label="Imagem durante a fala após a gravação">
              <select
                disabled={lock}
                value={s.presenter || ''}
                onChange={(x) => change({ presenter: x.target.value })}
              >
                <option value="">Automática por fala</option>
                <option value="on">Dra. Rafaela e animação</option>
                <option value="off">Só animação com a voz da médica</option>
              </select>
            </Field>
          )}
          <div className="line2">
            <Field label="Pronúncia · só na locução">
              <input
                readOnly={lock}
                value={s.spoken || ''}
                placeholder="Use a frase inteira com a fonética"
                onChange={(x) => change({ spoken: x.target.value })}
              />
            </Field>
            <Field label={'Fonte · ' + reference + ' disponíveis'}>
              <input
                readOnly={lock}
                value={s.source || ''}
                placeholder="Ex. 1, 2"
                onChange={(x) => change({ source: x.target.value })}
              />
            </Field>
            <Field label="Destaque na imagem">
              <input
                readOnly={lock}
                value={s.label || ''}
                maxLength={78}
                placeholder="Use apenas se necessário"
                onChange={(x) => change({ label: x.target.value })}
              />
            </Field>
            <Field label="Efeito sonoro">
              <select disabled={lock} value={s.fx || ''} onChange={(x) => change({ fx: x.target.value })}>
                <option value="">Automático</option>
                <option value="passagem">Passagem</option>
                <option value="toque">Toque</option>
                <option value="batida">Batida</option>
                <option value="bolha">Bolha</option>
                <option value="silencio">Sem efeito</option>
              </select>
            </Field>
          </div>
          {plan && (
            <>
              {s.native ? (
                <div className="row between">
                  <small>
                    Trecho original de {sec(s.native.start)} até {sec(s.native.end)}, com os cortes internos.
                  </small>
                  {!lock && (
                    <Btn small icon={Scissors} onClick={() => change({ native: undefined })}>
                      Usar plano inteiro
                    </Btn>
                  )}
                </div>
              ) : (
                <div className="line2">
                  <Field label={'Entrada · a partir de ' + sec(plan.start)}>
                    <input
                      readOnly={lock}
                      type="number"
                      step={0.01}
                      value={s.in ?? plan.start}
                      onChange={(x) => change({ in: x.target.value, out: s.out ?? plan.end })}
                    />
                  </Field>
                  <Field label={'Saída · até ' + sec(plan.end)}>
                    <input
                      readOnly={lock}
                      type="number"
                      step={0.01}
                      value={s.out ?? plan.end}
                      onChange={(x) => change({ out: x.target.value, in: s.in ?? plan.start })}
                    />
                  </Field>
                </div>
              )}
              {plan.imported && <Trim {...{ lock, s, plan, change }} />}
              {(wide !== !!plan.wide || plan.imported) && (
                <Field label="Foco no recorte">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step=".01"
                    value={s.focus ?? 0.5}
                    disabled={lock}
                    onChange={(x) => change({ focus: x.target.value })}
                  />
                </Field>
              )}
            </>
          )}
          {custom && (
            <details className="details">
              <summary>Dados da cena 3D</summary>
              <div className="stacksm">
                <textarea
                  rows={8}
                  value={raw || JSON.stringify(s.design || {}, null, 2)}
                  readOnly={lock}
                  onChange={(x) => set(x.target.value)}
                />
                {!lock && (
                  <Btn onClick={commit} disabled={!raw}>
                    Aplicar desenho
                  </Btn>
                )}
                {invalid && <small>{invalid}</small>}
              </div>
            </details>
          )}
        </div>
      )}
    </article>
  )
}
function Trim({ lock, s, plan, change }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [time, at] = useState(0)
  const start = Number(s.in ?? 0),
    end = Number(s.out ?? plan.seconds)
  const mark = (opening) => {
    const t = Math.min(plan.seconds, Math.round((ref.current?.currentTime || 0) * 30) / 30)
    ref.current?.pause()
    change(opening ? { in: +t.toFixed(4), out: end } : { in: start, out: +t.toFixed(4) })
  }
  return (
    <div className="clipTrim">
      <video
        ref={ref}
        controls
        muted
        playsInline
        preload="metadata"
        src={'/planos/' + plan.id + '.mp4'}
        onTimeUpdate={(ev) => at(ev.currentTarget.currentTime)}
      />
      <div className="stacksm">
        <b>{plan.name}</b>
        <small>
          {plan.width} × {plan.height} · {sec(time)} de {sec(plan.seconds)}
        </small>
        <p>Escolha o trecho que deve acompanhar esta fala. A velocidade se adapta à narração.</p>
        {!lock && (
          <div className="row">
            <Btn small disabled={time >= end - 0.034} icon={Scissors} onClick={() => mark(true)}>
              Marcar entrada
            </Btn>
            <Btn small disabled={time < start + 0.034} onClick={() => mark(false)}>
              Marcar saída
            </Btn>
            <Btn small tone="quiet" onClick={() => change({ in: undefined, out: undefined })}>
              Trecho inteiro
            </Btn>
          </div>
        )}
      </div>
    </div>
  )
}
function ImportClip({ e, refresh, select, close, back }) {
  const [file, attach] = useState<File>(),
    [busy, wait] = useState(false),
    [error, fail] = useState(''),
    [title, name] = useState(''),
    [own, allow] = useState(false)
  const [url, show] = useState('')
  const ref = useRef('')
  useEffect(() => {
    ref.current = ''
    if (!file) {
      show('')
      return
    }
    const src = URL.createObjectURL(file)
    show(src)
    return () => URL.revokeObjectURL(src)
  }, [file])
  const send = async () => {
    if (!file) return
    wait(true)
    fail('')
    try {
      if (!ref.current)
        ref.current = (await api(file.name.split('.').pop()!.toLowerCase(), undefined, file)).name
      const r = await api('clip', { ...jobData(e), file: ref.current, title, own })
      refresh()
      select(r.plan)
    } catch (ex) {
      fail(ex.message)
    } finally {
      wait(false)
    }
  }
  return (
    <Dialog
      title="Importar uma cena"
      close={() => {
        if (!busy) close()
      }}
      subtitle={
        'Este plano fica no Mac, entre os planos de ' +
        accounts[e.account] +
        '. A cópia de trabalho perde o som original. O arquivo de origem fica intacto.'
      }
      foot={
        <>
          <Btn disabled={busy} onClick={back}>
            Voltar
          </Btn>
          <Btn
            tone="main"
            onClick={send}
            disabled={!file || title.trim().length < 2 || !own}
            icon={Film}
            busy={busy}
          >
            Importar e usar na fala
          </Btn>
        </>
      }
    >
      <Field label="Vídeo sem legendas ou marca d’água">
        <input
          disabled={busy}
          type="file"
          accept=".mp4,.m4v,.mov"
          onChange={(e) => attach(e.target.files?.[0])}
        />
      </Field>
      {url && <video className="clipPreview" src={url} controls playsInline muted />}
      <Field label="O que aparece na cena?" help="Dê um nome que ajude a encontrar a cena no futuro.">
        <input
          disabled={busy}
          value={title}
          maxLength={135}
          onChange={(x) => name(x.target.value)}
          placeholder="Ex. Movimento do tímpano em corte"
        />
      </Field>
      <Toggle value={own} disabled={busy} setValue={allow}>
        Posso usar estas imagens neste perfil.
      </Toggle>
      {busy && (
        <Feedback>Convertendo a cena para 30 quadros por segundo. Mantenha esta janela aberta.</Feedback>
      )}
      {error && <Feedback kind="warn">{error}</Feedback>}
    </Dialog>
  )
}
function ChooseScene({ rows, current, close, select, wide, err, e, refresh }) {
  const [q, find] = useState(''),
    [group, set] = useState('')
  const [upload, add] = useState(false)
  if (upload) return <ImportClip {...{ e, refresh, select, close }} back={() => add(false)} />
  if (!rows)
    return (
      <Dialog title="Planos 3D" close={close}>
        <Loading error={err} />
      </Dialog>
    )
  const all = rows.filter((r) => (r.imported ? e.account === r.account : wide || !r.wide))
  const filtered = all.filter(
    (p) => (!group || p.group === group) && key(p.name + ' ' + p.group + ' ' + p.id).includes(key(q)),
  )
  return (
    <Dialog
      title="Escolher plano"
      close={close}
      subtitle={
        current.action || current.text || 'Use a ação mais próxima da fala ou desenhe uma cena inédita.'
      }
      large
      cls="plansdlg"
    >
      <div className="row between">
        <SearchField icon={Search} value={q} setValue={find} hint="Ex. pele, ouvido, estômago" />
        <select aria-label="Grupo de planos" value={group} onChange={(x) => set(x.target.value)}>
          <option value="">Todos os grupos</option>
          {Array.from(new Set<string>(all.map((x) => x.group)))
            .sort()
            .map((v) => (
              <option key={v}>{v}</option>
            ))}
        </select>
        <Btn icon={Film} onClick={() => add(true)}>
          Importar cena
        </Btn>
        <Btn icon={Box} tone="ink" onClick={() => select({ id: 'novo' })}>
          Cena inédita
        </Btn>
      </div>
      <div className="librarygrid scenes">
        {filtered.map((p) => (
          <button
            key={p.id}
            className={'film ' + (current.scene === p.id ? 'selected' : '')}
            onClick={() => select(p)}
            title={p.name}
          >
            <span className="art">
              <img loading="lazy" alt="" src={'/planos/' + p.id + '.jpg'} />
              <span className="dur">{sec(p.seconds)}</span>
            </span>
            <strong>{p.name}</strong>
            <small>{p.group}</small>
          </button>
        ))}
      </div>
      {!filtered.length && (
        <Empty title="Sem resultados">Tente uma palavra mais ampla ou escolha uma cena inédita.</Empty>
      )}
    </Dialog>
  )
}
function AskEditor({ options, data, close, run, modelHint, count }) {
  const { kind, line } = options,
    e = data.edition
  const [model, change] = useState(modelHint.current),
    [desc, notes] = useState(''),
    [refresh, set] = useState(false),
    [visual, allow] = useState(false)
  const [busy, wait] = useState(false),
    [err, fail] = useState(''),
    [limit, batch] = useState(Math.min(3, count))
  const copy = {
    guided:
      'Pesquisa as fontes se estiverem faltando e prepara um roteiro se ainda não houver falas. Depois, desenha até três cenas novas da abertura, gera uma prévia com Faber e pede uma crítica do texto. A amostra fica separada das versões aprovadas.',
    research:
      'O Codex pesquisará fontes públicas e proporá três aberturas. Confira os links e os fatos antes de aprovar.',
    script:
      'As referências e o gancho escolhido orientam as falas. Os planos precisam descrever a ação correta. As cenas inéditas podem ser desenhadas na etapa seguinte.',
    critique:
      'Uma segunda leitura aponta a primeira mudança que vale testar e as falas que precisam de revisão. A decisão continua com você.',
    design:
      'O Codex descreve geometrias e movimentos para o renderizador 3D local. Veja os quatro momentos antes de aceitar o desenho.',
    batch:
      'O Estúdio vai desenhar as cenas pendentes em ordem, uma consulta ao Codex por plano. Confira cada resultado antes de produzir.',
  }
  async function start() {
    try {
      wait(true)
      modelHint.current = model
      await run(kind, { model, notes: desc, refresh, visual, line, limit })
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <Dialog
      title={jnames[kind] + (line ? ' · fala ' + line : '')}
      close={close}
      subtitle={copy[kind]}
      foot={
        <>
          <Btn onClick={close}>Voltar</Btn>
          <Btn tone="main" icon={ArrowRight} onClick={start} busy={busy}>
            {kind === 'guided' ? 'Criar prévia com Faber' : 'Gerar proposta'}
          </Btn>
        </>
      }
    >
      <Model value={model} setValue={change} />
      {kind !== 'research' && (
        <Field label="Orientação adicional">
          <textarea
            value={desc}
            rows={3}
            onChange={(x) => notes(x.target.value)}
            placeholder="Ex. Mantenha a abertura e corte a explicação repetida."
          />
        </Field>
      )}
      {kind === 'batch' && (
        <Field label={'Quantos planos desenhar agora? Há ' + count + ' pendentes.'}>
          <input
            type="number"
            min={1}
            max={Math.min(10, count)}
            value={limit}
            onChange={(x) => batch(+x.target.value)}
          />
        </Field>
      )}
      {kind === 'critique' && e.account === 'manual' && data.current?.files.sheet && (
        <Toggle value={visual} setValue={allow}>
          Enviar também a folha de quadros da versão atual para revisão visual no Codex.
        </Toggle>
      )}
      <Toggle value={refresh} setValue={set}>
        Pedir uma alternativa mesmo se já houver uma proposta para este texto.
      </Toggle>
      <Feedback>
        Usa o limite da assinatura do ChatGPT pelo Codex CLI.{' '}
        {visual
          ? 'O texto e a folha de quadros serão enviados.'
          : 'Só o texto é enviado. O vídeo e o áudio ficam neste Mac.'}{' '}
        Evite dados de pacientes.
      </Feedback>
      {err && <Feedback kind="warn">{err}</Feedback>}
    </Dialog>
  )
}
function Proposal({ proposal: p, doc, data, apply, lock, jump, plans, close, draftStamp }) {
  const r = p.proposal
  const stale =
    p.params?.rev !== data.edition.rev || (p.params?.draftStamp != null && p.params.draftStamp !== draftStamp)
  const [yes, ok] = useState(false)
  const design = p.kind === 'design' || p.kind === 'batch'
  const shots = design
    ? r?.shots
        .map((s, i) => ({ ...s, i }))
        .filter((s) => s.design && (p.kind === 'design' ? s.i === p.line - 1 : !doc.shots[s.i]?.design))
    : r?.shots.map((s, i) => ({ ...s, i }))
  const mismatch =
    p.kind === 'design' &&
    (!doc.shots[p.line - 1] || r?.shots[p.line - 1]?.text !== doc.shots[p.line - 1]?.text)
  return (
    <Dialog
      large
      title={jnames[p.kind] + (p.line ? ' · fala ' + p.line : '')}
      subtitle={p.message}
      close={close}
      foot={
        <>
          {r && (
            <Copy label="Copiar texto" value={p.kind === 'research' ? r.hooks.join('\n') : storyText(r)} />
          )}
          <span className="spacer" />
          <Btn onClick={close}>Fechar</Btn>
          {r && !lock && !mismatch && (
            <Btn tone="main" disabled={stale && !yes} icon={ArrowRight} onClick={apply}>
              Aplicar ao rascunho
            </Btn>
          )}
        </>
      }
    >
      {r && stale && !lock && (
        <Feedback kind="warn">
          <Toggle value={yes} setValue={ok}>
            A produção mudou. Revisei a proposta e quero recuperar o conteúdo desta versão.
          </Toggle>
        </Feedback>
      )}
      {mismatch && (
        <Feedback kind="warn">
          O texto desta fala mudou. Gere uma nova cena para evitar trocar planos.
        </Feedback>
      )}
      {p.kind === 'guided' && (
        <>
          {p.trial ? (
            <div className={'trialGrid ' + data.edition.format}>
              <video
                src={'/previa/' + p.id}
                controls
                playsInline
                preload="auto"
                aria-label="Amostra da abertura com Faber"
              />
              <div className="stacksm">
                <h3>Prova da abertura</h3>
                <small>
                  {p.trial.voice} · {sec(p.trial.duration)} · {fmtStatus(p.trial.count)}
                </small>
                <p>
                  Veja uma vez sem som. Qual pergunta a cena faz? Depois, ouça e confira a primeira resposta.
                </p>
                {p.critique?.firstChange && (
                  <div className="lesson">
                    <b>O primeiro ajuste sugerido</b>
                    <p>{p.critique.firstChange}</p>
                  </div>
                )}
                {p.trial.issues.length > 0 && (
                  <Feedback kind="warn">
                    {p.trial.issues.slice(0, 3).map((x, i) => (
                      <p key={i}>
                        {x.at != null ? sec(x.at) + ' · ' : ''}
                        {x.label}
                      </p>
                    ))}
                  </Feedback>
                )}
                <a className="textlink" href={'/previa/' + p.id + '?baixar'} download="Ensaio.mp4">
                  Baixar a amostra <ArrowRight size={15} />
                </a>
              </div>
            </div>
          ) : (
            <Feedback kind="warn">{p.message}</Feedback>
          )}
          {p.warning && <Feedback kind="warn">{p.warning}</Feedback>}
          {p.watch?.map((msg, i) => (
            <Feedback key={i} kind="warn">
              {msg}
            </Feedback>
          ))}
          {p.critique && (
            <details className="copyInsights">
              <summary>Crítica do roteiro completo</summary>
              <div className="stacksm">
                {Object.entries(labels).map(([k, t]) => (
                  <div key={k}>
                    <b>{t}</b>
                    <p>{p.critique[k]}</p>
                  </div>
                ))}
                {p.critique.checks?.map((x, i) => (
                  <div key={i}>
                    <b>Fala {x.line}</b>
                    <p>
                      {x.observation} {x.suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      )}
      {p.frames > 0 && (
        <div className="frameRow">
          {Array.from({ length: p.frames }, (_, i) => (
            <img key={i} alt={'Momento ' + (i + 1)} src={'/frame/' + p.id + '/' + i} />
          ))}
        </div>
      )}
      {p.kind === 'critique' && (
        <>
          {Object.entries(labels).map(([k, t]) => (
            <div key={k} className="stacksm">
              <h3>{t}</h3>
              <p>{p[k]}</p>
            </div>
          ))}
          {p.checks?.map((s, i) => (
            <div className="note" key={i}>
              <button
                className="textlink"
                onClick={() => {
                  close()
                  jump(Math.max(0, s.line - 1))
                }}
              >
                Fala {s.line}
                <ArrowRight size={15} />
              </button>
              <p>{s.observation}</p>
              <strong>{s.suggestion}</strong>
            </div>
          ))}
        </>
      )}
      {r && !design && (
        <>
          {r.limits && <Feedback>{r.limits}</Feedback>}
          <h3>Ganchos</h3>
          {r.hooks.map((s, i) => (
            <p key={i} className="quote">
              {s}
            </p>
          ))}
          {Object.entries(fields)
            .filter(([k]) => r[k])
            .map(([k, t]) => (
              <div key={k}>
                <b>{t}</b>
                <p>{r[k]}</p>
              </div>
            ))}
          {r.sources.map((s, i) => (
            <div key={i}>
              <Ext href={s.url}>
                Fonte {i + 1} · {s.url.split('/')[2]}
              </Ext>
              <p>{s.note}</p>
            </div>
          ))}
        </>
      )}
      {r && p.kind !== 'research' && (
        <>
          {!design && (
            <h3>
              {fmtStatus(shots.length)} · {r.cover}
            </h3>
          )}
          {shots.map((s) => (
            <div key={s.i} className="proposed">
              <span>{s.i + 1}</span>
              {plans[s.scene] && <img loading="lazy" alt="" src={'/planos/' + s.scene + '.jpg'} />}
              <div>
                <b>{s.text}</b>
                <p>{s.action}</p>
                <small>
                  {plans[s.scene]?.name ||
                    (s.design ? 'Cena nova · ' + s.design.nodes.length + ' elementos' : 'A desenhar')}
                  {s.source ? ' · fonte ' + s.source : ''}
                </small>
              </div>
            </div>
          ))}
          {!design && <p className="pre">{r.caption}</p>}
        </>
      )}
      {r && (
        <Feedback>
          Confirme a precisão, as fontes e a correspondência das imagens. Ao aplicar, o texto substitui o
          rascunho. As versões salvas permanecem no histórico.
        </Feedback>
      )}
    </Dialog>
  )
}
