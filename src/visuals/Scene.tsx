import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Lightbulb } from 'lucide-react'
import type { Animation, Step } from './diagram'
import { connector, layout, type Placed } from './layout'

function Shape({ node }: { node: Placed }) {
  const x = node.w / 2,
    y = node.h / 2
  switch (node.type) {
    case 'circle':
      return <circle r={x} />
    case 'diamond':
      return <path d={`M0,-${y} L${x},0 0,${y} -${x},0 Z`} strokeLinejoin="round" />
    case 'database':
      return (
        <>
          <path d="M-67 -29 V29 a67 12 0 0 0 134 0 V-29" />
          <ellipse cy="-29" rx="67" ry="12" />
        </>
      )
    case 'text':
      return <path d="M-56 32 H56" strokeLinecap="round" />
    default:
      return (
        <rect
          x={-x}
          y={-y}
          width={node.w}
          height={node.h}
          rx="17"
          strokeDasharray={node.type === 'container' ? '6 5' : undefined}
        />
      )
  }
}

function timing(animation?: Animation) {
  return animation
    ? { duration: animation.duration / 1000, delay: animation.delay / 1000 }
    : { duration: 0.3 }
}

function Part({
  node,
  active,
  animation,
}: {
  node: Placed
  active: boolean
  animation?: Animation
}) {
  const effect = animation?.effect
  const initial = {
    opacity: effect === 'pulse' ? 1 : 0,
    scale: effect === 'pop' ? 0.65 : 1,
    y: effect === 'slide' ? 16 : 0,
  }
  const top = node.type === 'database' ? 7 : node.type === 'icon' ? 10 : 0
  return (
    <g transform={`translate(${node.x} ${node.y})`} className={'visual-node node-' + node.color}>
      <motion.g
        initial={animation ? initial : false}
        animate={{ opacity: 1, scale: effect === 'pulse' ? [1, 1.08, 1] : 1, y: 0 }}
        transition={timing(animation)}
      >
        {active && (
          <g fill="none" stroke="currentColor" strokeWidth="13" opacity=".17">
            <Shape node={node} />
          </g>
        )}
        <g fill="var(--node-fill)" stroke="currentColor" strokeWidth={active ? 3.5 : 1.8}>
          <Shape node={node} />
        </g>
        {node.type === 'icon' && <Lightbulb x="-9" y="-30" size="18" />}
        <foreignObject x={-node.w / 2} y={-node.h / 2 + top} width={node.w} height={node.h}>
          <div
            className={'visual-label shape-' + node.type + (node.label.length > 18 ? ' dense' : '')}
          >
            {node.label}
          </div>
        </foreignObject>
        {active && (
          <g transform={`translate(${node.w * 0.4} ${-node.h * 0.42})`}>
            <circle r="10" fill="currentColor" />
            <path d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7" fill="var(--surface)" />
          </g>
        )}
      </motion.g>
    </g>
  )
}

export default function Scene({ step }: { step: Step }) {
  const reduced = useReducedMotion()
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 560px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 560px)')
    const resize = () => setNarrow(query.matches)
    query.addEventListener('change', resize)
    return () => query.removeEventListener('change', resize)
  }, [])
  const { nodes, width, height } = layout(step.elements, narrow)
  const byId = (id: string) => nodes.find((n) => n.id === id)!
  const animation = (id: string) =>
    reduced ? undefined : step.animations.find((a) => a.target === id)
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="visual-scene"
      style={{ maxWidth: width * 1.3 }}
      role="img"
      aria-label={step.caption}
    >
      <desc>
        {nodes.map((n) => n.label).join(', ')}.
        {step.connections.map((c) => byId(c.from).label + ' → ' + byId(c.to).label).join('. ')}
      </desc>
      <defs>
        {['normal', 'active'].map((kind) => (
          <marker
            key={kind}
            id={'tip-' + kind}
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="5"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path
              d="M0,0 L10,5 0,10 Z"
              fill={kind === 'active' ? 'var(--accent)' : 'var(--muted)'}
            />
          </marker>
        ))}
      </defs>
      <g key={step.id}>
        {step.connections.map((c) => {
          const d = connector(byId(c.from), byId(c.to), nodes)
          const active = step.highlights.includes(c.id)
          const motionSpec = animation(c.id)
          const effect = motionSpec?.effect
          const { delay, duration } = timing(motionSpec)
          return (
            <g key={c.id} color={active ? 'var(--accent)' : 'var(--muted)'}>
              {active && (
                <path d={d} stroke="currentColor" opacity=".14" fill="none" strokeWidth="12" />
              )}
              <motion.path
                d={d}
                stroke="currentColor"
                fill="none"
                strokeWidth={active ? 3.5 : 2.2}
                markerEnd={
                  c.type === 'arrow'
                    ? active
                      ? 'url(#tip-active)'
                      : 'url(#tip-normal)'
                    : undefined
                }
                initial={
                  motionSpec
                    ? { pathLength: effect === 'draw' ? 0 : 1, opacity: effect === 'fade' ? 0 : 1 }
                    : false
                }
                animate={{ pathLength: 1, opacity: effect === 'pulse' ? [1, 0.2, 1] : 1 }}
                transition={timing(motionSpec)}
              />
              {effect === 'flow' && (
                <motion.path
                  d={d}
                  fill="none"
                  stroke="var(--pink)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.04, pathOffset: 0, opacity: 0 }}
                  animate={{ pathOffset: -0.96, opacity: [0, 1, 1, 0] }}
                  transition={{ duration, delay, ease: 'linear', repeat: 1 }}
                />
              )}
            </g>
          )
        })}
        {nodes.map((n) => (
          <Part
            key={n.id}
            node={n}
            active={step.highlights.includes(n.id)}
            animation={animation(n.id)}
          />
        ))}
      </g>
    </svg>
  )
}
