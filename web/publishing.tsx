import React, { useState, useEffect } from 'react'
import {
  ArrowRight,
  CopyPlus,
  CalendarPlus,
  Save,
  Trash2,
  PackageCheck,
  Check,
  Eye,
  FolderOpen,
  SquareArrowOutUpRight,
  Play,
  CircleCheck,
  FileCheck,
  ExternalLink,
  Link as LinkIcon,
  Send,
  ShieldCheck,
  Clock3,
  Download,
  RefreshCw,
  CalendarDays,
  BookOpen,
  TriangleAlert,
  Settings2,
  ArrowUpRight,
  Plus,
  PenLine,
  Mic2,
} from 'lucide-react'
import {
  useStudio,
  api,
  useData,
  Btn,
  Field,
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
  Ext,
  Net,
  jobData,
  handles,
  phases,
  shortTitle,
  asset,
  go,
  video,
  urlVideo,
  fullDate,
  elapsed,
  sec,
  num,
  localTime,
  ymd,
  clock,
  nets,
  networking,
} from './common'
import { Files } from './episode'
const modes = {
  draft: 'Rascunho ou privado',
  schedule: 'Agendar na rede',
  now: 'Publicar agora',
  manual: 'Postagem manual',
}
const actionName = (p) =>
  p.mode === 'draft' ? (p.network === 'youtube' ? 'Enviar como privado' : 'Enviar rascunho') : modes[p.mode]
export function nextSlot(posts: any[], net: string, account: string) {
  const now = new Date(),
    start = +new Date(ymd(now) + 'T00:00:00-03:00')
  const used = posts
    .filter((p) => p.network === net && p.account === account)
    .map((p) => p.due || p.published)
    .filter(Boolean)
    .map((t) => new Date(t).getTime())
  for (let day = 0; day < 15; day++) {
    for (const hour of [10, 14, 18, 22]) {
      const t = start + (24 * day + hour) * 3600000
      if (t > +now + 15 * 60000 && !used.some((x) => Math.abs(x - t) < 75 * 60000)) return localTime(t)
    }
  }
  return ''
}
export function Publishing({ data, job, authorize }) {
  const { act, run, task, open, base } = useStudio()
  const [setup] = useData('settings')
  const e = data.edition,
    v = data.current
  const [mode, change] = useState(''),
    [post, pick] = useState<any>(),
    [dry, detail] = useState<any>()
  const [busy, set] = useState(''),
    [err, fail] = useState('')
  const ready = v && ['legacy', 'final'].includes(v.kind) && data.approved && !data.draft && !v.qa?.blocked
  const vertical = e.format === 'vertical'
  const channels = vertical ? networking : ['youtube']
  const state = (k) => data.posts.find((p) => p.network === k)
  const options = channels.filter((k) => !state(k))
  const show = (kind, p?) => {
    pick(p)
    change(kind)
    fail('')
  }
  const close = () => change('')
  async function preview(p, live) {
    set(p.id)
    fail('')
    try {
      if (live) authorize(await act('challenge', { ...jobData(e), post: p.id, kind: 'send' }, true))
      else detail(await act('simulate', { post: p.id }, true))
    } catch (e) {
      fail(e.message)
    } finally {
      set('')
    }
  }
  return (
    <div className="publayout">
      <section className="stack">
        <div className="row between">
          <h2>Destinos de {handles[e.account]}</h2>
          {ready && options.length > 1 && (
            <Btn
              tone="main"
              icon={CalendarPlus}
              onClick={() => show('plan', { network: options[0], all: true })}
            >
              Planejar em conjunto
            </Btn>
          )}
        </div>
        {!ready && !data.posts.length && (
          <Feedback>
            O planejamento fica disponível depois de conferir e aprovar o arquivo Full HD.{' '}
            <a className="textlink" href={urlVideo(e.id)}>
              Ir para revisão <ArrowRight size={14} />
            </a>
          </Feedback>
        )}
        {ready && (
          <Feedback>
            Os horários ficam no Estúdio até você autorizar o envio em cada rede. O relógio usa Fortaleza.
          </Feedback>
        )}
        {err && (
          <Feedback kind="warn">
            {err}{' '}
            <a className="textlink" href="#ajustes">
              Ver conexões
            </a>
          </Feedback>
        )}
        {channels.map((k) => {
          const p = state(k),
            local = p?.state === 'planned'
          const remote = !!p && !local,
            canLink = (v && ['final', 'legacy'].includes(v.kind)) || !!p
          const oldBuffer = k === 'youtube' && p?.remote?.length === 24 && !p?.url
          const service = k === 'youtube' && !oldBuffer ? 'YouTube' : 'Buffer'
          const linked =
            e.account === 'manual' && setup?.services?.[service === 'YouTube' ? 'youtube' : 'buffer']
          return (
            <article className="panel stack netbox" key={k}>
              <div className="row between">
                <Net name={k} label size={22} />
                {p ? <Badge value={p.status} /> : <small>Sem registro</small>}
              </div>
              {p ? (
                <>
                  <div className="row between">
                    <strong>
                      {p.published
                        ? 'Publicado em ' + fullDate(p.published)
                        : p.due
                          ? 'Horário de ' + fullDate(p.due)
                          : p.mode
                            ? actionName(p)
                            : p.status === 'published'
                              ? 'Horário ainda não registrado'
                              : 'Sem horário definido'}
                    </strong>
                    <Ext href={p.url}>Abrir publicação</Ext>
                  </div>
                  <small>
                    {p.origin} · atualizado em {fullDate(p.updated)}
                    {p.version !== v?.id ? ' · versão anterior' : ''}
                  </small>
                  {p.note && <p>{p.note}</p>}
                  {oldBuffer && (
                    <small>
                      Este Short está na fila antiga. Confira o envio no{' '}
                      <Ext href="https://publish.buffer.com/schedule">calendário do Buffer</Ext> antes de
                      registrar o link do YouTube.
                    </small>
                  )}
                  {p.caption && (
                    <details className="details">
                      <summary>{k === 'youtube' ? 'Título e descrição' : 'Legenda'}</summary>
                      <div className="stacksm">
                        {k === 'youtube' && <b>{p.title}</b>}
                        <p className="pre">{p.caption}</p>
                        <div>
                          <Copy value={p.caption} />
                        </div>
                      </div>
                    </details>
                  )}
                  {local && (
                    <>
                      <div className="row tight">
                        <Btn small icon={PenLine} onClick={() => show('plan', p)}>
                          Editar plano
                        </Btn>
                        <Btn small icon={Trash2} onClick={() => show('cancel', p)}>
                          Remover da agenda
                        </Btn>
                      </div>
                      {p.mode !== 'manual' && (
                        <>
                          {vertical && !data.dist && (
                            <small>Prepare a cópia com capa antes de simular ou confirmar.</small>
                          )}
                          {!linked && setup && (
                            <a className="textlink" href="#ajustes">
                              Conectar {service} <ArrowRight size={14} />
                            </a>
                          )}
                          <div className="row">
                            <Btn
                              icon={Eye}
                              disabled={(vertical && !data.dist) || !!job}
                              busy={busy === p.id}
                              onClick={() => preview(p, false)}
                            >
                              Simular sem enviar
                            </Btn>
                            <Btn
                              icon={ShieldCheck}
                              tone="ink"
                              disabled={!linked || !!job || (vertical && !data.dist)}
                              busy={busy === p.id}
                              onClick={() => preview(p, true)}
                            >
                              Revisar envio
                            </Btn>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className="muted">
                    {e.account === 'rafaela'
                      ? 'Publicação manual pelo perfil da Dra. Rafaela.'
                      : k === 'youtube'
                        ? vertical
                          ? 'Short vertical · selecione a capa no app depois do envio.'
                          : 'Vídeo horizontal com capa e legendas opcionais em português.'
                        : k === 'instagram'
                          ? 'Reel com capa e compartilhamento no feed.'
                          : 'Vídeo vertical com quadro para a capa.'}
                  </p>
                  {ready && (
                    <Btn tone="ink" icon={CalendarPlus} onClick={() => show('plan', { network: k })}>
                      Planejar {nets[k]}
                    </Btn>
                  )}
                </>
              )}
              {canLink && (
                <div className="row between">
                  {(!p?.url || !p.published) && (
                    <button className="textlink" onClick={() => show('link', p || { network: k })}>
                      <LinkIcon size={15} />
                      {p?.url ? 'Completar data da postagem' : 'Já publiquei · registrar link'}
                    </button>
                  )}
                  {remote && e.account === 'manual' && linked && (
                    <Btn
                      small
                      icon={RefreshCw}
                      disabled={!!job}
                      onClick={() => task(service === 'YouTube' ? 'youtube' : 'buffer')}
                    >
                      Conferir {service}
                    </Btn>
                  )}
                  {p?.status === 'published' && (
                    <a className="textlink" href={urlVideo(e.id, 'resultado')}>
                      Ver resultados <ArrowRight size={14} />
                    </a>
                  )}
                </div>
              )}
            </article>
          )
        })}
        <a href="#agenda" className="btn">
          <CalendarDays size={17} />
          Abrir agenda completa
        </a>
      </section>
      <aside className="stack">
        {v && (
          <div className="panel stack">
            <h3>Pacote da versão {v.seq}</h3>
            {v.files.cover && (
              <a href={asset(v.id, 'cover')} target="_blank" rel="noreferrer">
                <img className="coverview" src={asset(v.id, 'cover')} alt="Capa selecionada" />
              </a>
            )}
            <div className="row between">
              <b>
                {v.width} × {v.height}
              </b>
              <span>
                {elapsed(v.duration)} · {num(v.fps)} fps
              </span>
            </div>
            {vertical && ['final', 'legacy'].includes(v.kind) && (
              <>
                {data.dist ? (
                  <>
                    <Feedback kind="good">
                      Quadros e áudio conferidos. Capa em {sec(data.dist.offset / 1000)}.
                    </Feedback>
                    <a className="btn main" href={asset(v.id, 'social') + '?baixar'}>
                      <Download size={17} />
                      Baixar cópia para redes
                    </a>
                    <ExtSelf href={asset(v.id, 'poster')}>Ver quadro extra da capa</ExtSelf>
                  </>
                ) : ready ? (
                  <>
                    <p>
                      A cópia mantém o vídeo inteiro e acrescenta a capa nos últimos 0,2 s. O mestre fica
                      intacto.
                    </p>
                    <Btn
                      icon={PackageCheck}
                      tone="main"
                      busy={job?.kind === 'dist'}
                      disabled={!!job}
                      onClick={() => task('dist', { ...jobData(e), version: v.id })}
                    >
                      Preparar cópia com capa
                    </Btn>
                  </>
                ) : (
                  v.files.dist && (
                    <a className="btn" href={asset(v.id, 'dist') + '?baixar'}>
                      Cópia da distribuição original
                    </a>
                  )
                )}
              </>
            )}
            <Files v={v} />
            {ready && e.canRegister && (
              <Btn icon={FolderOpen} onClick={() => task('gallery', { ...jobData(e), version: v.id })}>
                {e.catalog ? 'Atualizar na videoteca' : 'Guardar na videoteca'}
              </Btn>
            )}
          </div>
        )}
        <Feedback>
          Uma nova versão não substitui uma publicação que já saiu. Para outra montagem,{' '}
          <button className="textlink" onClick={() => open('fork', { e })}>
            crie outra edição.
          </button>
        </Feedback>
      </aside>
      {mode === 'plan' && <Plan {...{ data, post, options, close }} />}
      {mode === 'link' && <LinkPost {...{ data, post, close }} />}
      {mode === 'cancel' && (
        <Confirm
          close={close}
          title="Retirar este plano?"
          text={
            'O plano do ' +
            nets[post.network] +
            ' será retirado da agenda local. Nenhuma ação será feita na rede.'
          }
          ok="Retirar plano"
          onOK={() => act('cancel', { post: post.id })}
        />
      )}
      {dry && (
        <Dialog
          title="Simulação local"
          close={() => detail(null)}
          foot={<Btn onClick={() => detail(null)}>Fechar</Btn>}
        >
          <Feedback kind="good">
            A cópia e o texto passaram nas verificações locais. O serviço ainda pode recusar o envio. Nenhum
            arquivo foi enviado.
          </Feedback>
          <SendInfo p={dry} />
        </Dialog>
      )}
    </div>
  )
}
function ExtSelf({ href, children }) {
  return (
    <a href={href} className="textlink" target="_blank" rel="noopener">
      {children}
      <ArrowUpRight size={14} />
    </a>
  )
}
function Plan({ data, post: p, options, close }) {
  const { act, base } = useStudio(),
    e = data.edition
  const first = p.network,
    possible = p.all ? options : [first]
  const [sel, select] = useState<string[]>(possible)
  const [d, set] = useState({
    title: p.title || shortTitle(e.title).slice(0, 100),
    mode: p.mode || (e.account === 'manual' ? 'schedule' : 'manual'),
    due: localTime(p.due) || nextSlot(base.posts, first, e.account),
    caption:
      p.caption ||
      data.captions[first] ||
      data.doc.caption ||
      (e.account === 'manual' ? 'Siga @manualdeserhumano\n\n' : ''),
    synthetic: p.synthetic || 'review',
    audience: p.audience || false,
  })
  const [err, fail] = useState(''),
    [busy, wait] = useState(false)
  const setKey = (k) => ({ value: d[k], onChange: (x) => set({ ...d, [k]: x.target.value }) })
  const save = async () => {
    try {
      wait(true)
      fail('')
      await act('plan', { ...jobData(e), ...d, network: sel[0], networks: sel, id: p.id })
      close()
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  const scheduled = ['schedule', 'manual'].includes(d.mode)
  return (
    <Dialog
      title={p.id ? 'Editar plano local' : 'Planejar publicação'}
      subtitle={handles[e.account] + ' · nada sai do Mac nesta etapa.'}
      close={close}
      large
      foot={
        <>
          <Btn disabled={busy} onClick={close}>
            Cancelar
          </Btn>
          <Btn tone="main" icon={Save} busy={busy} disabled={!sel.length} onClick={save}>
            Salvar na agenda local
          </Btn>
        </>
      }
    >
      <div className="row">
        {possible.map((k) => (
          <button
            type="button"
            className={'destination ' + (sel.includes(k) ? 'on' : '')}
            key={k}
            onClick={() => select(sel.includes(k) ? sel.filter((i) => i !== k) : [...sel, k])}
            aria-pressed={sel.includes(k)}
          >
            <Net name={k} label />
            {sel.includes(k) && <Check size={16} />}
          </button>
        ))}
      </div>
      <div className="line2">
        <Field label="Como pretende publicar?">
          <select {...setKey('mode')}>
            {Object.entries(modes)
              .filter(([k]) => e.account === 'manual' || k === 'manual')
              .map(([k, t]) => (
                <option key={k} value={k}>
                  {k === 'draft' && sel.length === 1
                    ? first === 'youtube'
                      ? 'Privado no YouTube'
                      : 'Rascunho no Buffer'
                    : t}
                </option>
              ))}
          </select>
        </Field>
        {scheduled && (
          <Field label="Data e horário em Fortaleza" help="O horário sugerido é apenas um espaço livre.">
            <input type="datetime-local" {...setKey('due')} />
          </Field>
        )}
      </div>
      {sel.includes('youtube') && (
        <Field label="Título do YouTube">
          <input maxLength={100} {...setKey('title')} />
        </Field>
      )}
      <Field
        label={
          sel.length > 1
            ? 'Texto inicial para as redes selecionadas'
            : first === 'youtube'
              ? 'Descrição'
              : 'Legenda'
        }
        help={
          d.caption.length +
          ' caracteres · ' +
          (sel.length > 1 ? 'edite por rede antes do envio' : 'confira o perfil e as atribuições')
        }
      >
        <textarea rows={7} {...setKey('caption')} />
      </Field>
      <Field label="Declaração sobre conteúdo alterado ou sintético">
        <select {...setKey('synthetic')}>
          <option value="review">Vou verificar antes de enviar</option>
          <option value="no">A declaração não se aplica a esta edição</option>
          <option value="yes">A edição requer declaração</option>
        </select>
      </Field>
      <Toggle value={d.audience} setValue={(v) => set({ ...d, audience: v })}>
        Revisei o público e os direitos. O conteúdo é de interesse geral e não é direcionado a crianças.
      </Toggle>
      <small>
        Confirme a declaração conforme a voz e a imagem usadas. As plataformas podem exibir avisos próprios.
        Se a declaração for necessária no Instagram, use o editor da rede.
      </small>
      {err && <Feedback kind="warn">{err}</Feedback>}
    </Dialog>
  )
}
function LinkPost({ data, post, close }) {
  const { act } = useStudio()
  const [link, enter] = useState(post.url || ''),
    [date, choose] = useState(localTime(post.published)),
    [err, fail] = useState('')
  return (
    <Dialog
      title={'Vincular ' + nets[post.network]}
      close={close}
      subtitle="Para um vídeo que já está público. O link ficará no histórico desta edição."
      foot={
        <>
          <Btn onClick={close}>Cancelar</Btn>
          <Btn
            icon={LinkIcon}
            tone="main"
            disabled={!link}
            onClick={async () => {
              try {
                await act('link', {
                  ...jobData(data.edition),
                  network: post.network,
                  url: link,
                  published: date,
                })
                close()
              } catch (e) {
                fail(e.message)
              }
            }}
          >
            Vincular
          </Btn>
        </>
      }
    >
      <Field label="Link direto no perfil correto">
        <input type="url" value={link} onChange={(e) => enter(e.target.value)} placeholder="https://…" />
      </Field>
      <Field
        label="Quando foi ao ar? · Fortaleza"
        help="Deixe em branco se o horário for desconhecido. O Estúdio não vai supor uma data."
      >
        <input type="datetime-local" value={date} onChange={(e) => choose(e.target.value)} />
      </Field>
      {err && <Feedback kind="warn">{err}</Feedback>}
    </Dialog>
  )
}
function SendInfo({ p }) {
  return (
    <>
      <div className="row between">
        <Net name={p.network} size={23} label />
        <strong>{p.account}</strong>
      </div>
      <div className="summaryline">
        <strong>{actionName(p)}</strong>
        {p.due && <span>{fullDate(p.due)} · Fortaleza</span>}
      </div>
      <div className="stacksm">
        <h3>{p.title}</h3>
        <p className="pre">{p.caption}</p>
      </div>
      <small>
        {p.filename} · arquivo {p.hash.slice(0, 12)}
        <br />
        {p.cc ? 'Capa separada e legenda CC.' : 'Capa no fim, em ' + sec(p.offset / 1000) + '.'} Declaração de
        mídia sintética selecionada como {p.synthetic === 'yes' ? 'sim' : 'não'}.
      </small>
      {p.network === 'youtube' && !p.cc && (
        <Feedback>A seleção da capa do Short fica para o app do YouTube após o envio.</Feedback>
      )}
    </>
  )
}
export function Authorization({ info, close }) {
  const { act } = useStudio(),
    p = info.preview,
    voice = info.kind === 'final'
  const [yes, check] = useState(false),
    [err, fail] = useState(''),
    [busy, wait] = useState(false)
  const send = async () => {
    wait(true)
    try {
      await act('commit', { kind: info.kind, token: info.token, confirmed: yes })
      close()
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <Dialog
      title={voice ? 'Autorizar a locução do Nicolas?' : 'Confirmar envio ao ' + nets[p.network] + '?'}
      large
      close={() => {
        if (!busy) close()
      }}
      foot={
        <>
          <Btn disabled={busy} onClick={close}>
            Voltar
          </Btn>
          <Btn tone="ink" icon={voice ? Mic2 : Send} busy={busy} disabled={!yes || !!err} onClick={send}>
            {voice ? 'Usar créditos e gerar Full HD' : actionName(p)}
          </Btn>
        </>
      }
    >
      {voice ? (
        <>
          <h3>{p.title}</h3>
          <Feedback kind="warn">
            O texto de {num(p.characters)} caracteres será enviado ao ElevenLabs. O serviço desconta créditos
            da sua conta. O consumo exato depende do plano e do modelo.
          </Feedback>
          <p className="pre">{p.text}</p>
        </>
      ) : (
        <SendInfo p={p} />
      )}
      <Toggle value={yes} setValue={check}>
        {voice
          ? 'Autorizo o uso dos créditos para esta narração exata e a geração do vídeo final.'
          : 'Conferi perfil, arquivo, texto, horário, capa e declarações. Autorizo esta operação na rede selecionada.'}
      </Toggle>
      {err && <Feedback kind="warn">{err}</Feedback>}
    </Dialog>
  )
}
