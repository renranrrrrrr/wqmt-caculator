import { getBrandSetDefinition } from './brandSetDefinitions'

export function createBrandSetRuntimeState(runtimeUnits) {
  const state = {}

  for (const unit of runtimeUnits) {
    state[unit.id] = {}
  }

  return state
}

function ensureSetState(runtimeState, unitId, setKey) {
  if (!runtimeState[unitId]) {
    runtimeState[unitId] = {}
  }

  if (!runtimeState[unitId][setKey]) {
    runtimeState[unitId][setKey] = {
      cooldownReadyFrame: 0,
    }
  }

  return runtimeState[unitId][setKey]
}

export function triggerActiveBrandSetsOnPlayerUsePower({
  runtimeUnits,
  frame,
  brandSetRuntimeState,
  addEnergy,
  scheduleEnergy,
}) {
  for (const unit of runtimeUnits) {
    const activeSets = unit.resolvedEquipment?.activeSets || []

    for (const activeSet of activeSets) {
      const setDefinition =
        activeSet?.definition || getBrandSetDefinition(activeSet?.setKey)

      if (!setDefinition?.runtimeHooks?.onPlayerUsePower) continue

      const setState = ensureSetState(
        brandSetRuntimeState,
        unit.id,
        setDefinition.setKey,
      )

      const effect = setDefinition.setEffects?.[0]

      if (!effect) continue

      if (frame < setState.cooldownReadyFrame) continue

      if (setDefinition.setKey === 'tuning_zero') {
        addEnergy(unit.id, Number(effect.instantEnergy || 0), frame, 'set_tuning_zero')
        setState.cooldownReadyFrame =
          frame + Number(effect.cooldownSeconds || 0) * 15
      }

      if (setDefinition.setKey === 'flower') {
        addEnergy(unit.id, Number(effect.instantEnergy || 0), frame, 'set_flower_instant')

        for (let i = 1; i <= Number(effect.tickCount || 0); i += 1) {
          scheduleEnergy(
            unit.id,
            frame + i * Number(effect.tickIntervalSeconds || 1) * 15,
            Number(effect.tickEnergy || 0),
            'set_flower_tick',
          )
        }

        setState.cooldownReadyFrame =
          frame + Number(effect.cooldownSeconds || 0) * 15
      }
    }
  }
}