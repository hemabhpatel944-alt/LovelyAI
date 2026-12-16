import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import type { Diagram } from './diagram'
import Scene from './Scene'

type Props = { diagram: Diagram; stepIndex: number; onStep: (index: number) => void }

export default function Player({ diagram, stepIndex, onStep }: Props) {
  const [playing, setPlaying] = useState(false)
  const [replay, setReplay] = useState(0)
  const [zoom, setZoom] = useState(false)
  const step = diagram.steps[stepIndex]
  const last = stepIndex === diagram.steps.length - 1
  useEffect(() => {
    if (!playing) return
    if (last) {
      setPlaying(false)
      return
    }
    const animationEnd = Math.max(
      ...step.animations.map((a) => a.duration * (a.effect === 'flow' ? 2 : 1) + a.delay),
    )
    const delay = Math.max(4500, animationEnd + 1500, step.caption.split(/\s+/).length * 330)
    const timer = window.setTimeout(() => onStep(stepIndex + 1), delay)
    return () => window.clearTimeout(timer)
  }, [playing, stepIndex, last, step, onStep])

  function go(index: number) {
    setPlaying(false)
    onStep(index)
  }

  return (
    <div className="card visual-player">
      <div className="row">
        <span className="pill">
          Step {stepIndex + 1} of {diagram.steps.length}
        </span>
        <div className="visual-track">
          {diagram.steps.map((s, i) => (
            <button
              key={s.id}
              aria-label={'Go to step ' + (i + 1)}
              aria-current={i === stepIndex ? 'step' : undefined}
              className={i <= stepIndex ? 'filled' : ''}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button
          className="link visual-zoom"
          aria-pressed={zoom}
          aria-label="Enlarge diagram"
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
        </button>
      </div>
      <div className={'visual-board' + (zoom ? ' enlarged' : '')}>
        <Scene key={replay} step={step} />
      </div>
      <div className="visual-caption row" aria-live="polite" aria-atomic="true">
        <img src="/lumi.svg" width="44" alt="" />
        <p>{step.caption}</p>
      </div>
      <div className="visual-controls">
        <button className="secondary" disabled={!stepIndex} onClick={() => go(stepIndex - 1)}>
          <ArrowLeft /> Back
        </button>
        <div className="row">
          <button
            className="link"
            onClick={() => {
              go(0)
              setReplay((r) => r + 1)
            }}
          >
            <RotateCcw size={17} /> Replay
          </button>
          <button
            className="link"
            aria-pressed={playing}
            onClick={() => {
              if (last) onStep(0)
              setPlaying(!playing)
            }}
          >
            {playing ? (
              <>
                <Pause size={17} /> Pause
              </>
            ) : (
              <>
                <Play size={17} /> Autoplay
              </>
            )}
          </button>
        </div>
        <button className="primary" disabled={last} onClick={() => go(stepIndex + 1)}>
          Next <ArrowRight />
        </button>
      </div>
    </div>
  )
}
