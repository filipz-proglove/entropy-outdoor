import type { Participant } from '../api/types'

/** A participant's display name; people whose data was erased show as "Erased member". */
export const personName = (p: Pick<Participant, 'name' | 'erased'>, erasedLabel: string) =>
  p.erased || !p.name ? erasedLabel : p.name
