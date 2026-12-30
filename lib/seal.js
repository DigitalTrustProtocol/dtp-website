/**
 * Draws a seal from a hash: bands of woven lines, as on a banknote. Every number
 * comes from the bytes of the hash, so another text gives another seal.
 */
const f = (n) => Number(n.toFixed(1))

/** One closed wave around the centre, from crest to trough and back. */
function wave(radius, height, lobes, beat, depth) {
  const steps = lobes * 2
  const turn = (Math.PI * 2) / steps
  const point = (i) => {
    const swing = height * (1 - depth + depth * Math.cos(((i % steps) * turn) * beat))
    const r = radius + (i % 2 ? -swing : swing)
    const a = (i % steps) * turn
    const grip = r * turn * 0.42
    return { x: r * Math.cos(a), y: r * Math.sin(a), tx: -Math.sin(a) * grip, ty: Math.cos(a) * grip }
  }
  let from = point(0)
  let path = `M${f(from.x)} ${f(from.y)}`
  for (let i = 1; i <= steps; i += 1) {
    const to = point(i)
    path += `C${f(from.x + from.tx)} ${f(from.y + from.ty)} ${f(to.x - to.tx)} ${f(to.y - to.ty)} ${f(to.x)} ${f(to.y)}`
    from = to
  }
  return `${path}Z`
}

/** @param {string} hex 64 hex characters */
export function seal(hex, { className = 'seal', label = '' } = {}) {
  const byte = (i) => parseInt(hex.slice((i % 32) * 2, (i % 32) * 2 + 2), 16)
  const bands = [
    { radius: 84, height: 13 }, { radius: 62, height: 16 }, { radius: 38, height: 15 }, { radius: 17, height: 10 },
  ].map((band, i) => {
    const at = i * 7
    const lobes = [9, 7, 5, 3][i] + (byte(at) % [10, 9, 7, 5][i])
    const lines = 4 + (byte(at + 1) % 4)
    const id = `s${hex.slice(0, 10)}${i}`
    const path = wave(band.radius, band.height * (0.75 + byte(at + 2) / 1020), lobes, 3 + (byte(at + 3) % 5), (byte(at + 4) % 38) / 100)
    const turns = Array.from({ length: lines - 1 }, (_, k) => `<use href="#${id}" transform="rotate(${f((360 / lobes / lines) * (k + 1))})"/>`)
    return `<path id="${id}" d="${path}"/>${turns.join('')}`
  })
  const role = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  return `<svg class="${className}" viewBox="-101 -101 202 202" ${role} fill="none" stroke="currentColor" stroke-width=".55"><circle r="99.5"/>${bands.join('')}</svg>`
}
