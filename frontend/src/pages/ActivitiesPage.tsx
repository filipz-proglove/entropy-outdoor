import { Link, useNavigate, useSearchParams } from 'react-router'
import { useActivities } from '../api/queries'
import type { Activity, ActivityType } from '../api/types'
import { Empty, PageHeader, QueryView, ResultCount, SortableTh, TypeTag, type SortDir } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { todayIso } from '../lib/format'
import { personName } from '../lib/people'
import { useUrlState } from '../lib/useUrlState'

type When = 'all' | 'upcoming' | 'past'
type SortKey = 'date' | 'people'

const types: ActivityType[] = ['via-ferrata', 'hiking', 'canyoning', 'emtb']

export function ActivitiesPage() {
  const activities = useActivities()
  const navigate = useNavigate()
  const { t, formatRange, formatNumber, formatList, countryName } = useI18n()

  // Filters and sorting live in the URL, so they survive opening a tour and coming back.
  const [params] = useSearchParams()
  const update = useUrlState()
  const type = (params.get('type') ?? 'all') as ActivityType | 'all'
  const when = (params.get('when') ?? 'all') as When
  const sort = (params.get('sort') ?? 'date') as SortKey
  const dir = (params.get('dir') ?? 'desc') as SortDir

  const onSort = (column: SortKey) =>
    update({ sort: column, dir: sort === column ? (dir === 'asc' ? 'desc' : 'asc') : 'desc' })

  const compare = (a: Activity, b: Activity) => {
    const byDate = a.startDate.localeCompare(b.startDate)
    const diff = sort === 'people' ? a.participants.length - b.participants.length : byDate
    return (dir === 'asc' ? diff : -diff) || -byDate
  }

  return (
    <>
      <PageHeader
        title={t('activities.title')}
        subtitle={t('activities.subtitle')}
        actions={
          <Link to="/activities/new" className="btn btn--primary btn--sm">
            {t('activity.add')}
          </Link>
        }
      />

      <div className="toolbar">
        <div className="chips" role="group" aria-label={t('activities.filterType')}>
          {(['all', ...types] as const).map((ty) => (
            <button
              key={ty}
              type="button"
              className={`chip ${type === ty ? 'is-active' : ''}`}
              aria-pressed={type === ty}
              onClick={() => update({ type: ty })}
            >
              {ty === 'all' ? t('activities.all') : t(`type.${ty}`)}
            </button>
          ))}
        </div>
        <label className="toolbar__field">
          <span>{t('list.filterWhen')}</span>
          <select className="input" value={when} onChange={(e) => update({ when: e.target.value })}>
            <option value="all">{t('activities.when.all')}</option>
            <option value="upcoming">{t('activities.when.upcoming')}</option>
            <option value="past">{t('activities.when.past')}</option>
          </select>
        </label>
      </div>

      <QueryView query={activities}>
        {(data) => {
          const today = todayIso()
          const rows = data
            .filter(
              (a) =>
                (type === 'all' || a.type === type) &&
                (when === 'all' || (when === 'upcoming' ? a.startDate > today : a.startDate <= today)),
            )
            .sort(compare)
          return (
            <>
              <ResultCount shown={rows.length} total={data.length} />
              <div className="card table-wrap">
                {rows.length === 0 ? (
                  <Empty>{t('activities.empty')}</Empty>
                ) : (
                  <table className="table table--stack">
                    <thead>
                      <tr>
                        <SortableTh column="date" sort={sort} dir={dir} onSort={onSort}>
                          {t('activities.col.date')}
                        </SortableTh>
                        <th>{t('activities.col.activity')}</th>
                        <th>{t('activities.col.type')}</th>
                        <th>{t('activities.col.leader')}</th>
                        <SortableTh column="people" sort={sort} dir={dir} onSort={onSort} numeric>
                          {t('activities.col.people')}
                        </SortableTh>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((a) => {
                        const guides = a.participants
                          .filter((p) => p.role === 'leader')
                          .map((p) => personName(p, t('member.erased')))
                        return (
                          <tr key={a.id} className="is-clickable" onClick={() => navigate(`/activities/${a.id}`)}>
                            <td className="nowrap">
                              <span className="cell-stack">
                                {formatRange(a.startDate, a.endDate)}
                                {a.startDate > today && (
                                  <span className="badge badge--upcoming">{t('status.upcoming')}</span>
                                )}
                              </span>
                            </td>
                            <td>
                              <Link to={`/activities/${a.id}`} onClick={(e) => e.stopPropagation()}>
                                {a.title}
                              </Link>
                              <span className="muted">
                                {a.location}, {countryName(a.countryCode)}
                              </span>
                            </td>
                            <td data-label={t('activities.col.type')}>
                              <TypeTag type={a.type} />
                            </td>
                            <td data-label={t('activities.col.leader')}>{formatList(guides) || '—'}</td>
                            <td data-label={t('activities.col.people')} className="num">
                              {formatNumber(a.participants.filter((p) => p.role === 'participant').length)}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )
        }}
      </QueryView>
    </>
  )
}
