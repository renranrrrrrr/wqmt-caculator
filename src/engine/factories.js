import { createEmptyEquipmentSlots } from './equipment/equipmentResolver'

function createId() {
  return crypto.randomUUID()
}

export function createDefaultPlayer() {
  return {
    id: 'player',
    name: '局长',
    powerPoints: 3,
    powerMax: 5,
    currentPowerType: 'empower',
    currentPowerCost: 1,
  }
}

export function createDefaultCharacter(index = 1) {
  return {
    id: crypto.randomUUID(),
    name: `角色${index}`,
    ultCost: 18,
    ultStacks: 2,
    attack: 1000,
    physicalRes: 0,
    magicRes: 0,
    hp: 10000,
    atkSpeed: 1,
    energyEfficiency: 1,
    damageType: '未定义',
    basicAttack: '逻辑占位',
    ultimate: '逻辑占位',
    passive1: '逻辑占位',
    passive2: '逻辑占位',
    initialEnergy: 0,
    equipmentSlots: createEmptyEquipmentSlots(),
  }
}