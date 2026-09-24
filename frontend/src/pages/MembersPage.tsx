import { Link, useNavigate, useSearchParams } from 'react-router'
import { useMembers } from '../api/queries'
import type { Member, Role } from '../api/types'
import {
  Avatar,
  Empty,
  PageHeader,
  QueryView,
  ResultCount,
  RoleBadge,
  SortableTh,
  StatusBadge,
  type SortDir,
} from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { useAuth } from '../auth/AuthContext'
import { memberStatus, type MemberStatus } from '../lib/format'
import { matchesName } from '../lib/search'
import { useUrlState } from '../lib/useUrlState'

const roles: Role[] = ['admin', 'guide', 'member']
const statuses: MemberStatus[] = ['active', 'new', 'inactive']
type StatusFilter = MemberStatus | 'archived' | 'all'
type SortKey = 'name' | 'activities' | 'last' | 'owes'

export function MembersPage() {
  const { user } = useAuth()
  const isAdmin = user!.role === 'admin'
  const navigate = useNavigate()
  const { t, tn, locale, formatDate, formatNumber, formatMoney } = useI18n()

  // Filters and sorting live in the URL, so they survive opening a member and coming back.
  const [params] = useSearchParams()
  const update = useUrlState()
  const query = params.get('q') ?? ''
  const role = (params.get('role') ?? 'all') as Role | 'all'
  const status = (params.get('status') ?? 'all') as StatusFilter
  const members = useMembers({ archived: status === 'archived' })
  const sort = (params.get('sort') ?? 'name') as SortKey
  const dir = (params.get('dir') ?? 'asc') as SortDir

  const onSort = (column: SortKey) =>
    update({ sort: column, dir: sort === column ? (dir === 'asc' ? 'desc' : 'asc') : column === 'name' ? 'asc' : 'desc' })

  const compare = (a: Member, b: Member) => {
    const byName = `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, locale)
    const diff =
      sort === 'activities'
        ? a.activityCount - b.activityCount
        : sort === 'last'
          ? (a.lastActivityDate ?? '').localeCompare(b.lastActivityDate ?? '')
          : sort === 'owes'
            ? a.balanceCents - b.balanceCents
            : byName
    return (dir === 'asc' ? diff : -diff) || byName
  }

  return (
    <>
      <PageHeader
        title={t('members.title')}
        subtitle={members.data && status !== 'archived' && tn('members.subtitle', members.data.length)}
        actions={
          isAdmin && (
            <Link to="/members/new" className="btn btn--primary btn--sm">
              {t('member.add')}
            </Link>
          )
        }
      />

      <div className="toolbar">
        <input
          className="input toolbar__search"
          type="search"
          placeholder={t('members.search')}
          aria-label={t('members.searchLabel')}
          value={query}
          onChange={(e) => update({ q: e.target.value })}
        />
        <div className="chips" role="group" aria-label={t('members.filterStatus')}>
          {(['all', ...statuses, ...(isAdmin ? (['archived'] as const) : [])] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`chip ${status === s ? 'is-active' : ''}`}
              aria-pressed={status === s}
              onClick={() => update({ status: s })}
            >
              {s === 'all' ? t('members.anyStatus') : t(`status.${s}`)}
            </button>
          ))}
        </div>
        <label className="toolbar__field">
          <span>{t('list.filterRole')}</span>
          <select className="input" value={role} onChange={(e) => update({ role: e.target.value })}>
            <option value="all">{t('members.allRoles')}</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {t(`role.${r}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <QueryView query={members}>
        {(data) => {
          const q = query.trim()
          const rows = data
            .filter(
              (m) =>
                !m.erased &&
                (!q || matchesName(`${m.firstName} ${m.lastName} ${m.email}`, q)) &&
                (role === 'all' || m.role === role) &&
                (status === 'all' || status === 'archived' || memberStatus(m) === status),
            )
            .sort(compare)
          return (
            <>
              <ResultCount shown={rows.length} total={data.length} />
              <div className="card table-wrap">
                {rows.length === 0 ? (
                  <Empty>{t('members.empty')}</Empty>
                ) : (
                  <table className="table table--stack">
                    <thead>
                      <tr>
                        <SortableTh column="name" sort={sort} dir={dir} onSort={onSort}>
                          {t('members.col.name')}
                        </SortableTh>
                        <th>{t('members.col.role')}</th>
                        <SortableTh column="activities" sort={sort} dir={dir} onSort={onSort} numeric>
                          {t('members.col.activities')}
                        </SortableTh>
                        <SortableTh column="last" sort={sort} dir={dir} onSort={onSort}>
                          {t('members.col.last')}
                        </SortableTh>
                        <th>{t('members.col.status')}</th>
                        <SortableTh column="owes" sort={sort} dir={dir} onSort={onSort} numeric>
                          {t('money.owes')}
                        </SortableTh>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((m) => (
                        <tr key={m.id} className="is-clickable" onClick={() => navigate(`/members/${m.id}`)}>
                          <td>
                            <div className="person">
                              <Avatar firstName={m.firstName} lastName={m.lastName} size={32} />
                              <div className="person__text">
                                <Link to={`/members/${m.id}`} onClick={(e) => e.stopPropagation()}>
                                  {m.firstName} {m.lastName}
                                </Link>
                                <span className="muted">{m.email}</span>
                              </div>
                            </div>
                          </td>
                          <td data-label={t('members.col.role')}>
                            <RoleBadge role={m.role} />
                          </td>
                          <td data-label={t('members.col.activities')} className="num">
                            {formatNumber(m.activityCount)}
                          </td>
                          <td data-label={t('members.col.last')} className="nowrap">
                            {formatDate(m.lastActivityDate)}
                          </td>
                          <td data-label={t('members.col.status')}>
                            {m.archived ? (
                              <span className="badge badge--member">{t('status.archived')}</span>
                            ) : (
                              <StatusBadge member={m} />
                            )}
                          </td>
                          <td data-label={t('money.owes')} className="num">
                            {m.balanceCents > 0 ? (
                              <span className="money money--owed">{formatMoney(m.balanceCents)}</span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      ))}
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
