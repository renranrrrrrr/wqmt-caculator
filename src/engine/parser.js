import { EVENT_TYPES } from './constants'
import { parseTimeToFrame } from './time'

function createId() {
  return crypto.randomUUID()
}

export function buildEventsFromText(commandText, characters, player, totalFrames) {
  const nameSet = new Set([
    ...characters.map((character) => character.name),
    player?.name || '局长',
  ])

  const rows = commandText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const parsed = []
  const errors = []

  rows.forEach((line, index) => {
    const parts = line.split(',').map((item) => item.trim())

    if (parts.length < 3) {
      errors.push(`第 ${index + 1} 行格式错误：至少需要 时间,角色名,事件类型`)
      return
    }

    const [
      timeText,
      actorName,
      eventType,
      valueText = '',
      targetName = '',
      metaId = '',
    ] = parts

    const frame = parseTimeToFrame(timeText, totalFrames)

    if (frame === null) {
      errors.push(`第 ${index + 1} 行时间无法解析：${timeText}`)
      return
    }

    if (!nameSet.has(actorName)) {
      errors.push(`第 ${index + 1} 行角色不存在：${actorName}`)
      return
    }

    if (!EVENT_TYPES.some((event) => event.value === eventType)) {
      errors.push(`第 ${index + 1} 行事件类型非法：${eventType}`)
      return
    }

    parsed.push({
      id: metaId || createId(),
      frame,
      actorName,
      eventType,
      value: valueText,
      targetName,
      raw: line,
    })
  })

  parsed.sort((a, b) => a.frame - b.frame)

  return {
    parsed,
    errors,
  }
}