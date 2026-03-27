import { FPS, MAX_BATTLE_SECONDS } from './constants'
import { buildEventsFromText } from './parser'
import { clamp, frameToCountdownLabel } from './time'
import { createDefaultPlayer } from './factories'
import { buildResolvedEquipmentStats } from './equipment/equipmentResolver'
import {
  createBrandSetRuntimeState,
  triggerActiveBrandSetsOnPlayerUsePower,
} from './equipment/brandSetRuntime'

function addEnergyToUnit(unit, amount, frame, type, eventId, raw) {
  const before = unit.energy
  unit.energy += Number(amount || 0)

  if (unit.energy > unit.maxEnergy) {
    unit.overflowEnergy += unit.energy - unit.maxEnergy
    unit.energy = unit.maxEnergy
  }

  unit.log.push({
    frame,
    type,
    before,
    after: unit.energy,
    eventId,
    raw,
    success: true,
  })
}

export function simulateBattle({ totalSeconds, characters, player, commandText }) {
  const totalFrames = clamp(
    Math.round(totalSeconds * FPS),
    1,
    MAX_BATTLE_SECONDS * FPS,
  )

  const finalPlayer = player || createDefaultPlayer()

  const { parsed: textEvents, errors } = buildEventsFromText(
    commandText,
    characters,
    finalPlayer,
    totalFrames,
  )

  const eventsByFrame = new Map()

  for (const event of textEvents) {
    if (!eventsByFrame.has(event.frame)) {
      eventsByFrame.set(event.frame, [])
    }
    eventsByFrame.get(event.frame).push(event)
  }

  const runtime = characters.map((character) => {
    const equipmentSlots = character.equipmentSlots || { 1: null, 2: null, 3: null }
    const resolvedEquipment = buildResolvedEquipmentStats(equipmentSlots)

    const attackMultiplierBonus = Number(
      resolvedEquipment.attackMultiplierBonus || 0,
    )
    const hpMultiplierBonus = Number(resolvedEquipment.hpMultiplierBonus || 0)

    const finalAttack = Number(character.attack || 0) * (1 + attackMultiplierBonus)
    const finalHp = Number(character.hp || 0) * (1 + hpMultiplierBonus)

    const maxEnergy = Number(character.ultCost) * Number(character.ultStacks)

    return {
      ...character,
      attack: finalAttack,
      hp: finalHp,
      equipmentSlots,
      resolvedEquipment,
      maxEnergy,
      energy: clamp(Number(character.initialEnergy), 0, maxEnergy),
      overflowEnergy: 0,
      log: [],
    }
  })

  const brandSetRuntimeState = createBrandSetRuntimeState(runtime)

  const playerRuntime = {
    ...finalPlayer,
    powerPoints: clamp(
      Number(finalPlayer.powerPoints || 0),
      0,
      Number(finalPlayer.powerMax || 5),
    ),
    log: [],
  }

  const scheduledEnergyByFrame = new Map()

  function scheduleEnergy(unitId, frame, amount, type, eventId, raw) {
    if (!scheduledEnergyByFrame.has(frame)) {
      scheduledEnergyByFrame.set(frame, [])
    }

    scheduledEnergyByFrame.get(frame).push({
      unitId,
      amount,
      type,
      eventId,
      raw,
    })
  }

  const chartData = []

  for (let frame = 0; frame <= totalFrames; frame += 1) {
    if (frame > 0) {
      for (const unit of runtime) {
        
        const finalEnergyEfficiency =
          Number(unit.energyEfficiency || 0) +
          Number(unit.resolvedEquipment?.energyEfficiencyBonus || 0)

        const regenPerFrame = (1 / FPS) * finalEnergyEfficiency

        const before = unit.energy
        unit.energy += regenPerFrame

        if (unit.energy > unit.maxEnergy) {
          unit.overflowEnergy += unit.energy - unit.maxEnergy
          unit.energy = unit.maxEnergy
        }

        unit.log.push({
          frame,
          type: 'natural_regen',
          before,
          after: unit.energy,
          success: true,
        })
      }
    }

    const scheduled = scheduledEnergyByFrame.get(frame) || []
    for (const item of scheduled) {
      const unit = runtime.find((target) => target.id === item.unitId)
      if (!unit) continue

      addEnergyToUnit(
        unit,
        item.amount,
        frame,
        item.type,
        item.eventId,
        item.raw,
      )
    }

    const events = eventsByFrame.get(frame) || []

    for (const event of events) {
      if (event.eventType === 'ult') {
        const actor = runtime.find((item) => item.name === event.actorName)
        if (!actor) continue

        const before = actor.energy

        if (before < actor.ultCost) {
          actor.log.push({
            frame,
            type: 'ult',
            before,
            after: before,
            raw: event.raw,
            eventId: event.id,
            success: false,
          })
          continue
        }

        actor.energy -= actor.ultCost

        actor.log.push({
          frame,
          type: 'ult',
          before,
          after: actor.energy,
          raw: event.raw,
          eventId: event.id,
          success: true,
        })
      } else if (event.eventType === 'gain') {
        const actor = runtime.find((item) => item.name === event.actorName)
        if (!actor) continue

        addEnergyToUnit(
          actor,
          Number(event.value || 0),
          frame,
          'gain',
          event.id,
          event.raw,
        )
      } else if (event.eventType === 'empower') {
        const actor = runtime.find((item) => item.name === event.actorName)
        if (!actor) continue

        addEnergyToUnit(
          actor,
          10,
          frame,
          'empower',
          event.id,
          event.raw,
        )
      } else if (event.eventType === 'addPower') {
        const before = playerRuntime.powerPoints

        if (event.actorName !== playerRuntime.name) {
          playerRuntime.log.push({
            frame,
            type: 'addPower',
            before,
            after: before,
            raw: event.raw,
            eventId: event.id,
            success: false,
          })
          continue
        }

        playerRuntime.powerPoints = clamp(
          before + Number(event.value || 0),
          0,
          Number(playerRuntime.powerMax || 5),
        )

        playerRuntime.log.push({
          frame,
          type: 'addPower',
          before,
          after: playerRuntime.powerPoints,
          raw: event.raw,
          eventId: event.id,
          success: true,
        })
      } else if (event.eventType === 'power') {
        const before = playerRuntime.powerPoints
        const cost = Number(playerRuntime.currentPowerCost || 1)

        if (event.actorName !== playerRuntime.name) {
          playerRuntime.log.push({
            frame,
            type: 'power',
            before,
            after: before,
            raw: event.raw,
            eventId: event.id,
            success: false,
          })
          continue
        }

        if (before < cost) {
          playerRuntime.log.push({
            frame,
            type: 'power',
            before,
            after: before,
            raw: event.raw,
            eventId: event.id,
            success: false,
          })
          continue
        }

        playerRuntime.powerPoints -= cost

        playerRuntime.log.push({
          frame,
          type: 'power',
          before,
          after: playerRuntime.powerPoints,
          raw: event.raw,
          eventId: event.id,
          success: true,
          powerType: playerRuntime.currentPowerType,
        })

        if (
          playerRuntime.currentPowerType === 'empower' &&
          event.targetName
        ) {
          const target = runtime.find((item) => item.name === event.targetName)
          if (target) {
            addEnergyToUnit(
              target,
              10,
              frame,
              'power_empower',
              event.id,
              event.raw,
            )
          }
        }

        triggerActiveBrandSetsOnPlayerUsePower({
          runtimeUnits: runtime,
          frame,
          brandSetRuntimeState,
          addEnergy: (unitId, amount, triggerFrame, type) => {
            const unit = runtime.find((item) => item.id === unitId)
            if (!unit) return

            addEnergyToUnit(unit, amount, triggerFrame, type, event.id, event.raw)
          },
          scheduleEnergy: (unitId, targetFrame, amount, type) => {
            if (!scheduledEnergyByFrame.has(targetFrame)) {
              scheduledEnergyByFrame.set(targetFrame, [])
            }

            scheduledEnergyByFrame.get(targetFrame).push({
              unitId,
              amount,
              type,
              eventId: event.id,
              raw: event.raw,
            })
          },
        })
      }
    }

    const row = {
      frame,
      label: frameToCountdownLabel(frame, totalFrames),
    }

    for (const unit of runtime) {
      row[unit.name] = Number(unit.energy.toFixed(3))
    }

    chartData.push(row)
  }

  return {
    totalFrames,
    chartData,
    runtime,
    player: playerRuntime,
    parseErrors: errors,
    events: textEvents,
  }
}