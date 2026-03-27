import { getBrandSetDefinition } from './brandSetDefinitions'
import { getBrandDefinitionById } from './brandDefinitions'

function normalizeBrandSlotValue(slotValue) {
  if (!slotValue) return null

  if (typeof slotValue === 'string') {
    return getBrandDefinitionById(slotValue)
  }

  if (typeof slotValue === 'object' && slotValue.id) {
    return getBrandDefinitionById(slotValue.id) || slotValue
  }

  return null
}

export function createEmptyEquipmentSlots() {
  return {
    1: null,
    2: null,
    3: null,
  }
}

export function getEquippedBrandsFromSlots(equipmentSlots) {
  return Object.values(equipmentSlots)
    .map((slotValue) => normalizeBrandSlotValue(slotValue))
    .filter(Boolean)
}

export function collectBaseEffectsFromEquipmentSlots(equipmentSlots) {
  return getEquippedBrandsFromSlots(equipmentSlots).flatMap(
    (brand) => brand.baseEffects || [],
  )
}

export function groupEquippedBrandsBySetKey(equipmentSlots) {
  const result = {}

  for (const brand of getEquippedBrandsFromSlots(equipmentSlots)) {
    if (!brand.setKey) continue

    if (!result[brand.setKey]) {
      result[brand.setKey] = []
    }

    result[brand.setKey].push(brand)
  }

  return result
}

export function getActiveBrandSets(equipmentSlots) {
  const grouped = groupEquippedBrandsBySetKey(equipmentSlots)

  return Object.entries(grouped)
    .map(([setKey, brands]) => {
      const definition = getBrandSetDefinition(setKey)
      if (!definition) return null

      const equippedSlots = brands.map((brand) => brand.slot)
      const isActive = definition.requiredSlots.every((slot) =>
        equippedSlots.includes(slot),
      )

      if (!isActive) return null

      return {
        setKey,
        definition,
        brands,
      }
    })
    .filter(Boolean)
}

export function resolveCharacterEquipment(equipmentSlots) {
  return {
    baseEffects: collectBaseEffectsFromEquipmentSlots(equipmentSlots),
    activeSets: getActiveBrandSets(equipmentSlots),
  }
}

export function buildResolvedEquipmentStats(equipmentSlots) {
  const { baseEffects, activeSets } = resolveCharacterEquipment(equipmentSlots)

  const attackMultiplierBonus = baseEffects
    .filter((effect) => effect.effectType === 'attack_multiplier')
    .reduce((sum, effect) => sum + Number(effect.value || 0), 0)

  const hpMultiplierBonus = baseEffects
    .filter((effect) => effect.effectType === 'hp_multiplier')
    .reduce((sum, effect) => sum + Number(effect.value || 0), 0)

  const energyEfficiencyBonus = baseEffects
    .filter((effect) => effect.effectType === 'energy_efficiency_bonus')
    .reduce((sum, effect) => sum + Number(effect.value || 0), 0)

  return {
    baseEffects,
    activeSets,
    attackMultiplierBonus,
    hpMultiplierBonus,
    energyEfficiencyBonus,
  }
}