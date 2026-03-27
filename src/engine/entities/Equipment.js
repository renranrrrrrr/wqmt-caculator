export class Equipment {
  constructor({
    id,
    name,
    type,
    slot,
    setKey = null,
    baseEffects = [],
    tags = [],
    description = '',
  }) {
    this.id = id
    this.name = name
    this.type = type
    this.slot = slot
    this.setKey = setKey
    this.baseEffects = baseEffects
    this.tags = tags
    this.description = description
  }
}