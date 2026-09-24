import type { MessageKey } from '../i18n/messages'

/** A one-off confirmation passed through navigation state, e.g. "Tour saved." */
export interface Flash {
  key: MessageKey
  vars?: Record<string, string>
}

export const flashState = (key: MessageKey, vars?: Record<string, string>) => ({ flash: { key, vars } satisfies Flash })
