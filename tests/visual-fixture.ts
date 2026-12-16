import type { Diagram, Step } from '../src/visuals/diagram'

const first: Step = {
  id: 'write',
  caption: 'Write print("Hello") in a Python script. The file holds the instructions.',
  elements: [
    { id: 'code', label: 'hello.py', type: 'box', x: 0, y: 50, color: 'pink' },
    { id: 'run', label: 'Interpreter', type: 'circle', x: 50, y: 50, color: 'purple' },
  ],
  connections: [{ id: 'read', type: 'arrow', from: 'code', to: 'run' }],
  highlights: ['code'],
  animations: [
    { target: 'code', effect: 'pop', duration: 600, delay: 0 },
    { target: 'read', effect: 'draw', duration: 850, delay: 400 },
  ],
}
const second: Step = {
  id: 'execute',
  caption: 'The interpreter runs the instruction and sends Hello to your terminal.',
  elements: [
    ...first.elements,
    { id: 'out', label: 'Hello', type: 'box', x: 100, y: 50, color: 'mint' },
  ],
  connections: [...first.connections, { id: 'print', type: 'arrow', from: 'run', to: 'out' }],
  highlights: ['run', 'print'],
  animations: [
    { target: 'run', effect: 'pulse', duration: 850, delay: 0 },
    { target: 'print', effect: 'flow', duration: 900, delay: 200 },
    { target: 'out', effect: 'slide', duration: 450, delay: 700 },
  ],
}
export const diagram: Diagram = {
  schemaVersion: 1,
  title: 'From script to screen',
  steps: [first, second],
}
