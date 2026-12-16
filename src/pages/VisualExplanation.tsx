import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  GalleryHorizontalEnd,
  KeyRound,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { chapterPath, chapters } from '../data/course'
import { useStudy } from '../store/study'
import { concepts, levels, type Concept, type Difficulty } from '../visuals/catalog'
import { generateDiagram, GenerationError, getCredentials } from '../visuals/generate'
import {
  addSessions,
  exportSessions,
  listSessions,
  newSession,
  storageMessage,
  updateSession,
  type VisualSession,
} from '../visuals/sessions'
import KeySettings from '../visuals/KeySettings'
import Player from '../visuals/Player'

export default function VisualExplanation() {
  const concept = concepts.get(useParams().key ?? '')
  return concept ? (
    <Viewer key={concept.key} concept={concept} />
  ) : (
    <Navigate to="/roadmap" replace />
  )
}

function Viewer({ concept }: { concept: Concept }) {
  const [params, setParams] = useSearchParams()
  const initialId = useRef(params.get('session'))
  const [versions, setVersions] = useState<VisualSession[]>([])
  const [difficulty, setDifficulty] = useState<Difficulty>(concept.difficulty)
  const [phase, setPhase] = useState<'reading' | 'generating' | 'ready' | 'key'>('reading')
  const [failure, setFailure] = useState('')
  const [warning, setWarning] = useState('')
  const [temporary, setTemporary] = useState<string[]>([])
  const request = useRef<AbortController | null>(null)
  const chapter = chapters[concept.chapterId - 1]
  const back = chapterPath(chapter.id) + (concept.topicKey ? '?topic=' + concept.topicKey : '')
  const active = versions.find((s) => s.id === params.get('session')) ?? versions[0]
  const markViewed = useStudy((s) => s.markViewed)

  async function generate() {
    const auth = getCredentials()
    setFailure('')
    if (!auth) {
      setPhase('key')
      return
    }
    if (!navigator.onLine) {
      setFailure('You’re offline. Open a saved version or reconnect to generate a new one.')
      setPhase('ready')
      return
    }
    const controller = new AbortController()
    request.current = controller
    setPhase('generating')
    try {
      const diagram = await generateDiagram(concept, difficulty, auth, controller.signal)
      if (controller.signal.aborted) return
      const version = Math.max(0, ...versions.map((s) => s.version)) + 1
      let session = newSession(concept, difficulty, diagram, version)
      try {
        const [saved] = await addSessions([session])
        session = saved
      } catch (err) {
        setWarning(storageMessage(err))
        setTemporary((ids) => [...ids, session.id])
      }
      if (controller.signal.aborted) return
      setVersions((previous) => [session, ...previous])
      setParams({ session: session.id }, { replace: true })
    } catch (err) {
      if (!controller.signal.aborted)
        setFailure(
          err instanceof GenerationError
            ? err.message
            : 'Something went wrong while creating this diagram. Please try again.',
        )
    } finally {
      if (!controller.signal.aborted) setPhase('ready')
    }
  }

  useEffect(() => {
    let disposed = false
    listSessions(concept.key)
      .then((saved) => {
        if (disposed) return
        saved.sort((a, b) => b.lastViewedAt - a.lastViewedAt)
        const chosen = saved.find((s) => s.id === initialId.current) ?? saved[0]
        if (chosen) {
          setVersions(saved)
          setDifficulty(chosen.difficulty)
          setPhase('ready')
        } else if (initialId.current) {
          setFailure(
            'This version isn’t in this browser. Import a backup in My Sessions or create a new one.',
          )
          setPhase('ready')
        } else {
          void generate()
        }
      })
      .catch((err) => {
        if (disposed) return
        setWarning(storageMessage(err))
        setPhase(getCredentials() ? 'ready' : 'key')
      })
    return () => {
      disposed = true
      request.current?.abort()
    }
  }, [concept])

  useEffect(() => {
    if (!active) return
    if (concept.topicKey) markViewed(concept.topicKey)
    if (temporary.includes(active.id)) return
    updateSession(active.id, { lastStep: active.lastStep, lastViewedAt: Date.now() }).catch((err) =>
      setWarning(storageMessage(err)),
    )
  }, [active?.id, active?.lastStep, temporary, concept, markViewed])

  function changeStep(index: number) {
    setVersions((all) =>
      all.map((s) =>
        s.id === active.id ? { ...s, lastStep: index, lastViewedAt: Date.now() } : s,
      ),
    )
  }

  return (
    <>
      <div className="spread wrap">
        <Link className="link" to={back}>
          <ArrowLeft size={17} /> Chapter {chapter.id}
          <span className="visual-chapter"> · {chapter.title}</span>
        </Link>
        <Link className="link" to="/sessions">
          <GalleryHorizontalEnd size={18} /> My Sessions
        </Link>
      </div>
      <section className="stack visual-viewer">
        <div className="spread wrap visual-heading">
          <div>
            <p className="visual-kicker">
              {concept.kind} · {concept.name}
            </p>
            <h2>{active?.title ?? 'Visual Explanation'}</h2>
          </div>
          {active && phase === 'ready' && (
            <div className="row wrap visual-versions">
              <select
                aria-label="Version"
                className="field"
                value={active.id}
                onChange={(e) => {
                  const next = versions.find((s) => s.id === e.target.value)!
                  setParams({ session: next.id }, { replace: true })
                  setDifficulty(next.difficulty)
                  setFailure('')
                }}
              >
                {[...versions]
                  .sort((a, b) => b.version - a.version)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      Version {s.version} · {s.difficulty}
                      {temporary.includes(s.id) ? ' · Unsaved' : ''}
                    </option>
                  ))}
              </select>
              <button
                className="icon-btn"
                aria-label="Export session"
                title="Export session"
                onClick={() => exportSessions([active])}
              >
                <Download />
              </button>
            </div>
          )}
        </div>
        {warning && (
          <p role="alert" className="visual-warning">
            {warning} {active && 'Changes may be temporary. Export this version before leaving.'}
          </p>
        )}
        {failure && (
          <div role="alert" className="visual-warning stack">
            <p>{failure}</p>
            <div className="row wrap">
              <button className="secondary" onClick={() => void generate()}>
                Try again
              </button>
              <button
                className="link"
                onClick={() => {
                  setFailure('')
                  setPhase('key')
                }}
              >
                Change key or model
              </button>
            </div>
          </div>
        )}
        {phase === 'reading' && <p role="status">Checking saved diagrams…</p>}
        {phase === 'generating' && (
          <div className="card visual-loading" role="status">
            <div className="visual-orbit">
              <img src="/lumi.svg" alt="" />
              <Sparkles />
            </div>
            <h3>Lumi is drawing your explanation…</h3>
            <p className="muted">
              {difficulty} · {getCredentials()?.provider}
            </p>
            <button
              className="link"
              onClick={() => {
                request.current?.abort()
                setPhase('ready')
              }}
            >
              Cancel
            </button>
          </div>
        )}
        {phase === 'ready' && active && (
          <Player
            key={active.id}
            diagram={active.diagram}
            stepIndex={active.lastStep}
            onStep={changeStep}
          />
        )}
        {(phase === 'ready' || phase === 'key') && (
          <div className="visual-options spread wrap">
            <label className="row wrap">
              Difficulty for new diagrams
              <select
                className="field"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                {levels.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </label>
            {phase === 'ready' && (
              <div className="row wrap">
                <button
                  className="link"
                  onClick={() => {
                    setFailure('')
                    setPhase('key')
                  }}
                >
                  <KeyRound size={17} /> API key
                </button>
                <button className="secondary" onClick={() => void generate()}>
                  {active ? (
                    <>
                      <RefreshCw />
                      Regenerate
                    </>
                  ) : (
                    <>
                      <Sparkles />
                      Generate
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
        {phase === 'key' && (
          <KeySettings
            onReady={() => void generate()}
            onCancel={active || getCredentials() ? () => setPhase('ready') : undefined}
          />
        )}
      </section>
    </>
  )
}
