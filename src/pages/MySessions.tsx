import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock3,
  Download,
  FileUp,
  HardDrive,
  Pencil,
  Search,
  Star,
  Trash2,
  Workflow,
} from 'lucide-react'
import { chapters } from '../data/course'
import { concepts, visualPath } from '../visuals/catalog'
import {
  addSessions,
  clearSessions,
  exportSessions,
  listSessions,
  parseSessions,
  removeSession,
  storageMessage,
  updateSession,
  type VisualSession,
} from '../visuals/sessions'

function size(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 ** 2).toFixed(2) + ' MB'
}

function SessionRow({
  session: s,
  run,
}: {
  session: VisualSession
  run: (action: () => Promise<void>) => void
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(s.title)
  const path = visualPath(s.topicKey, s.id)
  return (
    <article className="visual-item spread wrap">
      {editing ? (
        <form
          className="row wrap grow"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim())
              run(async () => {
                await updateSession(s.id, { title: name.trim() })
                setEditing(false)
              })
          }}
        >
          <input
            autoFocus
            className="field"
            aria-label="Session name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="primary" disabled={!name.trim()}>
            Save
          </button>
          <button type="button" className="secondary" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <div className="visual-info">
            <span className="visual-kicker">
              {concepts.get(s.topicKey)?.kind} · {s.topicName}
            </span>
            <h3>
              <Link to={path}>{s.title}</Link>
            </h3>
            <p className="muted">
              Version {s.version} · {s.difficulty} · Step {s.lastStep + 1} of{' '}
              {s.diagram.steps.length}
              {' · '}
              {new Date(s.lastViewedAt).toLocaleDateString()}
            </p>
          </div>
          <div className="row visual-actions">
            <Link className="secondary" to={path}>
              Open <ArrowRight />
            </Link>
            <button
              className="icon-btn"
              title="Favorite"
              aria-label="Favorite"
              aria-pressed={s.favorite}
              onClick={() => run(() => updateSession(s.id, { favorite: !s.favorite }))}
            >
              <Star fill={s.favorite ? 'currentColor' : 'none'} />
            </button>
            <button
              className="icon-btn"
              title="Rename"
              aria-label="Rename"
              onClick={() => {
                setName(s.title)
                setEditing(true)
              }}
            >
              <Pencil />
            </button>
            <button
              className="icon-btn"
              title="Export session"
              aria-label="Export session"
              onClick={() => exportSessions([s])}
            >
              <Download />
            </button>
            <button
              className="icon-btn"
              title="Delete"
              aria-label="Delete"
              onClick={() => {
                if (
                  window.confirm(
                    'Delete “' + s.title + '” (version ' + s.version + ')? This cannot be undone.',
                  )
                )
                  run(() => removeSession(s.id))
              }}
            >
              <Trash2 />
            </button>
          </div>
        </>
      )}
    </article>
  )
}

export default function MySessions() {
  const [records, setRecords] = useState<VisualSession[]>([])
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  async function run(action?: () => Promise<void>) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await action?.()
      setRecords(await listSessions())
    } catch (err) {
      setError(storageMessage(err))
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void run()
  }, [])

  function importBackup(file: File) {
    void run(async () => {
      let items
      try {
        items = parseSessions(await file.text())
      } catch {
        setError(
          'Choose a valid LovelyAI visual sessions JSON backup. Your sessions are unchanged.',
        )
        return
      }
      const imported = await addSessions(items)
      setMessage(
        'Imported ' +
          imported.length +
          '. Skipped ' +
          (items.length - imported.length) +
          ' duplicates.',
      )
      setFavorites(false)
      setQuery('')
    })
  }

  const matches = records.filter((s) => {
    const text = [
      s.topicName,
      s.title,
      'Chapter ' + s.chapterId,
      chapters[s.chapterId - 1].title,
    ].join(' ')
    return (!favorites || s.favorite) && text.toLowerCase().includes(query.trim().toLowerCase())
  })
  return (
    <>
      <section className="card stack visual-library">
        <div className="spread wrap">
          <div className="row">
            <span className="visual-symbol">
              <HardDrive />
            </span>
            <div>
              <h2>
                {records.length} saved {records.length === 1 ? 'session' : 'sessions'}
              </h2>
              <p className="muted">
                About {size(records.reduce((sum, s) => sum + s.sizeBytes, 0))} used by diagrams
              </p>
            </div>
          </div>
          <div className="row wrap">
            <button
              className="secondary"
              disabled={!records.length || busy}
              onClick={() => exportSessions(records)}
            >
              <Download /> Export all
            </button>
            <label className="secondary relative focus-within:outline-2">
              <FileUp /> Import
              <input
                type="file"
                aria-label="Import sessions"
                accept=".json,application/json"
                disabled={busy}
                className="absolute inset-0 opacity-0 w-full cursor-pointer"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) importBackup(file)
                }}
              />
            </label>
            <button
              className="link"
              disabled={!records.length || busy}
              onClick={() => {
                if (
                  window.confirm(
                    'Clear all visual sessions and versions on this device? This cannot be undone. Your course progress will stay.',
                  )
                )
                  void run(clearSessions)
              }}
            >
              <Trash2 size={16} /> Clear all
            </button>
          </div>
        </div>
        <p className="muted">
          Sessions live in this browser on this device. Clearing site data or closing a private
          window can delete them. Export a backup to keep a copy.
        </p>
        <div className="row wrap">
          <label className="visual-search">
            <Search size={19} />
            <input
              type="search"
              className="field"
              aria-label="Search sessions"
              placeholder="Search by chapter, topic or title"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            aria-pressed={favorites}
            className={favorites ? 'primary' : 'secondary'}
            onClick={() => setFavorites(!favorites)}
          >
            <Star /> Favorites
          </button>
        </div>
        {message && <p role="status">{message}</p>}
        {error && (
          <p className="visual-warning" role="alert">
            {error}
          </p>
        )}
      </section>
      {busy && !records.length && <p role="status">Opening your library…</p>}
      {!busy && !records.length && !error && (
        <section className="card visual-empty">
          <img src="/study.svg" alt="" width="154" />
          <h2>Start your first diagram</h2>
          <p>Choose Visual Explanation in any chapter. Your diagrams will appear here.</p>
          <Link className="primary" to="/roadmap">
            <Workflow /> Explore chapters
          </Link>
        </section>
      )}
      {!!records.length && !matches.length && <p role="status">No sessions match these filters.</p>}
      {!!matches.length && (
        <>
          <section className="stack">
            <h2 className="row">
              <Clock3 size={21} /> Recently viewed
            </h2>
            <div className="visual-recent">
              {matches.slice(0, 3).map((s) => (
                <Link className="card" key={s.id} to={visualPath(s.topicKey, s.id)}>
                  <div className="spread">
                    <span>
                      Chapter {s.chapterId} · v{s.version}
                    </span>
                    <ArrowRight size={19} />
                  </div>
                  <h3>{s.title}</h3>
                  <span>
                    Step {s.lastStep + 1} of {s.diagram.steps.length}
                  </span>
                </Link>
              ))}
            </div>
          </section>
          {chapters.map((chapter) => {
            const items = matches.filter((s) => s.chapterId === chapter.id)
            if (!items.length) return null
            return (
              <section className="card" key={chapter.id}>
                <h2>
                  Chapter {chapter.id} · {chapter.title}
                </h2>
                {items.map((s) => (
                  <SessionRow session={s} run={run} key={s.id} />
                ))}
              </section>
            )
          })}
        </>
      )}
    </>
  )
}
