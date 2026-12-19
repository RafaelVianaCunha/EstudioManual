import React, { useState, useEffect } from 'react'
import {
  Plus,
  CalendarRange,
  ChartLine,
  ArrowUpRight,
  Check,
  CheckCheck,
  Video,
  Clapperboard,
  FolderOpen,
  Upload,
  TriangleAlert,
  Tally3,
  TrendingUp,
  RotateCcw,
  FileText,
  FileDown,
  ExternalLink,
  Send,
  Copy,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  Clock,
  Activity,
  CalendarDays,
  CheckCircle2,
  Package,
  Play,
  Download,
  PlayCircle,
  Eye,
  FileCheck2,
  Lightbulb,
  Newspaper,
  CopyPlus,
  ChevronRight,
  ArrowRight,
  LayoutList,
  Star,
  RefreshCw,
  Link as LinkIcon,
  Info,
  Bookmark,
  BookmarkCheck,
  Compass,
  Mic2,
  NotebookTabs,
  Film,
  SquarePlay,
  Globe,
  KeyRound,
  DatabaseBackup,
  Shield,
  CloudDownload,
  ChartNoAxesCombined,
  PenLine,
  ArchiveRestore,
  FolderSync,
  Database,
  LibraryBig,
  CircleHelp,
  BookOpen,
  Pause,
  X,
  Undo2,
  Youtube,
  Box,
  ChartBar,
  MonitorPlay,
  ClipboardCheck,
  FilePen,
  CalendarCheck,
} from 'lucide-react'
import {
  useStudio,
  api,
  useData,
  Btn,
  Field,
  Header,
  Toggle,
  Art,
  Seg,
  Copy as CopyBtn,
  Feedback,
  Loading,
  Dialog,
  Confirm,
  Empty,
  Badge,
  Progress,
  Ext,
  Search as SearchField,
  NavTabs,
  Net,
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
  day,
  elapsed,
  sec,
  num,
  compact,
  key,
  actionTab,
  jnames,
  Model,
  states,
  nets,
  inQueue,
} from './common'
const sources = { news: 'Google Notícias', youtube: 'YouTube', trends: 'Google Trends' }
const women = ['Ciclo menstrual', 'Menopausa', 'Gravidez e fertilidade', 'Saúde íntima', 'Saúde urinária']
export function Discover() {
  const { revision, task, active, act, open, account, run, toast, items, base } = useStudio()
  const acct = account === 'all' ? 'manual' : account
  const [data, , err] = useData('radar', revision)
  const [tab, change] = useState('ideas'),
    [filter, category] = useState(''),
    [q, find] = useState(''),
    [query, search] = useState(''),
    [filterTerm, setTerm] = useState(''),
    [amount, limit] = useState(24)
  const [modal, show] = useState(''),
    [selected, select] = useState<string[]>([]),
    [model, setModel] = useState('luna'),
    [refresh, renew] = useState(false)
  const [sort, order] = useState('rate'),
    [list, index] = useState('')
  if (!data) return <Loading error={err} />
  const rows = data.items as any[]
  const byID = Object.fromEntries(rows.map((x) => [x.id, x]))
  const feeds = data.pitches.filter((j) => j.result.account === acct)
  const last = feeds.find((j) => j.id === list) || feeds[0]
  const pitch = last?.result.pitches || []
  const allTopics = [...new Set(rows.flatMap((x) => x.topics))].sort()
  const hits = rows.filter(
    (x) =>
      (tab === 'all' || (tab === 'saved' && x.saved) || tab === x.feed) &&
      (!filter || x.subject === filter) &&
      (!filterTerm || x.topics.includes(filterTerm)) &&
      key(x.title + ' ' + x.source + ' ' + x.term).includes(key(q)),
  )
  const visible = hits
    .slice()
    .sort((a, b) =>
      tab === 'youtube' && sort !== 'recent'
        ? (b.extra[sort] ?? -1) - (a.extra[sort] ?? -1)
        : +new Date(b.published) - +new Date(a.published),
    )
  const ideas = () => {
    let unique = new Set(),
      result = []
    const vals = rows.filter(
      (x) =>
        x.subject !== 'Outros assuntos' &&
        !x.exists &&
        !key(x.title).includes('quiz') &&
        (acct === 'manual' || women.includes(x.subject)),
    )
    vals.sort(
      (a, b) =>
        b.saved - a.saved ||
        (b.extra.rate || 0) - (a.extra.rate || 0) ||
        +new Date(b.published) - +new Date(a.published),
    )
    for (let r of vals)
      if (!unique.has(r.subject)) {
        unique.add(r.subject)
        result.push(r.id)
      }
    return Array.from(new Set([...result, ...vals.map((x) => x.id)])).slice(0, 16)
  }
  const openPitch = () => {
    const ids = selected.length ? selected : tab === 'ideas' ? ideas() : visible.slice(0, 15).map((x) => x.id)
    if (!ids.length) return toast('Selecione ao menos uma referência.', true)
    select(ids)
    show('pitch')
  }
  const busy = active.some((j) => ['news', 'search'].includes(j.kind)),
    inProgress = active.some((j) => j.kind === 'pitch')
  function setTab(k) {
    change(k)
    setTerm('')
    category('')
    find('')
    limit(24)
  }
  const ask = async (kind) => {
    if (query.trim().length < 2) return toast('Escreva um tema com ao menos duas letras.', true)
    const r = await task(kind, { term: query.trim() })
    if (r) {
      setTab(kind === 'search' ? 'youtube' : 'news')
      setTerm(query.trim())
      show('')
    }
  }
  const suggest = async () => {
    const r = await task('pitch', { ids: selected, account: acct, model, refresh })
    if (r) {
      show('')
      select([])
      setTab('ideas')
      index('')
    }
  }
  const chooseSignal = (id) => {
    if (selected.includes(id)) select(selected.filter((i) => i !== id))
    else if (selected.length < 22) select([...selected, id])
    else toast('Selecione até 22 sinais por comparação.', true)
  }
  const pick = (value, s) => {
    const seed = {
      title: value.title,
      account: acct,
      brief: [
        value.question,
        value.action,
        'Por que testar? ' + value.reason,
        'Cuidado editorial. ' + value.risk,
      ].join('\n\n'),
      goal: value.hypothesis,
    }
    open('topic', { signal: s, seed })
  }
  const tabs = [
    ['ideas', 'Ideias', Lightbulb],
    ['youtube', 'Vídeos em alta', Youtube],
    ['news', 'Notícias', Newspaper],
    ['trends', 'Buscas no Brasil', TrendingUp],
    ['saved', 'Salvos', Bookmark, rows.filter((x) => x.saved).length],
    ['all', 'Todos'],
  ]
  return (
    <>
      <Header
        title="Descobrir"
        note={'Sinais públicos para ' + accounts[acct] + ' · atualizado em ' + fullDate(data.last?.at)}
      >
        <Btn icon={RefreshCw} busy={busy} onClick={() => task('news')}>
          Atualizar radar
        </Btn>
        <Btn icon={Search} tone="ink" onClick={() => show('search')}>
          Buscar tema
        </Btn>
      </Header>
      <NavTabs value={tab} on={setTab} tabs={tabs} />
      {data.last?.errors?.length > 0 && (
        <Feedback kind="warn">
          Fontes indisponíveis na última atualização · {data.last.errors.join(', ')}
        </Feedback>
      )}
      {tab === 'ideas' ? (
        <div className="sectionbar stack">
          <div className="row between">
            <div className="stacksm">
              <h2>Pautas para testar</h2>
              <small>
                {last
                  ? 'Propostas do Codex CLI de ' + fullDate(last.created)
                  : 'Compare notícias, buscas e vídeos recentes.'}
              </small>
            </div>
            <div className="row">
              {feeds.length > 1 && (
                <select
                  aria-label="Rodada de ideias"
                  value={last?.id}
                  onChange={(x) => index(x.target.value)}
                >
                  {feeds.map((x) => (
                    <option key={x.id} value={x.id}>
                      {fullDate(x.created)}
                    </option>
                  ))}
                </select>
              )}
              <Btn tone="main" busy={inProgress} icon={Lightbulb} onClick={openPitch}>
                {selected.length ? 'Comparar ' + selected.length + ' sinais' : 'Novas ideias'}
              </Btn>
            </div>
          </div>
          {inProgress && (
            <Feedback>
              O Codex está comparando os sinais selecionados. Acompanhe em{' '}
              <a className="textlink" href="#tarefas">
                Tarefas
              </a>
              .
            </Feedback>
          )}
          <div className="ideas">
            {pitch.map((x, i) => {
              const signal = byID[x.signal],
                existing = items.find((e) => key(e.title) === key(x.title))
              return (
                <article key={i} className="panel idea">
                  <div className="row between">
                    <span className="ideaNum">0{i + 1}</span>
                    {signal && (
                      <Ext href={signal.url}>
                        {sources[signal.feed]} · {day(signal.published)}
                      </Ext>
                    )}
                  </div>
                  <h2>{x.title}</h2>
                  <div className="gesture">
                    <Clapperboard size={17} />
                    <div>
                      <b>Primeiros dois segundos</b>
                      <p>{x.action}</p>
                    </div>
                  </div>
                  <p>{x.reason}</p>
                  <details className="details">
                    <summary>O que testar e o que conferir</summary>
                    <div className="stacksm">
                      <b>Hipótese</b>
                      <p>{x.hypothesis}</p>
                      <b>Risco de interpretação</b>
                      <p>{x.risk}</p>
                      {signal && (
                        <small>
                          {signal.title} · {signal.source}
                        </small>
                      )}
                    </div>
                  </details>
                  <div className="row between">
                    <small>
                      {signal?.extra?.rate != null
                        ? num(signal.extra.rate) + ' visualizações/h observadas'
                        : signal?.subject || 'Hipótese editorial'}
                    </small>
                    {existing ? (
                      <a className="btn sm" href={urlVideo(existing.id, actionTab(existing))}>
                        Abrir pauta
                      </a>
                    ) : (
                      <Btn small icon={Plus} onClick={() => pick(x, signal)}>
                        Criar pauta
                      </Btn>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
          {!pitch.length && (
            <div className="panel">
              <Empty
                icon={Lightbulb}
                title="Escolha os sinais que merecem um teste"
                act={
                  <Btn icon={Lightbulb} onClick={openPitch} busy={inProgress}>
                    Propor temas
                  </Btn>
                }
              >
                O Codex sugere assuntos originais e aponta o que checar antes do roteiro.
              </Empty>
            </div>
          )}
          <div className="row between">
            <h2>Assuntos nas fontes</h2>
            <button className="textlink" onClick={() => setTab('all')}>
              Ver todos os sinais <ArrowRight size={16} />
            </button>
          </div>
          <div className="clustergrid">
            {(data.groups || [])
              .slice()
              .sort((a, b) =>
                acct === 'rafaela' ? Number(women.includes(b.title)) - Number(women.includes(a.title)) : 0,
              )
              .map((x) => (
                <button
                  key={x.title}
                  onClick={() => {
                    setTab('all')
                    category(x.title)
                  }}
                >
                  <div>
                    <strong>{x.title}</strong>
                    <small>
                      {x.signals.length} sinais · {x.sources} {x.sources === 1 ? 'origem' : 'origens'}
                    </small>
                  </div>
                  <ChevronRight size={16} />
                </button>
              ))}
          </div>
          <small>
            Os assuntos agrupam termos dos títulos. A frequência observa apenas a amostra local e pode incluir
            republicações. Um sinal de interesse não é prova científica nem garantia de alcance.
          </small>
        </div>
      ) : (
        <>
          <div className="sectionbar row between">
            <div className="row compactfilter">
              <SearchField
                icon={Search}
                value={q}
                setValue={(v) => {
                  find(v)
                  limit(24)
                }}
                hint="Filtrar por título ou fonte"
              />
              <select aria-label="Assunto" value={filter} onChange={(x) => category(x.target.value)}>
                <option value="">Todos os assuntos</option>
                {[...new Set<string>(rows.map((x) => x.subject).filter(Boolean))].sort().map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <select aria-label="Consulta" value={filterTerm} onChange={(x) => setTerm(x.target.value)}>
                <option value="">Todas as buscas</option>
                {[...new Set([filterTerm, ...allTopics])].filter(Boolean).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              {tab === 'youtube' && (
                <select value={sort} aria-label="Ordenação" onChange={(x) => order(x.target.value)}>
                  <option value="rate">Crescimento por hora</option>
                  <option value="views">Visualizações</option>
                  <option value="recent">Mais recentes</option>
                </select>
              )}
            </div>
            <div className="row">
              {!!selected.length && (
                <button className="textlink" onClick={() => select([])}>
                  Limpar
                </button>
              )}
              <Btn icon={Lightbulb} tone="main" small onClick={openPitch} busy={inProgress}>
                {selected.length ? 'Comparar ' + selected.length : 'Comparar sinais'}
              </Btn>
            </div>
          </div>
          {tab === 'youtube' && (
            <div className="row between">
              <p className="muted grow">
                Vídeos dos últimos sete dias na busca do YouTube. O ritmo por hora é a variação entre duas
                coletas com pelo menos 30 minutos de intervalo.
              </p>
              <Btn
                small
                icon={RefreshCw}
                busy={busy}
                onClick={() => task('search', { term: filterTerm || 'saúde corpo humano' })}
              >
                Medir outra vez
              </Btn>
            </div>
          )}
          {tab === 'trends' && (
            <small>
              Assuntos buscados no Brasil, inclusive fora da saúde. O valor exibido vem do Google Trends.
            </small>
          )}
          {tab === 'news' && (
            <small>
              Use notícias como ponto de partida. Confira a orientação clínica em fontes primárias.
            </small>
          )}
          <div className="row between sectionbar">
            <b>
              {visible.length} {visible.length === 1 ? 'referência' : 'referências'}
            </b>
            {filterTerm && (
              <button className="textlink" onClick={() => setTerm('')}>
                Remover filtro “{filterTerm}”
              </button>
            )}
          </div>
          <div className="signalList">
            {visible.slice(0, amount).map((x) => (
              <div key={x.id} className={'signal ' + (selected.includes(x.id) ? 'on' : '')}>
                <input
                  aria-label={'Comparar ' + x.title}
                  type="checkbox"
                  checked={selected.includes(x.id)}
                  onChange={() => chooseSignal(x.id)}
                />
                <div className="stacksm">
                  <div className="submeta">
                    <span>{x.source}</span>
                    <span>{fullDate(x.published)}</span>
                    <span>{x.subject}</span>
                  </div>
                  <Ext cls="headline" href={x.url}>
                    {x.title}
                  </Ext>
                </div>
                <div className="signalstat">
                  {x.feed === 'youtube' ? (
                    <>
                      <b>
                        {x.extra.rate != null
                          ? (x.extra.rate > 0 ? '+' : '') + num(x.extra.rate) + '/h'
                          : num(x.extra.views)}
                      </b>
                      <small>
                        {x.extra.rate != null
                          ? compact(x.extra.views) + ' vistas · ' + num(x.extra.span) + ' h entre leituras'
                          : 'visualizações · ' + elapsed(x.extra.seconds)}
                      </small>
                    </>
                  ) : x.heat ? (
                    <>
                      <b>{x.heat}</b>
                      <small>buscas</small>
                    </>
                  ) : (
                    <small>{x.topics[0]}</small>
                  )}
                </div>
                <div className="row tight end">
                  <Btn
                    small
                    icon={x.saved ? BookmarkCheck : Bookmark}
                    tone={x.saved ? 'ink' : 'quiet'}
                    title={x.saved ? 'Retirar de salvos' : 'Salvar sinal'}
                    onClick={() => run('star', { id: x.id }, true)}
                  />
                  {x.exists ? (
                    <a className="btn sm" href={urlVideo(x.exists, 'roteiro')}>
                      Abrir
                    </a>
                  ) : (
                    <Btn small icon={Plus} onClick={() => open('topic', { signal: x })}>
                      Pauta
                    </Btn>
                  )}
                </div>
              </div>
            ))}
          </div>
          {visible.length > amount && (
            <div className="sectionbar row">
              <Btn icon={Plus} onClick={() => limit((n) => n + 24)}>
                Ver mais sinais
              </Btn>
            </div>
          )}
          {!visible.length && (
            <Empty
              title={busy ? 'Carregando a pesquisa…' : 'Nenhum sinal encontrado'}
              act={
                <Btn icon={Search} onClick={() => show('search')}>
                  Procurar tema
                </Btn>
              }
            >
              Altere os filtros ou faça outra consulta.
            </Empty>
          )}
        </>
      )}
      {modal === 'search' && (
        <Dialog
          title="Buscar um tema"
          subtitle="Escolha uma consulta de notícias no Brasil ou vídeos recentes do YouTube."
          close={() => show('')}
          foot={
            <>
              <Btn icon={Newspaper} busy={busy} onClick={() => ask('news')}>
                Buscar notícias
              </Btn>
              <Btn icon={Youtube} tone="main" busy={busy} onClick={() => ask('search')}>
                Buscar no YouTube
              </Btn>
            </>
          }
        >
          <Field label="Assunto">
            <input
              autoFocus
              value={query}
              onChange={(e) => search(e.target.value)}
              maxLength={110}
              placeholder="Ex. sono, mpox, alimentação…"
            />
          </Field>
          <small>
            A busca do YouTube utiliza a cota da conexão existente do Manual. A consulta de notícias é
            pública. A seleção é nacional e pode retornar títulos em outros idiomas.
          </small>
        </Dialog>
      )}
      {modal === 'pitch' && (
        <Dialog
          title="Propor ideias para o canal"
          subtitle="Escolha as referências que vale comparar. A proposta ainda precisará de pesquisa e revisão."
          close={() => show('')}
          foot={
            <>
              <Btn onClick={() => show('')}>Voltar</Btn>
              <Btn
                icon={Lightbulb}
                tone="main"
                busy={inProgress}
                disabled={!selected.length}
                onClick={suggest}
              >
                Comparar {selected.length} sinais
              </Btn>
            </>
          }
        >
          <Model value={model} setValue={setModel} />
          <Toggle value={refresh} setValue={renew}>
            Pedir ideias diferentes para estes mesmos sinais
          </Toggle>
          <small>
            O CLI enviará os títulos e indicadores públicos ao Codex pela assinatura do ChatGPT. O canal
            escolhido é {accounts[acct]}.
          </small>
          <div className="stacksm">
            {selected.map((i) => (
              <div className="row nowrap" key={i}>
                <span className="grow">{byID[i]?.title}</span>
                <Btn small tone="quiet" icon={X} title="Retirar" onClick={() => chooseSignal(i)} />
              </div>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}

export function Settings() {
  const { revision, task, active, run, act, base } = useStudio()
  const [data, , err] = useData('settings', revision)
  const [form, change] = useState(''),
    [secret, type] = useState(''),
    [save, persist] = useState(true)
  const [analytic, scope] = useState(false),
    [cc, allow] = useState(false),
    [error, fail] = useState(''),
    [busy, wait] = useState(false)
  if (!data) return <Loading error={err} />
  const s = data.services
  const tag = (v, on = 'Conectado', off = 'Configurar') => (
    <Badge value={v ? 'good' : 'queued'} text={v ? on : off} />
  )
  const doing = (k) => active.some((j) => j.kind === k)
  function toggle(x) {
    type('')
    fail('')
    scope(!!s.analytics)
    allow(!!s.cc)
    change(x)
  }
  const close = () => toggle('')
  const sync = async () => {
    wait(true)
    fail('')
    try {
      if (form === 'buffer') await act('buffer-key', { key: secret, save })
      else await act('job', { kind: 'connect', analytics: analytic, cc })
      close()
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  const integrations = [
    [
      'codex',
      'Codex CLI',
      'Pesquisa, assuntos, roteiro e crítica. Usa a assinatura do ChatGPT. O padrão é Luna e há uma opção de revisão com Sol.',
    ],
    [
      'nicolas',
      'Nicolas · ElevenLabs',
      'Voz do Manual no Full HD. A compra exige sua confirmação do texto. A locução idêntica é reaproveitada.',
    ],
    ['faber', 'Faber · prévias', 'Narração guia em português, executada neste Mac.'],
    ['ffmpeg', 'FFmpeg e FFprobe', 'Montagem, codificação, leitura dos quadros e medição de áudio.'],
    [
      'recorder',
      'Voz em Cena',
      'A guia da Dra. Rafaela reúne vídeo e teleprompter. Escolha a tomada depois de assistir.',
    ],
  ]
  return (
    <>
      <Header title="Ajustes" note="As produções, os arquivos e o histórico ficam neste Mac." />
      <div className="halves settings">
        <section className="stack">
          <div className="panel stack">
            <div className="row between">
              <h2>YouTube</h2>
              {tag(s.youtube, 'Acesso localizado')}
            </div>
            <small>@manualdeserhumano · último retorno em {fullDate(base.youtube?.at)}</small>
            <p>
              {base.youtube?.matched ?? 0} vídeos vinculados e {base.youtube?.public ?? 0} públicos na última
              leitura.
            </p>
            <div className="row between">
              <span>Retenção pelo Analytics</span>
              {tag(s.analytics, 'Permitido', 'Sem permissão')}
            </div>
            <div className="row between">
              <span>Envio de legendas opcionais</span>
              {tag(s.cc, 'Permitido', 'Sem permissão')}
            </div>
            <div className="row">
              <Btn icon={ShieldCheck} busy={doing('connect')} onClick={() => toggle('youtube')}>
                {s.youtube ? 'Configurar acessos' : 'Conectar canal'}
              </Btn>
              <Btn
                icon={RefreshCw}
                busy={doing('youtube')}
                disabled={!s.youtube}
                onClick={() => task('youtube')}
              >
                Atualizar
              </Btn>
            </div>
            {base.youtube?.unmatched?.length > 0 && (
              <details className="details">
                <summary>Sem vínculo local · {base.youtube.unmatched.length}</summary>
                <div className="stacksm">
                  {base.youtube.unmatched.map((v) => (
                    <Ext href={'https://studio.youtube.com/video/' + v.id + '/edit'} key={v.id}>
                      {v.title}
                    </Ext>
                  ))}
                </div>
              </details>
            )}
          </div>
          <div className="panel stack">
            <div className="row between">
              <h2>Instagram e TikTok</h2>
              {tag(s.buffer, 'Chave localizada')}
            </div>
            <p>
              O conector do Buffer usa somente os perfis do Manual. Há conferência de conta e de duplicidades
              antes de enviar.
            </p>
            {base.buffer && (
              <small>
                Última leitura em {fullDate(base.buffer.at)} · {base.buffer.checked} registros ·{' '}
                {base.buffer.readings} medições · {base.buffer.linked || 0} novos vínculos ·{' '}
                {base.buffer.missing || 0} sem correspondência ·{' '}
                {base.buffer.failed + (base.buffer.metricErrors || 0)} falhas
              </small>
            )}
            {base.buffer?.listUnavailable && (
              <Feedback kind="warn">
                A listagem de publicações não ficou disponível. O Estúdio consultou os recibos individuais.
              </Feedback>
            )}
            {base.buffer?.metrics === false && (
              <Feedback>
                O Buffer não liberou os indicadores nesta consulta. Confira os horários e registre os
                resultados pelos Insights.
              </Feedback>
            )}
            <small>
              Para recuperar vídeos antigos, o Estúdio compara os links exatos nas 200 publicações mais
              recentes do Instagram e TikTok. Os agendamentos antigos do YouTube são lidos pelo recibo.
            </small>
            {!s.buffer && (
              <Feedback>
                Os recibos históricos estão disponíveis. A leitura atual do Buffer precisa de uma chave válida
                neste Mac.
              </Feedback>
            )}
            <div className="row">
              <Btn icon={KeyRound} onClick={() => toggle('buffer')}>
                {s.buffer ? 'Atualizar chave' : 'Conectar Buffer'}
              </Btn>
              <Btn
                icon={RefreshCw}
                busy={doing('buffer')}
                disabled={!s.buffer}
                onClick={() => task('buffer')}
              >
                Conferir recibos
              </Btn>
            </div>
          </div>
          {data.receipts.length > 0 && (
            <div className="panel stack">
              <h3>Histórico e recibos para conferir</h3>
              {data.receipts.map((r, i) => (
                <div key={i} className="lesson">
                  <Net name={r.network} label />
                  <small>
                    Arquivo {r.hash} · {r.note}
                  </small>
                  <span className="break">{r.value}</span>
                </div>
              ))}
              <small>O Estúdio preserva registros incertos e não supõe que um arquivo foi entregue.</small>
            </div>
          )}
        </section>
        <aside className="stack">
          <div className="panel stack">
            <h2>Ferramentas de produção</h2>
            {integrations.map(([k, title, note]) => (
              <div key={k} className="lesson">
                <div className="row between">
                  <b>{title}</b>
                  {tag(s[k], 'Localizado', 'Verificar')}
                </div>
                <small>{note}</small>
              </div>
            ))}
          </div>
          <div className="panel stack">
            <h2>Dados locais</h2>
            <div className="meters">
              <div>
                <strong>{base.sync?.linked || 0}</strong>
                <small>itens vinculados</small>
              </div>
              <div>
                <strong>{base.sync?.receipts || 0}</strong>
                <small>recibos lidos</small>
              </div>
              <div>
                <strong>{data.free} GB</strong>
                <small>livres no Mac</small>
              </div>
            </div>
            <p>Última leitura da videoteca em {fullDate(base.sync?.at)}.</p>
            <div className="row">
              <Btn icon={FolderSync} busy={doing('sync')} onClick={() => task('sync')}>
                Sincronizar acervo
              </Btn>
              <Btn icon={FolderOpen} onClick={() => run('show', { what: 'gallery' })}>
                Abrir original
              </Btn>
            </div>
            <hr />
            <p>
              Uma cópia do banco preserva textos, versões, decisões, caminhos e medições. Os arquivos de mídia
              precisam de cópia própria.
            </p>
            {data.backup && (
              <small>
                Última cópia em {fullDate(data.backup.at)} · {data.backup.name}
              </small>
            )}
            <div className="row">
              <Btn icon={DatabaseBackup} busy={doing('backup')} onClick={() => task('backup')}>
                Copiar banco
              </Btn>
              <Btn icon={FolderOpen} onClick={() => run('show', { what: 'backup' })}>
                Abrir pasta
              </Btn>
            </div>
          </div>
          {data.archived.length > 0 && (
            <div className="panel stack">
              <h3>Arquivadas</h3>
              {data.archived.map((x) => (
                <div className="row between" key={x.id}>
                  <span className="grow">{x.title}</span>
                  <Btn icon={ArchiveRestore} small onClick={() => run('restore', { project: x.id })}>
                    Reativar
                  </Btn>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
      {form && (
        <Dialog
          title={form === 'buffer' ? 'Conectar o Buffer' : 'Configurar YouTube'}
          close={close}
          foot={
            <>
              <Btn disabled={busy} onClick={close}>
                Cancelar
              </Btn>
              <Btn busy={busy} icon={LinkIcon} tone="main" onClick={sync}>
                {form === 'buffer' ? 'Verificar perfis' : 'Abrir autorização do Google'}
              </Btn>
            </>
          }
        >
          {form === 'buffer' ? (
            <>
              <Field
                label="Chave pessoal do Buffer"
                help="A chave é usada pelo servidor local. Nunca aparece no catálogo."
              >
                <input
                  type="password"
                  autoComplete="off"
                  value={secret}
                  onChange={(e) => type(e.target.value)}
                  placeholder="Cole a chave aqui"
                />
              </Field>
              <Toggle value={save} setValue={persist}>
                Guardar no Chaves do macOS após confirmar os dois perfis
              </Toggle>
              <Feedback>
                Os canais precisam pertencer ao Manual de Ser Humano. Você poderá importar métricas
                disponíveis ou completar os dados dos Insights manualmente.
              </Feedback>
            </>
          ) : (
            <>
              <p>
                Selecione o canal Manual de Ser Humano no navegador. Os acessos atuais serão mantidos se a
                confirmação falhar.
              </p>
              <Toggle value={analytic} setValue={scope} disabled={s.analytics}>
                Permitir leitura de retenção e tempo assistido com o YouTube Analytics.
              </Toggle>
              <Toggle value={cc} setValue={allow} disabled={s.cc}>
                Permitir envio de CC com o escopo ampliado de edição do YouTube. Ele também concede acesso à
                gestão de vídeos, comentários e legendas.
              </Toggle>
              <Feedback>
                O upload e a identificação do canal fazem parte da conexão base. O Analytics pode precisar ser
                habilitado no projeto do Google Cloud.
              </Feedback>
            </>
          )}
          {error && <Feedback kind="warn">{error}</Feedback>}
        </Dialog>
      )}
    </>
  )
}
export function Tasks() {
  const { jobs, index, act, run, base } = useStudio()
  const [tab, filter] = useState('all'),
    [current, set] = useState<any>()
  const [data, , err] = useData(current ? 'job/' + current.id : '')
  const selected = jobs.filter(
    (j) =>
      tab === 'all' ||
      (tab === 'active' && inQueue(j)) ||
      (tab === 'failed' && ['error', 'interrupted'].includes(j.state)),
  )
  return (
    <>
      <Header
        title="Tarefas"
        note="A fila processa um trabalho por vez neste Mac. Deixe o Estúdio aberto até a conclusão."
      />
      <NavTabs
        value={tab}
        on={filter}
        tabs={[
          ['all', 'Recentes'],
          ['active', 'Em andamento', null, jobs.filter(inQueue).length],
          [
            'failed',
            'Para conferir',
            null,
            jobs.filter((j) => ['error', 'interrupted'].includes(j.state)).length,
          ],
        ]}
      />
      <div className="stack sectionbar">
        {selected.map((j) => {
          const e = index[j.edition],
            running = inQueue(j)
          const tab = ['script', 'critique', 'guided', 'research', 'frames', 'design', 'batch'].includes(
            j.kind,
          )
            ? 'roteiro'
            : ['send', 'dist'].includes(j.kind)
              ? 'publicar'
              : 'revisao'
          return (
            <section key={j.id} className="panel stacksm">
              <div className="row between">
                <div className="row">
                  <h3>{jnames[j.kind]}</h3>
                  <Badge value={j.state} text={states[j.state]} />
                </div>
                <small>{fullDate(j.created)}</small>
              </div>
              {e && (
                <a href={urlVideo(j.edition, tab)} className="textlink">
                  {shortTitle(e.title)}
                  <ArrowRight size={14} />
                </a>
              )}
              <p className={j.state === 'error' ? 'high' : 'muted'}>{j.message}</p>
              {running && <Progress j={j} />}
              <div className="row end">
                {running && !['send', 'final', 'guide', 'connect', 'gallery', 'backup'].includes(j.kind) && (
                  <Btn
                    small
                    icon={X}
                    disabled={j.state === 'cancelling'}
                    onClick={() => run('stop', { id: j.id })}
                  >
                    Cancelar
                  </Btn>
                )}
                {j.kind === 'pitch' && j.state === 'done' && (
                  <a className="btn sm" href="#radar">
                    Ver ideias
                  </a>
                )}
                {!running && (
                  <Btn small tone="quiet" icon={Info} onClick={() => set(j)}>
                    Detalhes
                  </Btn>
                )}
              </div>
            </section>
          )
        })}
        {!selected.length && (
          <Empty icon={CheckCircle2} title="Nenhuma tarefa nesta seleção">
            As gerações e consultas do Estúdio aparecem aqui.
          </Empty>
        )}
      </div>
      {current && (
        <Dialog title={jnames[current.kind]} close={() => set(null)}>
          {data ? (
            <>
              <div className="row between">
                <Badge value={data.state} text={states[data.state]} />
                <small>
                  {fullDate(data.created)} a {fullDate(data.updated)}
                </small>
              </div>
              <p>{data.message}</p>
              {data.result.account && <p>Perfil · {accounts[data.result.account]}</p>}
              {data.params.model && <p>Modelo · {data.params.model === 'luna' ? 'Luna' : 'Sol'}</p>}
              {data.result.warnings?.map((q, i) => (
                <Feedback key={i} kind="warn">
                  {q}
                </Feedback>
              ))}
              {data.result.errors?.length > 0 && (
                <Feedback kind="warn">{data.result.errors.join(', ')}</Feedback>
              )}
              {data.result.issues?.map((x, i) => (
                <Feedback key={i} kind="warn">
                  {x.label}
                </Feedback>
              ))}
              <small>Registro {data.id}</small>
            </>
          ) : (
            <Loading error={err} />
          )}
        </Dialog>
      )}
    </>
  )
}
export function Help() {
  const { open, items, account } = useStudio()
  const pilot = items.find((e) => e.catalog === 51)
  const [samples] = useData('examples')
  const steps = [
    [
      Compass,
      'Escolha uma dúvida',
      'Em Descobrir, abra os sinais de uma fonte ou marque até 22 referências. Compare os motivos para compartilhar e crie uma pauta. Também dá para partir de um assunto próprio em Nova pauta.',
      '#radar',
      'Ver sinais',
    ],
    [
      Clapperboard,
      'Crie um ensaio da abertura',
      'Em Roteiro e cenas, use Da pauta à prévia. A ferramenta pesquisa fontes, propõe falas, desenha até três cenas novas e monta um teste com Faber. Se houver falas no rascunho, a prévia usa o seu texto. Compare as sugestões antes de aplicar.',
    ],
    [
      NotebookTabs,
      'Revise a promessa e as fontes',
      'Em Roteiro e cenas, pesquise aberturas ou escreva à mão. Verifique se cada afirmação de saúde bate com a página citada. Aplique a proposta e salve uma versão.',
    ],
    [
      Box,
      'Mostre a ação em 3D',
      'Cada fala tem uma ação, um plano e controles de som. Em Cena inédita, veja os quadros antes de incluir o desenho. Se um detalhe for complexo, importe uma renderização autoral em Arquivos e ações.',
      '#videoteca/planos',
      'Explorar planos',
    ],
    [
      Clapperboard,
      'Teste só o começo',
      'Aprove o roteiro e gere a POC curta com o Faber. Assista sem som, depois com áudio. Uma nota pode marcar o quadro exato. Peça ajustes ou aprove para fazer a versão completa.',
    ],
    [
      CameraIcon,
      'Grave a apresentadora',
      'Para a Dra. Rafaela, aprove a POC completa, prepare a guia no Voz em Cena e escolha a última tomada. Confira a composição da médica com a animação e o sincronismo do áudio.',
    ],
    [
      ClipboardCheck,
      'Finalize com a voz certa',
      'Para o Manual, o Full HD usa o Nicolas e pede confirmação antes de gastar créditos com uma nova locução. Assista ao mestre, confira os avisos técnicos e valide capa, direitos, perfil e referências.',
    ],
    [
      CalendarDays,
      'Planeje a saída',
      'Monte a cópia de distribuição e escolha os destinos. Simule o envio antes de autorizar cada rede. Para postar por fora, baixe o pacote e vincule o link público na volta.',
      '#agenda',
      'Conferir agenda',
    ],
    [
      ChartLine,
      'Feche o ciclo',
      'Em Resultados, cole os indicadores dos Insights ou importe o CSV. Registre leituras em 1 h, 24 h, 72 h e 7 dias. Abra uma medição, escolha o indicador e use Testar em outra pauta. A referência fica vinculada ao novo vídeo para comparação no mesmo período. Confira a curva de retenção antes de atribuir o resultado a uma cena.',
      '#resultados',
      'Ver medições',
    ],
  ]
  return (
    <>
      <Header title="Como usar o Estúdio" note="Da primeira pergunta à próxima decisão de produção.">
        <Btn icon={Plus} tone="ink" onClick={() => open('topic')}>
          Começar uma pauta
        </Btn>
      </Header>
      {location.hash.startsWith('#ajuda/exemplos') && <Samples samples={samples} pilot={pilot} />}
      <div className="publayout">
        <section className="panel stack">
          {steps.map(([Icon, title, body, href, link]: any, i) => (
            <div className="guideRow" key={i}>
              <div>
                <Icon size={22} />
              </div>
              <section>
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{body}</p>
                {href && (
                  <a className="textlink" href={href}>
                    {link}
                    <ArrowRight size={14} />
                  </a>
                )}
              </section>
            </div>
          ))}
        </section>
        <aside className="stack">
          {samples?.length > 0 && (
            <div className="panel stacksm">
              <h3>Do roteiro ao vídeo</h3>
              <p>Veja a abertura de um tema novo e compare três etapas do vídeo da mpox.</p>
              <a href="#ajuda/exemplos" className="btn main">
                <PlayCircle size={17} /> Assistir às demonstrações
              </a>
            </div>
          )}
          {pilot && (
            <div className="panel stack">
              <h3>Exemplo do próprio canal</h3>
              <a className="miniEntry flat" href={urlVideo(pilot.id)}>
                <Art v={pilot.asset} />
                <span>
                  <b>Mpox</b>
                  <small>Assistir ao vídeo de referência</small>
                </span>
                <PlayCircle size={19} />
              </a>
              <p>
                Veja o contraste da abertura, a resposta perto dos 5 s e a segunda pergunta perto dos 9 s.
                Compare com a curva real antes de atribuir o resultado a esses cortes.
              </p>
              <a href={urlVideo(pilot.id, 'resultado')} className="textlink">
                Conferir dados da mpox <ArrowRight size={14} />
              </a>
            </div>
          )}
          <div className="panel stacksm">
            <h3>O que fica no Mac</h3>
            <p className="muted">
              Rascunhos, decisões, montagem, Faber e conferência técnica funcionam localmente. Pesquisa,
              Codex, ElevenLabs e as redes dependem dos respectivos serviços. O envio de quadros ao Codex é
              opcional.
            </p>
            <a href="#ajustes" className="textlink">
              Acessos e segurança <ArrowRight size={14} />
            </a>
          </div>
          <div className="panel stacksm">
            <h3>Atalhos</h3>
            <p>
              <kbd>⌘ K</kbd> Buscar vídeo
            </p>
            <p>
              <kbd>Esc</kbd> Fechar janela
            </p>
            <p className="muted">No player, use as setas ao lado do tempo para andar um quadro.</p>
          </div>
        </aside>
      </div>
    </>
  )
}
const CameraIcon = Video

function Samples({ samples, pilot }) {
  const { act } = useStudio()
  const [busy, lock] = useState(false),
    [error, fail] = useState('')
  const list = [
    [
      'bexiga',
      'Por que já deu vontade?',
      '17,5 s · Faber',
      'Uma pauta nova. A pesquisa e o primeiro texto vieram do Codex. Revisei a fala e os cortes para mostrar o sinal enquanto a bexiga enche. Os planos foram modelados para este exemplo.',
    ],
    [
      'mpox-curta',
      'Mpox · POC curta',
      '13,8 s · Faber',
      'Abertura com duas opções e uma resposta visual. Experimente ver sem som antes de ouvir a locução.',
    ],
    [
      'mpox-completa',
      'Mpox · POC completa',
      '1 min 54 s · Faber',
      'Roteiro inteiro, em resolução de teste. Observe como cada descoberta abre caminho para a próxima pergunta.',
    ],
    [
      'mpox-final',
      'Mpox · Full HD',
      '2 min · Nicolas',
      'Remontagem em 1080 × 1920 a 30 quadros por segundo. A voz do arquivo original foi reaproveitada. A duração se ajusta à narração.',
    ],
  ].filter((row) => samples?.includes(row[0]))
  const [id, title, subtitle, note] =
    list.find((row) => row[0] === location.hash.split('/')[2]) || list[0] || []
  const edit = async () => {
    lock(true)
    fail('')
    try {
      const result = await act('sample', {})
      go(video(result.edition, 'roteiro'))
    } catch (err) {
      fail(err.message)
    } finally {
      lock(false)
    }
  }
  return (
    <Dialog
      title="Demonstrações do Estúdio"
      subtitle="Exercícios locais. Nenhum deles entra na agenda."
      large
      close={() => go('ajuda')}
    >
      {id ? (
        <div className="sampleGrid">
          <video key={id} src={'/exemplo/' + id} preload="auto" controls playsInline aria-label={title} />
          <section className="stack">
            <div className="sampleList">
              {list.map(([k, t, s]) => (
                <a key={k} aria-current={k === id ? 'true' : undefined} href={'#ajuda/exemplos/' + k}>
                  <PlayCircle size={19} />
                  <div>
                    <b>{t}</b>
                    <small>{s}</small>
                  </div>
                </a>
              ))}
            </div>
            <p>{note}</p>
            {id === 'bexiga' ? (
              <>
                <div className="row">
                  <span>Fontes</span>
                  <Ext href="https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works">
                    NIDDK
                  </Ext>
                  <Ext href="https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/bladder-health/">
                    NHS
                  </Ext>
                </div>
                <Btn icon={CopyPlus} tone="ink" busy={busy} onClick={edit}>
                  Editar uma cópia no Manual
                </Btn>
                <small>
                  Abre o roteiro do exemplo como pauta do Manual de Ser Humano, sem aprovar etapas.
                </small>
              </>
            ) : (
              pilot && (
                <a className="textlink" href={urlVideo(pilot.id, 'resultado')}>
                  Resultados da publicação original <ArrowRight size={15} />
                </a>
              )
            )}
            {error && <Feedback kind="warn">{error}</Feedback>}
            <a className="textlink" download={id + '.mp4'} href={'/exemplo/' + id + '?baixar'}>
              <Download size={15} /> Baixar esta demonstração
            </a>
          </section>
        </div>
      ) : samples ? (
        <Feedback>As demonstrações não estão instaladas neste Mac.</Feedback>
      ) : (
        <Loading />
      )}
    </Dialog>
  )
}
