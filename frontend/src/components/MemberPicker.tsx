import { useId, useState } from 'react'
import type { Member } from '../api/types'
import { useI18n } from '../i18n/I18nContext'
import { matchesName } from '../lib/search'
import { Avatar } from './ui'

/**
 * Choose several members: selected people as removable chips, then a searchable
 * checkbox list. Keyboard: Tab into the search, arrow through checkboxes with Tab/Space.
 */
export function MemberPicker({
  label,
  members,
  selected,
  onChange,
  error,
}: {
  label: string
  members: Member[]
  selected: string[]
  onChange: (ids: string[]) => void
  error?: string
}) {
  const { t, tn, locale } = useI18n()
  const [query, setQuery] = useState('')
  const id = useId()
  const byId = new Map(members.map((m) => [m.id, m]))
  const name = (m: Member) => `${m.firstName} ${m.lastName}`.trim()
  const toggle = (memberId: string) =>
    onChange(selected.includes(memberId) ? selected.filter((x) => x !== memberId) : [...selected, memberId])

  const q = query.trim()
  const options = members
    .filter((m) => !q || matchesName(`${m.firstName} ${m.lastName} ${m.email}`, q))
    .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, locale))

  return (
    <fieldset className={`picker ${error ? 'is-invalid' : ''}`} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="form-field__label">
        {label} <span className="form-field__optional">· {tn('picker.selected', selected.length)}</span>
      </legend>

      {selected.length > 0 && (
        <ul className="picker__chips">
          {selected.map((memberId) => {
            const m = byId.get(memberId)
            if (!m) return null
            return (
              <li key={memberId}>
                <button
                  type="button"
                  className="picker__chip"
                  onClick={() => toggle(memberId)}
                  aria-label={t('picker.remove', { name: name(m) })}
                >
                  {name(m)}
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <input
        className="input picker__search"
        type="search"
        placeholder={t('picker.search')}
        aria-label={`${label}: ${t('picker.search')}`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="picker__list" role="group" aria-label={label}>
        {options.length === 0 ? (
          <p className="muted picker__none">{t('picker.none')}</p>
        ) : (
          options.map((m) => (
            <label key={m.id} className="picker__option">
              <input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} />
              <Avatar firstName={m.firstName} lastName={m.lastName} size={28} />
              <span className="picker__name">{name(m)}</span>
              <span className="muted picker__email">{m.email}</span>
            </label>
          ))
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="form-field__error">
          {error}
        </p>
      )}
    </fieldset>
  )
}
