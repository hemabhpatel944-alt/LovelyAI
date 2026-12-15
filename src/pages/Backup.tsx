import { useState } from 'react'
import { Download, FileUp } from 'lucide-react'
import { createBackup, parseBackup } from '../store/backup'
import { countDone, localDate, storageKey } from '../store/records'
import { usePreferences } from '../store/preferences'
import { useStudy } from '../store/study'

export function Backup() {
  const [pending, setPending] = useState<ReturnType<typeof parseBackup>>()
  const [message, setMessage] = useState('')
  const { theme, changeTheme } = usePreferences()
  function download() {
    const backup = createBackup(useStudy.getState(), theme)
    const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'LovelyAI-' + localDate() + '.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function read(file: File) {
    setPending(undefined)
    setMessage('')
    try {
      if (file.size > 25 * 1024 * 1024) throw Error()
      setPending(parseBackup(await file.text()))
    } catch {
      setMessage(
        'Could not read this LovelyAI version 1 backup. Choose a valid JSON file under 25 MB. Your progress is unchanged.',
      )
    }
  }
  function restore() {
    if (!pending) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(pending.data))
    } catch {
      setMessage(
        'The browser could not save this backup. Check available storage. Your progress is unchanged.',
      )
      return
    }
    useStudy.setState({ ...pending.data, storageError: false })
    changeTheme(pending.theme)
    setPending(undefined)
    setMessage('Progress restored.')
  }
  return (
    <section className="card stack">
      <h2>Progress and backups</h2>
      <p>
        This browser saves your learning history locally. Clearing site data removes it. Export a
        backup before switching devices, browsers or website addresses.
      </p>
      <div className="row wrap">
        <button className="primary" onClick={download}>
          <Download />
          Export JSON
        </button>
        <label className="secondary cursor-pointer relative focus-within:outline-2">
          <FileUp />
          Import JSON
          <input
            type="file"
            className="absolute inset-0 opacity-0 w-full cursor-pointer"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void read(file)
            }}
          />
        </label>
      </div>
      {pending && (
        <div role="group" aria-label="Confirm import" className="stack">
          <p>
            Replace your saved progress and theme with the imported backup? It contains{' '}
            {countDone(pending.data.completed)} completed chapters and{' '}
            {Object.keys(pending.data.notes).length} notes. This will overwrite changes made since
            the backup.
          </p>
          <div className="row wrap">
            <button className="primary" onClick={restore}>
              Replace progress
            </button>
            <button className="secondary" onClick={() => setPending(undefined)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      <p className="muted" role="status">
        {message}
      </p>
    </section>
  )
}
