/* Canvas height in px for a set of nodes: the lowest node's top plus a node's
   height (56) plus 120 of breathing room, never under 200. */
export function canvasHeightFor(nodes) {
  const extent = Math.max(...nodes.map((n) => n.position.y)) + 56
  return Math.max(200, extent + 120)
}
