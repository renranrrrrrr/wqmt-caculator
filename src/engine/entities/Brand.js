import { Equipment } from './Equipment'

export const BRAND_SLOTS = {
  SLOT_1: 1,
  SLOT_2: 2,
  SLOT_3: 3,
}

export class Brand extends Equipment {
  constructor({
    id,
    name,
    slot,
    setKey = null,
    baseEffects = [],
    tags = [],
    description = '',
    runtimeHooks = {},
  }) {
    super({
      id,
      name,
      type: 'brand',
      slot,
      setKey,
      baseEffects,
      tags,
      description,
    })

    this.runtimeHooks = runtimeHooks
  }
}