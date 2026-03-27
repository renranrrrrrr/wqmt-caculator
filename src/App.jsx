import { useEffect, useMemo, useState } from 'react'
import CharacterEditor from './components/CharacterEditor'
import EventEditor from './components/EventEditor'
import EnergyChart from './components/EnergyChart'
import RuntimeSummary from './components/RuntimeSummary'
import PlayerEditor from './components/PlayerEditor'
import {
  defaultBattleSeconds,
  defaultCharacters,
} from './data/defaultData'
import { FPS, MAX_TEAM_SIZE } from './engine/constants'
import {
  createDefaultCharacter,
  createDefaultPlayer,
} from './engine/factories'
import { simulateBattle } from './engine/simulator'

function createEventCard(actorId = '', targetId = '') {
  return {
    id: crypto.randomUUID(),
    minute: 0,
    second: 0,
    frame: 0,
    actorId,
    targetId,
    eventType: 'gain',
    value: 1,
  }
}

function getEventRemainFrames(eventItem) {
  return (eventItem.minute * 60 + eventItem.second) * FPS + eventItem.frame
}

function getEventActualFrame(eventItem, totalSeconds) {
  return totalSeconds * FPS - getEventRemainFrames(eventItem)
}

function sortEventsForDisplay(events, totalSeconds) {
  return [...events].sort((a, b) => {
    const frameA = getEventActualFrame(a, totalSeconds)
    const frameB = getEventActualFrame(b, totalSeconds)
    return frameA - frameB
  })
}

function isEventTimeValid(eventItem, totalSeconds) {
  if (eventItem.minute < 0) return false
  if (eventItem.second < 0 || eventItem.second > 59) return false
  if (eventItem.frame < 0 || eventItem.frame >= FPS) return false

  const remainFrames = getEventRemainFrames(eventItem)
  return remainFrames <= totalSeconds * FPS
}

function serializeEventsToCommandText(events, characters, player, totalSeconds) {
  return sortEventsForDisplay(events, totalSeconds)
    .filter((eventItem) => isEventTimeValid(eventItem, totalSeconds))
    .map((eventItem) => {
      const actorName =
        eventItem.actorId === player.id
          ? player.name
          : characters.find((character) => character.id === eventItem.actorId)
              ?.name

      if (!actorName) return null

      const targetName =
        characters.find((character) => character.id === eventItem.targetId)
          ?.name || ''

      const timeText = `${eventItem.minute}m${eventItem.second}s${eventItem.frame}f`

      if (eventItem.eventType === 'ult') {
        return `${timeText}, ${actorName}, ult, 0, , ${eventItem.id}`
      }

      if (eventItem.eventType === 'gain') {
        return `${timeText}, ${actorName}, gain, ${Number(eventItem.value || 0)}, , ${eventItem.id}`
      }

      if (eventItem.eventType === 'addPower') {
        return `${timeText}, ${player.name}, addPower, ${Number(eventItem.value || 0)}, , ${eventItem.id}`
      }

      if (eventItem.eventType === 'power') {
        return `${timeText}, ${player.name}, power, ${player.currentPowerType}, ${targetName}, ${eventItem.id}`
      }

      return null
    })
    .filter(Boolean)
    .join('\n')
}

function validateUltEvent(nextEvent, allEvents, characters, player, totalSeconds) {
  if (nextEvent.eventType !== 'ult') {
    return { ok: true }
  }

  const actor = characters.find((character) => character.id === nextEvent.actorId)

  if (!actor) {
    return { ok: false, message: '释放大招必须由角色执行。' }
  }

  const nextCommandText = serializeEventsToCommandText(
    allEvents.map((item) => (item.id === nextEvent.id ? nextEvent : item)),
    characters,
    player,
    totalSeconds,
  )

  const result = simulateBattle({
    totalSeconds,
    characters,
    player,
    commandText: nextCommandText,
  })

  const runtimeActor = result.runtime.find((unit) => unit.id === actor.id)
  const targetLog = runtimeActor?.log.find(
    (log) => log.type === 'ult' && log.eventId === nextEvent.id,
  )

  if (!targetLog) {
    return { ok: false, message: '无法验证该大招事件。' }
  }

  if (!targetLog.success) {
    return {
      ok: false,
      message: `${actor.name} 在该时刻能量不足，无法加入“释放大招”事件。`,
    }
  }

  return { ok: true }
}

function validatePowerEvent(nextEvent, allEvents, characters, player, totalSeconds) {
  if (nextEvent.eventType !== 'power') {
    return { ok: true }
  }

  const nextCommandText = serializeEventsToCommandText(
    allEvents.map((item) => (item.id === nextEvent.id ? nextEvent : item)),
    characters,
    player,
    totalSeconds,
  )

  const result = simulateBattle({
    totalSeconds,
    characters,
    player,
    commandText: nextCommandText,
  })

  const targetLog = result.player.log.find(
    (log) => log.type === 'power' && log.eventId === nextEvent.id,
  )

  if (!targetLog) {
    return { ok: false, message: '无法验证该权能事件。' }
  }

  if (!targetLog.success) {
    return {
      ok: false,
      message: `局长在该时刻权能值不足，无法加入“使用权能”事件。`,
    }
  }

  return { ok: true }
}

function App() {
  const [totalSeconds, setTotalSeconds] = useState(defaultBattleSeconds)
  const [characters, setCharacters] = useState(defaultCharacters)
  const [player, setPlayer] = useState(createDefaultPlayer())
  const [currentStep, setCurrentStep] = useState(1)
  const [windowStartFrame, setWindowStartFrame] = useState(0)

  const [eventCards, setEventCards] = useState(() => [
    {
      id: crypto.randomUUID(),
      minute: 2,
      second: 11,
      frame: 3,
      actorId: defaultCharacters[0]?.id || '',
      targetId: '',
      eventType: 'ult',
      value: 0,
    },
    {
      id: crypto.randomUUID(),
      minute: 2,
      second: 5,
      frame: 0,
      actorId: 'player',
      targetId: defaultCharacters[0]?.id || '',
      eventType: 'power',
      value: 0,
    },
    {
      id: crypto.randomUUID(),
      minute: 1,
      second: 40,
      frame: 7,
      actorId: defaultCharacters[1]?.id || '',
      targetId: '',
      eventType: 'gain',
      value: 8,
    },
  ])

  const commandText = useMemo(() => {
    return serializeEventsToCommandText(
      eventCards,
      characters,
      player,
      totalSeconds,
    )
  }, [eventCards, characters, player, totalSeconds])

  const result = useMemo(() => {
    return simulateBattle({
      totalSeconds,
      characters,
      player,
      commandText,
    })
  }, [totalSeconds, characters, player, commandText])

  const lineNames = characters.map((character) => character.name)

  const duplicateNames = characters
    .map((character) => character.name.trim())
    .filter(Boolean)
    .filter((name, index, array) => array.indexOf(name) !== index)

  const uniqueDuplicateNames = [...new Set(duplicateNames)]

  const windowFrameLength = 40 * FPS
  const maxWindowStartFrame = Math.max(0, result.totalFrames - windowFrameLength)

  const visibleChartData = result.chartData.filter((row) => {
    return (
      row.frame >= windowStartFrame &&
      row.frame <= windowStartFrame + windowFrameLength
    )
  })

  useEffect(() => {
    if (windowStartFrame > maxWindowStartFrame) {
      setWindowStartFrame(maxWindowStartFrame)
    }
  }, [windowStartFrame, maxWindowStartFrame])

  useEffect(() => {
    setEventCards((prevEvents) =>
      sortEventsForDisplay(
        prevEvents.filter((eventItem) => isEventTimeValid(eventItem, totalSeconds)),
        totalSeconds,
      ),
    )
  }, [totalSeconds])

  function handleAddCharacter() {
    if (characters.length >= MAX_TEAM_SIZE) return

    const nextCharacter = createDefaultCharacter(characters.length + 1)

    setCharacters((prevCharacters) => [...prevCharacters, nextCharacter])
  }

  function handleDeleteCharacter(characterId) {
    setCharacters((prevCharacters) =>
      prevCharacters.filter((character) => character.id !== characterId),
    )

    setEventCards((prevEvents) =>
      prevEvents.filter(
        (eventItem) =>
          eventItem.actorId !== characterId && eventItem.targetId !== characterId,
      ),
    )
  }

  function handleAddEvent() {
    if (characters.length === 0) return

    setEventCards((prevEvents) =>
      sortEventsForDisplay(
        [...prevEvents, createEventCard(characters[0].id, characters[0].id)],
        totalSeconds,
      ),
    )
  }

  function handleDeleteEvent(eventId) {
    setEventCards((prevEvents) =>
      prevEvents.filter((eventItem) => eventItem.id !== eventId),
    )
  }

  function handleChangeEvent(nextEvent) {
    if (!isEventTimeValid(nextEvent, totalSeconds)) {
      alert('事件时间不合法，请检查分、秒、帧，且不能超过总时间。')
      return
    }

    if (
      (nextEvent.eventType === 'power' || nextEvent.eventType === 'addPower') &&
      nextEvent.actorId !== player.id
    ) {
      alert('只有“局长”能够执行“使用权能”或“增加权能”。')
      return
    }

    if (
      (nextEvent.eventType === 'ult' || nextEvent.eventType === 'gain') &&
      nextEvent.actorId === player.id
    ) {
      alert('“局长”不能执行“释放大招”或“获得能量”事件。')
      return
    }

    if (
      nextEvent.eventType === 'power' &&
      player.currentPowerType === 'empower' &&
      !nextEvent.targetId
    ) {
      alert('当前权能为“赋能”，请为该事件选择目标角色。')
      return
    }

    const nextEvents = eventCards.map((eventItem) =>
      eventItem.id === nextEvent.id ? nextEvent : eventItem,
    )

    const ultValidation = validateUltEvent(
      nextEvent,
      nextEvents,
      characters,
      player,
      totalSeconds,
    )

    if (!ultValidation.ok) {
      alert(ultValidation.message)
      return
    }

    const powerValidation = validatePowerEvent(
      nextEvent,
      nextEvents,
      characters,
      player,
      totalSeconds,
    )

    if (!powerValidation.ok) {
      alert(powerValidation.message)
      return
    }

    setEventCards(sortEventsForDisplay(nextEvents, totalSeconds))
  }

  return (
    <div>
      <h1>无期迷途战斗计算器</h1>

      {currentStep === 1 && (
        <>
          <section style={{ marginTop: '24px' }}>
            <h2>基础参数</h2>

            <div style={{ marginBottom: '12px' }}>
              <label>总时间（秒）</label>
              <br />
              <input
                type="number"
                min="1"
                max="300"
                value={totalSeconds}
                onChange={(event) => setTotalSeconds(Number(event.target.value))}
              />
            </div>
          </section>

          <PlayerEditor player={player} onChange={setPlayer} />

          <section style={{ marginTop: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                maxWidth: '720px',
              }}
            >
              <h2 style={{ margin: 0 }}>角色编辑</h2>

              <button
                type="button"
                onClick={handleAddCharacter}
                disabled={characters.length >= MAX_TEAM_SIZE}
                style={{
                  padding: '8px 14px',
                  border: '1px solid #2563eb',
                  background:
                    characters.length >= MAX_TEAM_SIZE ? '#d1d5db' : '#2563eb',
                  color: '#ffffff',
                  borderRadius: '6px',
                  cursor:
                    characters.length >= MAX_TEAM_SIZE ? 'not-allowed' : 'pointer',
                }}
              >
                添加角色
              </button>
            </div>

            <div style={{ marginTop: '8px', color: '#4b5563' }}>
              当前人数：{characters.length} / {MAX_TEAM_SIZE}
            </div>

            {uniqueDuplicateNames.length > 0 && (
              <div
                style={{
                  marginTop: '8px',
                  color: '#dc2626',
                  fontWeight: 500,
                }}
              >
                角色名重复：{uniqueDuplicateNames.join('、')}。当前事件按角色名匹配，重名会导致歧义。
              </div>
            )}

            {characters.map((character) => (
              <CharacterEditor
                key={character.id}
                character={character}
                onChange={(nextCharacter) => {
                  setCharacters((prevCharacters) =>
                    prevCharacters.map((item) =>
                      item.id === character.id ? nextCharacter : item,
                    ),
                  )
                }}
                onDelete={() => handleDeleteCharacter(character.id)}
              />
            ))}

            <div style={{ marginTop: '24px' }}>
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                style={{
                  padding: '10px 18px',
                  border: '1px solid #2563eb',
                  background: '#2563eb',
                  color: '#ffffff',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                完成编辑
              </button>
            </div>
          </section>
        </>
      )}

      {currentStep === 2 && (
        <>
          <div style={{ marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              style={{
                padding: '8px 14px',
                border: '1px solid #6b7280',
                background: '#ffffff',
                color: '#374151',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              返回编辑
            </button>
          </div>

          <EnergyChart
            chartData={visibleChartData}
            lineNames={lineNames}
            totalFrames={result.totalFrames}
            windowStartFrame={windowStartFrame}
            setWindowStartFrame={setWindowStartFrame}
            maxWindowStartFrame={maxWindowStartFrame}
            windowSeconds={40}
            maxEnergyAxisValue={
              Math.max(
                0,
                ...result.runtime.map((unit) => Number(unit.maxEnergy || 0)),
              ) + 5
            }
          />

          <EventEditor
            events={eventCards}
            characters={characters}
            player={player}
            totalSeconds={totalSeconds}
            parseErrors={result.parseErrors}
            onAddEvent={handleAddEvent}
            onChangeEvent={handleChangeEvent}
            onDeleteEvent={handleDeleteEvent}
          />

          <section style={{ marginTop: '24px' }}>
            <h2>解析结果</h2>
            <p>总帧数：{result.totalFrames}</p>
            <p>事件数：{result.events.length}</p>
            <p>采样点数：{result.chartData.length}</p>
          </section>

          <section style={{ marginTop: '24px' }}>
            <h2>局长摘要</h2>
            <div
              style={{
                marginBottom: '12px',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                background: '#ffffff',
                maxWidth: '520px',
              }}
            >
              <div><strong>{player.name}</strong></div>
              <div>战斗结束权能值：{result.player.powerPoints}</div>
              <div>当前权能类型：{player.currentPowerType}</div>
              <div>单次消耗权能值：{player.currentPowerCost}</div>
            </div>
          </section>

          <RuntimeSummary runtime={result.runtime} />
        </>
      )}
    </div>
  )
}

export default App