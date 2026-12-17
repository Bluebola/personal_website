import type { CreatureId } from '../content/zones.ts'

export function Creature({ id }: { id: CreatureId }) {
  return <span data-creature={id} hidden />
}
