import { useState } from 'react'
import { KeyRound, Sparkles } from 'lucide-react'
import { getCredentials, providers, setCredentials, type Credentials } from './generate'

type Props = { onReady?: () => void; onCancel?: () => void }

export default function KeySettings({ onReady, onCancel }: Props) {
  const [active, setActive] = useState(getCredentials)
  const [provider, setProvider] = useState<Credentials['provider']>(active?.provider ?? 'OpenAI')
  const [model, setModel] = useState<string>(active?.model ?? providers[provider].model)
  const [key, setKey] = useState('')
  return (
    <form
      className="card stack visual-key"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        if (!model.trim() || !key.trim()) return
        const value = { provider, model: model.trim(), key: key.trim() }
        setCredentials(value)
        setActive(value)
        setKey('')
        onReady?.()
      }}
    >
      <div className="row">
        <span className="visual-symbol">
          <KeyRound />
        </span>
        <div>
          <h2>Bring your own key</h2>
          <p className="muted">Generate visual explanations with your provider.</p>
        </div>
      </div>
      {active && (
        <div className="spread wrap">
          <span role="status">
            In use · {active.provider} · {active.model}
          </span>
          <button
            className="link"
            type="button"
            onClick={() => {
              setCredentials()
              setActive(undefined)
              setKey('')
            }}
          >
            Forget key
          </button>
        </div>
      )}
      <div className="visual-fields">
        <label>
          Provider
          <select
            className="field"
            value={provider}
            onChange={(e) => {
              const next = e.target.value as Credentials['provider']
              setProvider(next)
              setModel(providers[next].model)
              setKey('')
            }}
          >
            {Object.keys(providers).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Model
          <input
            className="field"
            required
            value={model}
            maxLength={100}
            onChange={(e) => setModel(e.target.value)}
            spellCheck={false}
          />
        </label>
      </div>
      {provider === 'OpenRouter' && (
        <p className="muted">
          Enter a JSON-compatible model ID such as <code>{providers.OpenRouter.model}</code>.
          OpenRouter forwards the lesson context to the selected model’s provider.
        </p>
      )}
      <label>
        API key
        <input
          className="field"
          required
          type="password"
          autoComplete="off"
          value={key}
          placeholder={'Enter your ' + provider + ' key'}
          onChange={(e) => setKey(e.target.value)}
        />
      </label>
      <p className="muted">
        Your browser sends your key and lesson context directly to {provider} for new diagrams.
        Provider charges may apply, including one retry for invalid diagrams. Use a restricted key
        on a trusted device. LovelyAI keeps it in memory until you reload or close this tab. Saved
        diagrams open without a key.
      </p>
      <div className="row wrap">
        <button className="primary" disabled={!key.trim() || !model.trim()}>
          {onReady ? (
            <>
              <Sparkles /> Generate
            </>
          ) : (
            'Use key in this tab'
          )}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
