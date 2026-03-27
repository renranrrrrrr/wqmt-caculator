export const BRAND_SET_DEFINITIONS = {
  chaos_embrace: {
    setKey: 'chaos_embrace',
    name: '混沌之拥',
    requiredSlots: [1, 2, 3],
    isUnique: false,
    description: '对核心击破敌人伤害提升40%。',
    setEffects: [
      {
        effectType: 'damage_modifier_vs_core_broken',
        value: 0.4,
        note: '具体伤害计算后续接入。',
      },
    ],
    runtimeHooks: {},
  },

  tuning_zero: {
    setKey: 'tuning_zero',
    name: '调律·零',
    requiredSlots: [1],
    isUnique: false,
    description: '局长使用权能时触发，立刻为佩戴者增加3点能量，触发后有10s cd。',
    setEffects: [
      {
        effectType: 'power_trigger_energy_gain',
        instantEnergy: 3,
        cooldownSeconds: 10,
      },
    ],
    runtimeHooks: {
      onPlayerUsePower: 'tuning_zero_power_trigger',
    },
  },

  flower: {
    setKey: 'flower',
    name: '幻花',
    requiredSlots: [1],
    isUnique: false,
    description:
      '局长使用权能时触发，立刻为佩戴者增加1点能量，随后每经过1s增加1点能量，共增加8点能量，触发后有20s cd。',
    setEffects: [
      {
        effectType: 'power_trigger_delayed_energy_gain',
        instantEnergy: 1,
        tickEnergy: 1,
        tickIntervalSeconds: 1,
        tickCount: 7,
        totalEnergy: 8,
        cooldownSeconds: 20,
      },
    ],
    runtimeHooks: {
      onPlayerUsePower: 'flower_power_trigger',
    },
  },

  reborn_flame: {
    setKey: 'reborn_flame',
    name: '焰召新生',
    requiredSlots: [1, 3],
    isUnique: true,
    description:
      '唯一：佩戴者释放任意类型必杀时，所有友方召唤物攻击速度提升45%，持续10秒，该效果触发后有20秒cd。',
    setEffects: [
      {
        effectType: 'summon_attack_speed_buff',
        value: 0.45,
        durationSeconds: 10,
        cooldownSeconds: 20,
        unique: true,
      },
    ],
    runtimeHooks: {
      onAnyUltimateCast: 'reborn_flame_ultimate_trigger',
    },
  },
}

export function getBrandSetDefinition(setKey) {
  return BRAND_SET_DEFINITIONS[setKey] || null
}