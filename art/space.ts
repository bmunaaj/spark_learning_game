// Bake the starfield once with `npx tsx art/space.ts` to keep the map lightweight.
import sharp from "sharp"

let seed = 404
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 2 ** 32
}

const samples = Float32Array.from({ length: 65536 }, random)
function value(x: number, y: number) {
  return samples[(x & 255) + ((y & 255) << 8)]
}

function smooth(t: number) {
  return t * t * (3 - 2 * t)
}

function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y)
  const u = smooth(x - i),
    v = smooth(y - j)
  return (
    (1 - v) * ((1 - u) * value(i, j) + u * value(i + 1, j)) +
    v * ((1 - u) * value(i, j + 1) + u * value(i + 1, j + 1))
  )
}

function cloud(x: number, y: number) {
  let sum = 0,
    a = 0.48
  for (let i = 0; i < 8; i++) {
    sum += (noise(x, y) - 0.5) * a
    a *= 0.61
    ;[x, y] = [1.63 * x - 1.23 * y + 23, 1.23 * x + 1.63 * y]
  }
  return sum
}

const width = 2400,
  height = 1600
const pixels = Buffer.alloc(width * height * 3)
function haze(t: number) {
  return Math.exp(-t * t)
}

for (let j = 0; j < height; j++) {
  for (let i = 0; i < width; i++) {
    const x = i / width,
      y = j / height
    const fog = cloud(6 * x, 4 * y)
    const path = y + x * 0.92 - 0.81 + 0.09 * Math.sin(x * 9) + fog * 0.53
    const dust = cloud(x * 13 + fog, y * 9 + fog * 2)
    const stars = haze(6 * path) * Math.max(0, 0.63 + dust * 2.7)
    const indigo = haze((path - 0.35) * 4) * (0.45 + fog) + haze(path * 3) * 0.4
    const violet = haze((y - x - 0.28 + fog) * 5) * Math.max(0, 0.28 + dust)
    const index = (j * width + i) * 3
    const grit = (random() - 0.5) * (4 + 9 * stars)
    pixels[index] = Math.min(
      255,
      11 + grit + stars * 62 + indigo * 15 + violet * 45,
    )
    pixels[index + 1] = Math.min(
      255,
      9 + grit + stars * 23 + indigo * 17 + violet * 10,
    )
    pixels[index + 2] = Math.min(
      255,
      32 + grit + stars * 106 + indigo * 63 + violet * 69,
    )
  }
}

for (let n = 0; n < 8000; n++) {
  const cx = random() * width,
    cy = random() * height
  const size = 0.4 + random() ** 6 * 1.9
  const light = random() * 130 + 43
  const tint = random() < 0.35 ? [0.63, 0.72, 1] : [0.89, 0.8, 1]
  for (
    let y = Math.max(0, Math.floor(cy - size * 5));
    y < Math.min(height, cy + size * 5);
    y++
  ) {
    for (
      let x = Math.max(0, Math.floor(cx - size * 5));
      x < Math.min(width, cx + size * 5);
      x++
    ) {
      const r = Math.hypot(x - cx, y - cy) / size
      const alpha = (haze(r) + 0.13 * haze(r / 3)) * light
      for (let c = 0; c < 3; c++) {
        const index = (y * width + x) * 3 + c
        pixels[index] = Math.min(255, pixels[index] + alpha * tint[c])
      }
    }
  }
}

sharp(pixels, { raw: { width, height, channels: 3 } })
  .webp({ quality: 94 })
  .toFile("public/space.webp")
