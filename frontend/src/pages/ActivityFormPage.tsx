import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useActivity, useCreateActivity, useMembers, useUpdateActivity } from '../api/queries'
import { ApiError, type Activity, type ActivityInput, type ActivityType, type Member, type ParticipantInput } from '../api/types'
import { Field, FormAlert } from '../components/forms'
import { MemberPicker } from '../components/MemberPicker'
import { BackLink, Empty, PageHeader, QueryView } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/messages'
import { flashState } from '../lib/flash'
import { todayIso } from '../lib/format'
import { centsToInput, parseEur } from '../lib/money'

const types: ActivityType[] = ['via-ferrata', 'hiking', 'canyoning', 'emtb']
// Where the club goes: the Balkans first, then the rest of Europe and beyond (see PRODUCT.md).
const countryCodes = ['RS', 'BA', 'ME', 'MK', 'HR', 'SI', 'AL', 'BG', 'GR', 'RO', 'IT', 'AT', 'CH', 'FR', 'DE', 'ES', 'NO', 'MA']

/** /activities/new and /activities/:id/edit (admin, guide) */
export function ActivityFormPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const activity = useActivity(id ?? '')
  const members = useMembers()

  return (
    <QueryView query={members}>
      {(memberList) =>
        !id ? (
          <ActivityForm members={memberList} />
        ) : (
          <QueryView query={activity}>
            {(a) => (a ? <ActivityForm activity={a} members={memberList} /> : <Empty>{t('activity.notFound')}</Empty>)}
          </QueryView>
        )
      }
    </QueryView>
  )
}

interface Values {
  title: string
  type: ActivityType
  location: string
  countryCode: string
  startDate: string
  endDate: string
  grade: string
  notes: string
  price: string
  guideIds: string[]
  participantIds: string[]
}

type Errors = Partial<Record<keyof Values, MessageKey>>

function ActivityForm({ activity, members }: { activity?: Activity; members: Member[] }) {
  const { t, locale, countryName } = useI18n()
  const navigate = useNavigate()
  const create = useCreateActivity()
  const update = useUpdateActivity()
  const saving = create.isPending || update.isPending

  const [values, setValues] = useState<Values>(() => ({
    title: activity?.title ?? '',
    type: activity?.type ?? 'hiking',
    location: activity?.location ?? '',
    countryCode: activity?.countryCode ?? 'RS',
    startDate: activity?.startDate ?? todayIso(),
    endDate: activity?.endDate ?? todayIso(),
    grade: activity?.grade ?? '',
    notes: activity?.notes ?? '',
    price: centsToInput(activity?.priceCents, locale),
    guideIds: activity?.participants.filter((p) => p.role === 'leader').map((p) => p.memberId) ?? [],
    participantIds: activity?.participants.filter((p) => p.role === 'participant').map((p) => p.memberId) ?? [],
  }))
  const [errors, setErrors] = useState<Errors>({})
  const [failed, setFailed] = useState(false)
  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const countries = useMemo(
    () => countryCodes.map((code) => ({ code, name: countryName(code) })),
    [countryName],
  )
  // Anyone can be a participant; guides come from the guide and admin roles.
  const guideCandidates = members.filter((m) => m.role !== 'member' || values.guideIds.includes(m.id))
  const participantCandidates = members.filter((m) => !values.guideIds.includes(m.id))

  const validate = (): Errors => {
    const e: Errors = {}
    if (!values.title.trim()) e.title = 'error.required'
    if (!values.location.trim()) e.location = 'error.required'
    if (!values.startDate) e.startDate = 'error.required'
    if (!values.endDate) e.endDate = 'error.required'
    else if (values.endDate < values.startDate) e.endDate = 'error.endBeforeStart'
    if (values.price.trim() && parseEur(values.price) === null) e.price = 'error.amount'
    if (values.guideIds.length === 0) e.guideIds = 'error.guides'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setFailed(false)
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return

    // Keep what people already paid (and any personal price) when editing.
    const existing = new Map(activity?.participants.map((p) => [p.memberId, p]))
    const participants: ParticipantInput[] = [
      ...values.guideIds.map((memberId) => ({ memberId, role: 'leader' as const, paidCents: 0 })),
      ...values.participantIds.map((memberId) => {
        const p = existing.get(memberId)
        return { memberId, role: 'participant' as const, paidCents: p?.paidCents ?? 0, priceCents: p?.priceCents }
      }),
    ]
    const input: ActivityInput = {
      title: values.title,
      type: values.type,
      location: values.location,
      countryCode: values.countryCode,
      startDate: values.startDate,
      endDate: values.endDate,
      grade: values.grade,
      notes: values.notes,
      priceCents: values.price.trim() ? parseEur(values.price)! : undefined,
      participants,
    }
    try {
      const saved = activity
        ? await update.mutateAsync({ id: activity.id, input })
        : await create.mutateAsync(input)
      navigate(`/activities/${saved.id}`, { state: flashState('flash.tourSaved') })
    } catch (err) {
      if (err instanceof ApiError && err.field === 'guides') setErrors({ guideIds: 'error.guides' })
      else if (err instanceof ApiError && err.field) setErrors({ [err.field]: 'error.required' })
      else setFailed(true)
    }
  }

  const err = (key: keyof Values) => (errors[key] ? t(errors[key]!) : undefined)
  const back = activity ? `/activities/${activity.id}` : '/activities'

  return (
    <>
      <BackLink to={back}>{activity ? activity.title : t('activity.back')}</BackLink>
      <PageHeader title={activity ? t('activity.editTitle') : t('activity.newTitle')} />

      <form className="card form-card" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('field.title')} error={err('title')} className="form-field--wide">
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" value={values.title}
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('title', e.target.value)} />
            )}
          </Field>

          <fieldset className="form-field form-field--wide">
            <legend className="form-field__label">{t('field.type')}</legend>
            <div className="chips">
              {types.map((ty) => (
                <label key={ty} className={`chip chip--radio ${values.type === ty ? 'is-active' : ''}`}>
                  <input type="radio" name="type" value={ty} checked={values.type === ty} onChange={() => set('type', ty)} />
                  {t(`type.${ty}`)}
                </label>
              ))}
            </div>
          </fieldset>

          <Field label={t('field.location')} error={err('location')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" value={values.location}
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('location', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.country')}>
            {({ id }) => (
              <select id={id} className="input" value={values.countryCode} onChange={(e) => set('countryCode', e.target.value)}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('field.startDate')} error={err('startDate')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" type="date" value={values.startDate}
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => {
                  const start = e.target.value
                  // Moving the start past the end drags the end along (single-day tours stay single-day).
                  setValues((v) => ({ ...v, startDate: start, endDate: v.endDate < start ? start : v.endDate }))
                }} />
            )}
          </Field>
          <Field label={t('field.endDate')} error={err('endDate')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" type="date" value={values.endDate} min={values.startDate}
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('endDate', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.grade')} hint={t('field.gradeHint')} optional>
            {({ id, describedBy }) => (
              <input id={id} className="input" value={values.grade} aria-describedby={describedBy}
                onChange={(e) => set('grade', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.price')} hint={t('field.priceHint')} error={err('price')} optional>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input input--money" inputMode="decimal" value={values.price}
                placeholder={t('money.free')}
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('price', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.notes')} hint={t('field.notesHint')} optional className="form-field--wide">
            {({ id, describedBy }) => (
              <textarea id={id} className="input" rows={3} value={values.notes} aria-describedby={describedBy}
                onChange={(e) => set('notes', e.target.value)} />
            )}
          </Field>
        </div>

        <div className="form-grid form-grid--pickers">
          <MemberPicker
            label={t('field.guides')}
            members={guideCandidates}
            selected={values.guideIds}
            error={err('guideIds')}
            onChange={(ids) => {
              set('guideIds', ids)
              // Someone can't be both guide and participant.
              setValues((v) => ({ ...v, participantIds: v.participantIds.filter((x) => !ids.includes(x)) }))
            }}
          />
          <MemberPicker
            label={t('field.participants')}
            members={participantCandidates}
            selected={values.participantIds}
            onChange={(ids) => set('participantIds', ids)}
          />
        </div>

        {Object.values(errors).some(Boolean) && <FormAlert>{t('error.form')}</FormAlert>}
        {failed && <FormAlert>{t('error.save')}</FormAlert>}

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? t('action.saving') : t('action.save')}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate(back)} disabled={saving}>
            {t('action.cancel')}
          </button>
        </div>
      </form>
    </>
  )
}
