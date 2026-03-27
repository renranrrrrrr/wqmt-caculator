export const ENEMY_CORE_STATES = {
  NO_CORE: 'NO_CORE',
  HIDDEN_CORE: 'HIDDEN_CORE',
  EXPOSED_CORE: 'EXPOSED_CORE',
  BROKEN: 'BROKEN',
}

export class Enemy {
  constructor({
    id,
    name,
    attack = 0,
    maxHp = 0,
    physicalRes = 0,
    magicRes = 0,
    initialCoreState = ENEMY_CORE_STATES.NO_CORE,
  }) {
    this.id = id
    this.name = name
    this.attack = attack
    this.maxHp = maxHp
    this.physicalRes = physicalRes
    this.magicRes = magicRes
    this.initialCoreState = initialCoreState
  }

  toRuntime() {
    return {
      id: this.id,
      name: this.name,
      attack: this.attack,
      maxHp: this.maxHp,
      currentHp: this.maxHp,
      physicalRes: this.physicalRes,
      magicRes: this.magicRes,
      currentCoreState: this.initialCoreState,
      isAlive: this.maxHp > 0,
      statusEffects: [],
      log: [],
    }
  }
}