import { FPS } from './constants'

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function frameToCountdownLabel(frame, totalFrames) {
  const remain = totalFrames - frame
  const minutes = Math.floor(remain / (FPS * 60))
  const seconds = Math.floor((remain % (FPS * 60)) / FPS)
  const f = remain % FPS
  return `${minutes}m${seconds}s${f}f`
}

export function parseTimeToFrame(text, totalFrames) {
  const trimmed = text.trim()
  const match = trimmed.match(/^(?:(\d+)m)?(?:(\d+)s)?(?:(\d+)f)?$/i)

  if (!match) return null

  const m = Number(match[1] || 0)
  const s = Number(match[2] || 0)
  const f = Number(match[3] || 0)

  const remainFrames = m * 60 * FPS + s * FPS + f

  if (remainFrames < 0 || remainFrames > totalFrames) return null

  return totalFrames - remainFrames
}