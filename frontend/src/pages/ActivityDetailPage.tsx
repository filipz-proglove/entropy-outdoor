import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useActivity, useDeleteActivity, useMe, useUpdatePayment } from '../api/queries'
import type { Activity, Participant } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { isStaff } from '../auth/roles'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Avatar, BackLink, Empty, Loading, PageHeader, QueryView, TypeTag } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { flashState } from '../lib/flash'
import { personName } from '../lib/people'
import { tourDays } from '../lib/format'
import { centsToInput, dueCents, owedCents, parseEur } from '../lib/money'

export function ActivityDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t, tn, formatRange, formatNumber, formatList, formatMoney, countryName, locale } = useI18n()
  const navigate = useNavigate()
  const query = useActivity(id!)
  const remove = useDeleteActivity()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const staff = isStaff(user!.role)
  // Members may open only the tours they were on (the API enforces the same rule).
  const me = useMe(user!)

  return (
    <>
      {staff ? (
        <BackLink to="/activities">{t('activity.back')}</BackLink>
      ) : (
        <BackLink to="/me">{t('nav.me')}</BackLink>
      )}
      <QueryView query={query}>
        {(activity) => {
          if (!staff && !me.data) return <Loading />
          const mine = activity?.participants.find((p) => p.memberId === me.data?.id)
          if (!activity || (!staff && !mine)) return <Empty>{t('activity.notFound')}</Empty>

          const nameOf = (p: Participant) => personName(p, t('member.erased'))
          const byName = (a: Participant, b: Participant) => nameOf(a).localeCompare(nameOf(b), locale)
          const guides = activity.participants.filter((p) => p.role === 'leader').sort(byName)
          const crew = activity.participants.filter((p) => p.role === 'participant').sort(byName)

          return (
            <>
              <PageHeader
                title={activity.title}
                subtitle={
                  <span className="tour-lead">
                    <TypeTag type={activity.type} />
                    <strong>
                      {tn('tour.guides', guides.length, { names: formatList(guides.map(nameOf)) })}
                    </strong>
                  </span>
                }
                actions={
                  staff && (
                    <>
                      <Link to={`/activities/${activity.id}/edit`} className="btn btn--primary btn--sm">
                        {t('action.edit')}
                      </Link>
                      {user!.role === 'admin' && (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmDelete(true)}>
                          {t('action.delete')}
                        </button>
                      )}
                    </>
                  )
                }
              />

              <div className="card facts-card">
                <dl className="facts">
                  <div>
                    <dt>{t('activity.when')}</dt>
                    <dd>
                      {formatRange(activity.startDate, activity.endDate)} ·{' '}
                      {tn('count.days', tourDays(activity.startDate, activity.endDate))}
                    </dd>
                  </div>
                  <div>
                    <dt>{t('activity.where')}</dt>
                    <dd>
                      {activity.location}, {countryName(activity.countryCode)}
                    </dd>
                  </div>
                  {activity.grade && (
                    <div>
                      <dt>{t('activity.grade')}</dt>
                      <dd>{activity.grade}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{t('activity.price')}</dt>
                    <dd>{activity.priceCents ? formatMoney(activity.priceCents) : t('money.free')}</dd>
                  </div>
                  <div>
                    <dt>{t('activity.crew')}</dt>
                    <dd>
                      {t('activity.group', {
                        participants: tn('count.participants', crew.length),
                        guides: tn('count.guides', guides.length),
                      })}
                    </dd>
                  </div>
                </dl>
                {activity.notes && (
                  <div className="facts-card__notes">
                    <h2>{t('activity.notes')}</h2>
                    <p>{activity.notes}</p>
                  </div>
                )}
              </div>

              {!staff && mine && mine.role === 'participant' && (dueCents(activity, mine) > 0) && (
                <YourPayment activity={activity} participant={mine} />
              )}

              <div className={staff ? 'stack' : 'two-col'}>
                <PeopleList title={t('activities.col.leader')} people={guides} linkable={staff} nameOf={nameOf} />
                {staff ? (
                  <PaymentsTable activity={activity} crew={crew} nameOf={nameOf} />
                ) : (
                  <PeopleList
                    title={`${t('activity.crew')} (${formatNumber(crew.length)})`}
                    people={crew}
                    linkable={false}
                    nameOf={nameOf}
                  />
                )}
              </div>

              <ConfirmDialog
                open={confirmDelete}
                danger
                title={t('confirm.delete.title', { title: activity.title })}
                body={t('confirm.delete.body')}
                confirmLabel={t('action.delete')}
                busy={remove.isPending}
                onCancel={() => setConfirmDelete(false)}
                onConfirm={async () => {
                  await remove.mutateAsync(activity.id)
                  navigate('/activities', { state: flashState('flash.tourDeleted') })
                }}
              />
            </>
          )
        }}
      </QueryView>
    </>
  )
}

function YourPayment({ activity, participant }: { activity: Activity; participant: Participant }) {
  const { t, formatMoney } = useI18n()
  const owed = owedCents(activity, participant)
  return (
    <section className={`your-payment ${owed > 0 ? 'your-payment--owed' : ''}`} aria-labelledby="your-payment-title">
      <h2 id="your-payment-title">{t('money.yourPayment')}</h2>
      <p>
        {owed > 0 ? (
          <strong>{t('money.youOwe', { amount: formatMoney(owed) })}</strong>
        ) : (
          <strong>{t('money.settled')}</strong>
        )}
        <span className="muted">
          {t('money.paid')}: {formatMoney(participant.paidCents)} / {formatMoney(dueCents(activity, participant))}
        </span>
      </p>
    </section>
  )
}

function PeopleList({
  title,
  people,
  linkable,
  nameOf,
}: {
  title: string
  people: Participant[]
  linkable: boolean
  nameOf: (p: Participant) => string
}) {
  return (
    <section className="card">
      <header className="card__header">
        <h2>{title}</h2>
      </header>
      <ul className="list">
        {people.map((p) => {
          const [first = '', ...rest] = nameOf(p).split(' ')
          const content = (
            <>
              <Avatar firstName={first} lastName={rest.join(' ')} size={32} />
              <strong className="list__main">{nameOf(p)}</strong>
            </>
          )
          return (
            <li key={p.memberId}>
              {linkable && !p.erased ? (
                <Link to={`/members/${p.memberId}`} className="list__row list__row--person">
                  {content}
                </Link>
              ) : (
                <div className="list__row list__row--person list__row--static">{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Staff view of who has paid what for this tour, with inline editing per person. */
function PaymentsTable({
  activity,
  crew,
  nameOf,
}: {
  activity: Activity
  crew: Participant[]
  nameOf: (p: Participant) => string
}) {
  const { t, formatMoney, formatNumber } = useI18n()
  const [editing, setEditing] = useState<string | null>(null)
  const totalOwed = crew.reduce((sum, p) => sum + owedCents(activity, p), 0)

  return (
    <section className="card section-card" aria-labelledby="payments-title">
      <header className="card__header">
        <h2 id="payments-title">
          {t('activity.crew')} ({formatNumber(crew.length)}) · {t('activity.payments')}
        </h2>
        {totalOwed > 0 && <span className="money money--owed">{t('money.owesAmount', { amount: formatMoney(totalOwed) })}</span>}
      </header>
      <div className="table-wrap">
        <table className="table table--stack">
          <thead>
            <tr>
              <th>{t('members.col.name')}</th>
              <th className="num">{t('money.price')}</th>
              <th className="num">{t('money.paid')}</th>
              <th className="num">{t('money.owes')}</th>
              <th>
                <span className="sr-only">{t('action.edit')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {crew.map((p) =>
              editing === p.memberId ? (
                <PaymentEditRow key={p.memberId} activity={activity} participant={p} name={nameOf(p)} onDone={() => setEditing(null)} />
              ) : (
                <PaymentRow key={p.memberId} activity={activity} participant={p} name={nameOf(p)} onEdit={() => setEditing(p.memberId)} />
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function PaymentRow({
  activity,
  participant: p,
  name,
  onEdit,
}: {
  activity: Activity
  participant: Participant
  name: string
  onEdit: () => void
}) {
  const { t, formatMoney } = useI18n()
  const pay = useUpdatePayment()
  const due = dueCents(activity, p)
  const owed = owedCents(activity, p)
  return (
    <tr>
      <td>
        {p.erased ? name : <Link to={`/members/${p.memberId}`}>{name}</Link>}
        {p.priceCents !== undefined && <span className="muted">{t('money.hasPersonalPrice')}</span>}
      </td>
      <td data-label={t('money.price')} className="num">
        {due ? formatMoney(due) : t('money.free')}
      </td>
      <td data-label={t('money.paid')} className="num">
        {formatMoney(p.paidCents)}
      </td>
      <td data-label={t('money.owes')} className="num">
        {owed > 0 ? <span className="money money--owed">{formatMoney(owed)}</span> : <span className="money money--settled">—</span>}
      </td>
      <td className="row-actions">
        {owed > 0 && (
          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={pay.isPending}
            onClick={() => pay.mutate({ activityId: activity.id, memberId: p.memberId, change: { paidCents: due } })}
          >
            {t('money.markPaid')}
          </button>
        )}
        <button type="button" className="btn btn--ghost btn--sm" onClick={onEdit} aria-label={`${t('money.editPayment')}: ${name}`}>
          {t('money.editPayment')}
        </button>
      </td>
    </tr>
  )
}

function PaymentEditRow({
  activity,
  participant: p,
  name,
  onDone,
}: {
  activity: Activity
  participant: Participant
  name: string
  onDone: () => void
}) {
  const { t, locale } = useI18n()
  const pay = useUpdatePayment()
  const [paid, setPaid] = useState(centsToInput(p.paidCents, locale))
  const [price, setPrice] = useState(centsToInput(p.priceCents, locale))
  const [error, setError] = useState(false)

  const save = async () => {
    const paidCents = paid.trim() ? parseEur(paid) : 0
    const priceCents = price.trim() ? parseEur(price) : null
    if (paidCents === null || (price.trim() && priceCents === null)) {
      setError(true)
      return
    }
    await pay.mutateAsync({ activityId: activity.id, memberId: p.memberId, change: { paidCents, priceCents } })
    onDone()
  }

  return (
    <tr className="payment-edit">
      <td colSpan={5}>
        <form
          className="payment-edit__form"
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onDone()
          }}
        >
          <strong className="payment-edit__name">{name}</strong>
          <label className="payment-edit__field">
            <span>{t('money.amountPaid')}</span>
            <input className="input input--money" inputMode="decimal" value={paid} autoFocus
              aria-invalid={error || undefined} onChange={(e) => { setPaid(e.target.value); setError(false) }} />
          </label>
          <label className="payment-edit__field">
            <span>{t('money.personalPrice')}</span>
            <input className="input input--money" inputMode="decimal" value={price}
              placeholder={activity.priceCents !== undefined ? centsToInput(activity.priceCents, locale) : t('money.free')}
              aria-invalid={error || undefined} onChange={(e) => { setPrice(e.target.value); setError(false) }} />
          </label>
          <div className="payment-edit__actions">
            <button type="submit" className="btn btn--primary btn--sm" disabled={pay.isPending}>
              {pay.isPending ? t('action.saving') : t('action.save')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onDone}>
              {t('action.cancel')}
            </button>
          </div>
          <p className={error ? 'form-field__error' : 'form-field__hint'} role={error ? 'alert' : undefined}>
            {error ? t('error.amount') : t('money.personalPriceHint')}
          </p>
        </form>
      </td>
    </tr>
  )
}
