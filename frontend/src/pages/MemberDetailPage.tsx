import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useArchiveMember, useEraseMember, useMe, useMember, useMemberActivities, useMemberBalance } from '../api/queries'
import type { Balance, Member, MemberActivity } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { GuideLogbook } from '../components/GuideLogbook'
import { TourEntry, TourTimeline } from '../components/TourTimeline'
import {
  Avatar,
  BackLink,
  Empty,
  PageHeader,
  QueryView,
  RoleBadge,
  StatTile,
  StatusBadge,
  TypeTag,
} from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { flashState } from '../lib/flash'
import { todayIso, tourDays } from '../lib/format'

/** /members/:id (staff) */
export function MemberDetailPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const member = useMember(id!)
  return (
    <>
      <BackLink to="/members">{t('member.back')}</BackLink>
      <QueryView query={member}>
        {(m) => (m && !m.erased ? <MemberProfile member={m} /> : <Empty>{t('member.notFound')}</Empty>)}
      </QueryView>
    </>
  )
}

/** /me (any signed-in member): their own logbook */
export function MyProfilePage() {
  const { user } = useAuth()
  const me = useMe(user!)
  return <QueryView query={me}>{(m) => <MemberProfile member={m} self />}</QueryView>
}

function MemberProfile({ member: m, self = false }: { member: Member; self?: boolean }) {
  const { user } = useAuth()
  const { t, formatDate, formatNumber, formatMoney } = useI18n()
  const navigate = useNavigate()
  const history = useMemberActivities(m.id)
  const balance = useMemberBalance(m.id)
  const archive = useArchiveMember()
  const erase = useEraseMember()
  const [confirm, setConfirm] = useState<'archive' | 'erase' | null>(null)
  const fullName = `${m.firstName} ${m.lastName}`.trim()
  const isGuide = m.role !== 'member'
  const isAdmin = !self && user!.role === 'admin'
  const owedItems = balance.data ?? []

  const adminActions = isAdmin && (
    <>
      <Link to={`/members/${m.id}/edit`} className="btn btn--primary btn--sm">
        {t('action.edit')}
      </Link>
      {m.archived ? (
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          disabled={archive.isPending}
          onClick={async () => {
            await archive.mutateAsync({ id: m.id, archived: false })
            navigate(`/members/${m.id}`, { replace: true, state: flashState('flash.restored', { name: fullName }) })
          }}
        >
          {t('member.restore')}
        </button>
      ) : (
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirm('archive')}>
          {t('member.archive')}
        </button>
      )}
      <button type="button" className="btn btn--ghost btn--sm btn--danger-text" onClick={() => setConfirm('erase')}>
        {t('member.erase')}
      </button>
    </>
  )

  return (
    <>
      <PageHeader title={fullName} subtitle={self ? t('member.yourLogbook') : undefined} actions={adminActions} />

      {m.archived && <p className="notice-strip">{t('member.archivedNote')}</p>}

      {self && m.balanceCents > 0 && <OwedNotice items={owedItems} total={m.balanceCents} />}

      <div className="profile card">
        <Avatar firstName={m.firstName} lastName={m.lastName} size={64} />
        <div className="profile__badges">
          <RoleBadge role={m.role} />
          {/* Status is an organizer's lens; members don't get labelled about themselves. */}
          {!self && <StatusBadge member={m} />}
        </div>
        <dl className="profile__facts">
          <div>
            <dt>{t('member.email')}</dt>
            <dd>
              <a href={`mailto:${m.email}`}>{m.email}</a>
            </dd>
          </div>
          <div>
            <dt>{t('member.phone')}</dt>
            <dd>{m.phone ? <a href={`tel:${m.phone.replace(/\s/g, '')}`}>{m.phone}</a> : '—'}</dd>
          </div>
          <div>
            <dt>{t('member.since')}</dt>
            <dd>{formatDate(m.joinedAt)}</dd>
          </div>
          {!self && (
            <div>
              <dt>{t('members.col.last')}</dt>
              <dd>{formatDate(m.lastActivityDate)}</dd>
            </div>
          )}
        </dl>
      </div>

      <QueryView query={history}>
        {(rows) => {
          const today = todayIso()
          const past = rows.filter((a) => a.startDate <= today)
          // Soonest first.
          const upcoming = rows.filter((a) => a.startDate > today).reverse()
          const led = past.filter((a) => a.role === 'leader')
          const days = past.reduce((sum, a) => sum + tourDays(a.startDate, a.endDate), 0)
          const countries = new Set(past.map((a) => a.countryCode)).size

          const stats = past.length > 0 && (
            <div className="stats-grid">
              <StatTile label={t('member.tours')} value={formatNumber(past.length)} />
              <StatTile label={t('member.daysOut')} value={formatNumber(days)} />
              <StatTile label={t('member.countries')} value={formatNumber(countries)} />
              {isGuide && <StatTile label={t('member.toursLed')} value={formatNumber(led.length)} to="#logbook" />}
              {!self && (
                <StatTile
                  label={t('money.owes')}
                  value={m.balanceCents > 0 ? formatMoney(m.balanceCents) : '—'}
                  to={m.balanceCents > 0 ? '#balance' : undefined}
                />
              )}
            </div>
          )

          if (self) {
            const [next, ...later] = upcoming
            return (
              <>
                {next && (
                  <section className="next-up" aria-labelledby="next-up-title">
                    <h2 id="next-up-title" className="next-up__label">
                      {t('member.nextUp')}
                    </h2>
                    <TourEntry entry={next} memberId={m.id} />
                    {later.length > 0 && (
                      <div className="next-up__later">
                        <h3>{t('member.comingUp')}</h3>
                        {later.map((e) => (
                          <TourEntry key={e.activityId} entry={e} memberId={m.id} />
                        ))}
                      </div>
                    )}
                  </section>
                )}
                {stats}
                {past.length === 0 ? (
                  <section className="logbook-empty">
                    <h2>{t('member.emptyTitle')}</h2>
                    <p>{t('member.emptyBody')}</p>
                  </section>
                ) : (
                  <TourTimeline entries={past} memberId={m.id} />
                )}
                {isGuide && <GuideLogbook member={m} led={led} />}
              </>
            )
          }

          return (
            <>
              {stats}
              {owedItems.length > 0 && <OwedSection items={owedItems} />}
              {upcoming.length > 0 && (
                <section className="card section-card">
                  <header className="card__header">
                    <h2>{t('member.comingUp')}</h2>
                  </header>
                  <HistoryTable rows={upcoming} />
                </section>
              )}
              <section className="card section-card">
                <header className="card__header">
                  <h2>{t('member.tours')}</h2>
                </header>
                {past.length === 0 ? <Empty>{t('member.noTours')}</Empty> : <HistoryTable rows={past} />}
              </section>
              {(isGuide || led.length > 0) && <GuideLogbook member={m} led={led} />}
            </>
          )
        }}
      </QueryView>

      {isAdmin && (
        <>
          <ConfirmDialog
            open={confirm === 'archive'}
            title={t('confirm.archive.title', { name: fullName })}
            body={t('confirm.archive.body')}
            confirmLabel={t('member.archive')}
            busy={archive.isPending}
            onCancel={() => setConfirm(null)}
            onConfirm={async () => {
              await archive.mutateAsync({ id: m.id, archived: true })
              navigate('/members', { state: flashState('flash.archived', { name: fullName }) })
            }}
          />
          <ConfirmDialog
            open={confirm === 'erase'}
            danger
            title={t('confirm.erase.title', { name: fullName })}
            body={t('confirm.erase.body')}
            confirmLabel={t('confirm.erase.action')}
            busy={erase.isPending}
            onCancel={() => setConfirm(null)}
            onConfirm={async () => {
              await erase.mutateAsync(m.id)
              navigate('/members', { state: flashState('flash.erased') })
            }}
          />
        </>
      )}
    </>
  )
}

/** A member's own view: what they still owe, stated plainly at the top. */
function OwedNotice({ items, total }: { items: Balance['items']; total: number }) {
  const { t, tn, formatMoney } = useI18n()
  return (
    <section className="owed-notice" aria-labelledby="owed-title">
      <h2 id="owed-title">{t('money.youOwe', { amount: formatMoney(total) })}</h2>
      <p>{tn('money.youOweFor', items.length)}</p>
      <ul className="owed-list">
        {items.map((i) => (
          <li key={i.activityId}>
            <Link to={`/activities/${i.activityId}`}>{i.title}</Link>
            <span className="money money--owed">{formatMoney(i.owedCents)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Staff view of a member's unpaid tours. */
function OwedSection({ items }: { items: Balance['items'] }) {
  const { t, formatMoney, formatDate } = useI18n()
  return (
    <section id="balance" className="card section-card" aria-labelledby="balance-title">
      <header className="card__header">
        <h2 id="balance-title">{t('money.outstanding')}</h2>
      </header>
      <div className="table-wrap">
        <table className="table table--stack">
          <thead>
            <tr>
              <th>{t('member.col.activity')}</th>
              <th className="num">{t('money.price')}</th>
              <th className="num">{t('money.paid')}</th>
              <th className="num">{t('money.owes')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.activityId}>
                <td>
                  <Link to={`/activities/${i.activityId}`}>{i.title}</Link>
                  <span className="muted">{formatDate(i.startDate)}</span>
                </td>
                <td data-label={t('money.price')} className="num">{formatMoney(i.dueCents)}</td>
                <td data-label={t('money.paid')} className="num">{formatMoney(i.paidCents)}</td>
                <td data-label={t('money.owes')} className="num">
                  <span className="money money--owed">{formatMoney(i.owedCents)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function HistoryTable({ rows }: { rows: MemberActivity[] }) {
  const { t, formatRange, countryName } = useI18n()
  const navigate = useNavigate()
  return (
    <div className="table-wrap">
      <table className="table table--stack">
        <thead>
          <tr>
            <th>{t('member.col.date')}</th>
            <th>{t('member.col.activity')}</th>
            <th>{t('member.col.type')}</th>
            <th>{t('member.col.role')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.activityId} className="is-clickable" onClick={() => navigate(`/activities/${a.activityId}`)}>
              <td className="nowrap">{formatRange(a.startDate, a.endDate)}</td>
              <td>
                <Link to={`/activities/${a.activityId}`} onClick={(e) => e.stopPropagation()}>
                  {a.title}
                </Link>
                <span className="muted">
                  {a.location}, {countryName(a.countryCode)}
                </span>
              </td>
              <td data-label={t('member.col.type')}>
                <TypeTag type={a.type} />
              </td>
              <td data-label={t('member.col.role')}>
                <RoleBadge role={a.role} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
