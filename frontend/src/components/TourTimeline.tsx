import { Link } from 'react-router'
import type { MemberActivity } from '../api/types'
import { useI18n } from '../i18n/I18nContext'
import { seasonOf, tourDays } from '../lib/format'
import { personName } from '../lib/people'
import { Crew, TypeTag } from './ui'

/** One tour as a logbook entry: when, where, who guided, who came along. */
export function TourEntry({ entry: a, memberId }: { entry: MemberActivity; memberId: string }) {
  const { t, tn, formatRange, formatList, countryName } = useI18n()
  const name = (p: (typeof a.participants)[number]) => personName(p, t('member.erased'))
  const guides = a.participants.filter((p) => p.role === 'leader' && p.memberId !== memberId).map(name)
  const others = a.participants.filter((p) => p.memberId !== memberId).map(name)

  return (
    <article className="entry">
      <div className="entry__date">{formatRange(a.startDate, a.endDate)}</div>
      <div className="entry__body">
        <h3 className="entry__title">
          <Link to={`/activities/${a.activityId}`}>{a.title}</Link>
        </h3>
        <p className="entry__meta">
          <TypeTag type={a.type} />
          <span>
            {a.location}, {countryName(a.countryCode)}
          </span>
          {a.grade && <span className="entry__grade">{a.grade}</span>}
        </p>
        <p className="entry__crew">
          <Crew names={others} />
          <span>
            {a.role === 'leader'
              ? t('member.youLed')
              : guides.length > 0 && tn('tour.guides', guides.length, { names: formatList(guides) })}
            {others.length > 0 && <> · {tn('tour.withOthers', others.length)}</>}
          </span>
        </p>
      </div>
    </article>
  )
}

/** Past tours grouped by season, newest first, each season with a one-line summary. */
export function TourTimeline({ entries, memberId }: { entries: MemberActivity[]; memberId: string }) {
  const { t, tn } = useI18n()
  const seasons: { key: string; label: string; items: MemberActivity[] }[] = []
  for (const e of entries) {
    const { season, year } = seasonOf(e.startDate)
    const key = `${season}-${year}`
    const last = seasons[seasons.length - 1]
    if (last?.key === key) last.items.push(e)
    else seasons.push({ key, label: t(`season.${season}`, { year }), items: [e] })
  }

  return (
    <div className="timeline">
      {seasons.map((s) => {
        const days = s.items.reduce((sum, e) => sum + tourDays(e.startDate, e.endDate), 0)
        return (
          <section key={s.key} className="timeline__season" aria-labelledby={`season-${s.key}`}>
            <header className="timeline__head">
              <h2 id={`season-${s.key}`}>{s.label}</h2>
              <span className="muted">
                {tn('count.tours', s.items.length)} · {tn('count.days', days)}
              </span>
            </header>
            {s.items.map((e) => (
              <TourEntry key={e.activityId} entry={e} memberId={memberId} />
            ))}
          </section>
        )
      })}
    </div>
  )
}
