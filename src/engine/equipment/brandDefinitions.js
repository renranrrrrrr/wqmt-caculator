import { Brand, BRAND_SLOTS } from '../entities/Brand'

export const BRAND_DEFINITIONS = {
  chaos_embrace_1: new Brand({
    id: 'chaos_embrace_1',
    name: '混沌之拥',
    slot: BRAND_SLOTS.SLOT_1,
    setKey: 'chaos_embrace',
    baseEffects: [
      {
        effectType: 'attack_multiplier',
        value: 0,
        note: '1号位固定为攻击力乘区增加，具体数值后续补充。',
      },
    ],
    description: '混沌之拥 1号位',
  }),

  chaos_embrace_2: new Brand({
    id: 'chaos_embrace_2',
    name: '混沌之拥',
    slot: BRAND_SLOTS.SLOT_2,
    setKey: 'chaos_embrace',
    baseEffects: [
      {
        effectType: 'hp_multiplier',
        value: 0,
        note: '2号位固定为生命值乘区增加，具体数值后续补充。',
      },
    ],
    description: '混沌之拥 2号位',
  }),

  chaos_embrace_3: new Brand({
    id: 'chaos_embrace_3',
    name: '混沌之拥',
    slot: BRAND_SLOTS.SLOT_3,
    setKey: 'chaos_embrace',
    baseEffects: [
      {
        effectType: 'custom',
        handlerKey: 'slot3_placeholder',
        note: '3号位基础效果后续补充。',
      },
    ],
    description: '混沌之拥 3号位',
  }),

  tuning_zero_1: new Brand({
    id: 'tuning_zero_1',
    name: '调律·零',
    slot: BRAND_SLOTS.SLOT_1,
    setKey: 'tuning_zero',
    baseEffects: [
      {
        effectType: 'attack_multiplier',
        value: 0,
        note: '1号位固定为攻击力乘区增加，具体数值后续补充。',
      },
    ],
    description: '调律·零 1号位',
  }),

  flower_1: new Brand({
    id: 'flower_1',
    name: '幻花',
    slot: BRAND_SLOTS.SLOT_1,
    setKey: 'flower',
    baseEffects: [
      {
        effectType: 'attack_multiplier',
        value: 0,
        note: '1号位固定为攻击力乘区增加，具体数值后续补充。',
      },
    ],
    description: '幻花 1号位',
  }),

  reborn_flame_1: new Brand({
    id: 'reborn_flame_1',
    name: '焰召新生',
    slot: BRAND_SLOTS.SLOT_1,
    setKey: 'reborn_flame',
    baseEffects: [
      {
        effectType: 'attack_multiplier',
        value: 0,
        note: '1号位固定为攻击力乘区增加，具体数值后续补充。',
      },
    ],
    description: '焰召新生 1号位',
  }),

  reborn_flame_3: new Brand({
    id: 'reborn_flame_3',
    name: '焰召新生',
    slot: BRAND_SLOTS.SLOT_3,
    setKey: 'reborn_flame',
    baseEffects: [
      {
        effectType: 'custom',
        handlerKey: 'slot3_placeholder',
        note: '3号位基础效果后续补充。',
      },
    ],
    description: '焰召新生 3号位',
  }),
}

export function getBrandDefinitionById(brandId) {
  return BRAND_DEFINITIONS[brandId] || null
}

export function getBrandDefinitionsBySetKey(setKey) {
  return Object.values(BRAND_DEFINITIONS).filter(
    (brandDefinition) => brandDefinition.setKey === setKey,
  )
}