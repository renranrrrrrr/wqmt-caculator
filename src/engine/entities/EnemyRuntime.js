import { ENEMY_CORE_STATES } from './Enemy'

export class EnemyRuntime {
  constructor(enemyDefinition) {
    this.id = enemyDefinition.id
    this.name = enemyDefinition.name
    this.attack = enemyDefinition.attack
    this.maxHp = enemyDefinition.maxHp
    this.currentHp = enemyDefinition.maxHp
    this.physicalRes = enemyDefinition.physicalRes
    this.magicRes = enemyDefinition.magicRes
    this.currentCoreState = enemyDefinition.initialCoreState
    this.isAlive = enemyDefinition.maxHp > 0
    this.statusEffects = []
    this.log = []
  }

  setCoreState(nextState) {
    this.currentCoreState = nextState
    this.log.push({
      type: 'set_core_state',
      nextState,
    })
  }

  isCoreBroken() {
    return this.currentCoreState === ENEMY_CORE_STATES.BROKEN
  }

  takeDamage(damagePacket) {
    this.log.push({
      type: 'take_damage_placeholder',
      damagePacket,
    })
  }

  heal(amount) {
    this.currentHp = Math.min(this.maxHp, this.currentHp + Number(amount || 0))
    this.isAlive = this.currentHp > 0

    this.log.push({
      type: 'heal',
      amount,
      currentHp: this.currentHp,
    })
  }

  applyStatus(statusEffect) {
    this.statusEffects.push(statusEffect)

    this.log.push({
      type: 'apply_status',
      statusEffect,
    })
  }

  removeStatus(statusId) {
    this.statusEffects = this.statusEffects.filter(
      (statusEffect) => statusEffect.id !== statusId,
    )

    this.log.push({
      type: 'remove_status',
      statusId,
    })
  }
}