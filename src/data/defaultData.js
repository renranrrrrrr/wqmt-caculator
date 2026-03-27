import { createDefaultCharacter } from '../engine/factories'

export const defaultCharacters = [
  createDefaultCharacter(1),
  createDefaultCharacter(2),
]

export const defaultCommandText = [
  '2m11s3f, 角色1, ult',
  '2m05s0f, 角色1, empower',
  '1m40s7f, 角色2, gain, 8',
].join('\n')

export const defaultBattleSeconds = 180