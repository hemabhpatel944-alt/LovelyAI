import type { VisualNode } from './diagram'

export type Point = { x: number; y: number }
export type Placed = VisualNode & { w: number; h: number }

// Snap to the nearest free cell so repeated coordinates cannot hide a node.
// Pack empty rows and columns, turning wide diagrams vertically on phones.
export function layout(elements: VisualNode[], narrow: boolean) {
  const cells = Array.from({ length: 9 }, (_, i) => ({ x: i % 3, y: Math.floor(i / 3) }))
  const placed = elements.map((node) => {
    const score = (p: Point) => (node.x - p.x * 50) ** 2 + (node.y - p.y * 50) ** 2
    cells.sort((a, b) => score(a) - score(b))
    return { ...node, ...cells.shift()! }
  })
  const axis = (coord: keyof Point) => [...new Set(placed.map((n) => n[coord]))].sort()
  const xs = axis('x'),
    ys = axis('y')
  const swap = narrow && xs.length > ys.length
  const columns = swap ? ys.length : xs.length
  const rows = swap ? xs.length : ys.length
  const gapX = narrow ? 173 : 204
  const gapY = 138
  const width = columns * gapX + 12
  const height = rows * gapY + 16
  const nodes = placed.map((n) => {
    const cx = xs.indexOf(n.x),
      cy = ys.indexOf(n.y)
    return {
      ...n,
      x: 6 + ((swap ? cy : cx) + 0.5) * gapX,
      y: 8 + ((swap ? cx : cy) + 0.5) * gapY,
      w: n.type === 'circle' ? 98 : 134,
      h: n.type === 'circle' || n.type === 'diamond' ? 98 : n.type === 'database' ? 82 : 72,
    }
  })
  return { nodes, width, height }
}

function edge(node: Placed, toward: Point, padding: number) {
  const dx = toward.x - node.x,
    dy = toward.y - node.y
  const nx = Math.abs(dx) / (node.w / 2),
    ny = Math.abs(dy) / (node.h / 2)
  const radius =
    node.type === 'circle'
      ? Math.hypot(nx, ny)
      : node.type === 'diamond'
        ? nx + ny
        : Math.max(nx, ny)
  const t = 1 / radius + padding / Math.hypot(dx, dy)
  return { x: node.x + dx * t, y: node.y + dy * t }
}

export function connector(from: Placed, to: Placed, nodes: Placed[]) {
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  // Bend around an intervening node, including a return path on the opposite side.
  if (nodes.some((n) => n.x === mid.x && n.y === mid.y)) {
    if (from.x === to.x) mid.x += Math.sign(to.y - from.y) * 108
    else mid.y -= Math.sign(to.x - from.x) * 86
  }
  const start = edge(from, mid, 6)
  const end = edge(to, mid, 9)
  return `M${start.x},${start.y} Q${mid.x},${mid.y} ${end.x},${end.y}`
}
