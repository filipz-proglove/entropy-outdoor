import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useCreateMember, useMember, useUpdateMember } from '../api/queries'
import { ApiError, type Member, type MemberInput, type Role } from '../api/types'
import { Field, FormAlert } from '../components/forms'
import { BackLink, Empty, PageHeader, QueryView } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/messages'
import { flashState } from '../lib/flash'
import { todayIso } from '../lib/format'

const roles: Role[] = ['member', 'guide', 'admin']

/** /members/new and /members/:id/edit (admin) */
export function MemberFormPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const member = useMember(id ?? '')

  if (!id) return <MemberForm />
  return (
    <QueryView query={member}>
      {(m) => (m && !m.erased ? <MemberForm member={m} /> : <Empty>{t('member.notFound')}</Empty>)}
    </QueryView>
  )
}

type Errors = Partial<Record<keyof MemberInput, MessageKey>>

function MemberForm({ member }: { member?: Member }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const create = useCreateMember()
  const update = useUpdateMember()
  const saving = create.isPending || update.isPending
  const [values, setValues] = useState<MemberInput>({
    firstName: member?.firstName ?? '',
    lastName: member?.lastName ?? '',
    email: member?.email ?? '',
    phone: member?.phone ?? '',
    role: member?.role ?? 'member',
    joinedAt: member?.joinedAt ?? todayIso(),
  })
  const [errors, setErrors] = useState<Errors>({})
  const [failed, setFailed] = useState(false)
  const set = <K extends keyof MemberInput>(key: K, value: MemberInput[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (!values.firstName.trim()) e.firstName = 'error.required'
    if (!values.lastName.trim()) e.lastName = 'error.required'
    if (!values.email.trim()) e.email = 'error.required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) e.email = 'error.email'
    if (!values.joinedAt) e.joinedAt = 'error.required'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setFailed(false)
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      const saved = member
        ? await update.mutateAsync({ id: member.id, input: values })
        : await create.mutateAsync(values)
      navigate(`/members/${saved.id}`, { state: flashState('flash.memberSaved') })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'duplicate-email') setErrors({ email: 'error.duplicateEmail' })
      else if (err instanceof ApiError && err.field) setErrors({ [err.field]: 'error.required' })
      else setFailed(true)
    }
  }

  const err = (key: keyof MemberInput) => (errors[key] ? t(errors[key]!) : undefined)
  const back = member ? `/members/${member.id}` : '/members'

  return (
    <>
      <BackLink to={back}>{member ? `${member.firstName} ${member.lastName}` : t('member.back')}</BackLink>
      <PageHeader title={member ? t('member.editTitle') : t('member.newTitle')} />

      <form className="card form-card" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('field.firstName')} error={err('firstName')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" value={values.firstName} autoComplete="off"
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('firstName', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.lastName')} error={err('lastName')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" value={values.lastName} autoComplete="off"
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('lastName', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.email')} hint={t('field.emailHint')} error={err('email')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" type="email" value={values.email} autoComplete="off"
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('email', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.phone')} optional>
            {({ id, describedBy }) => (
              <input id={id} className="input" type="tel" value={values.phone} autoComplete="off"
                aria-describedby={describedBy} onChange={(e) => set('phone', e.target.value)} />
            )}
          </Field>
          <Field label={t('field.role')}>
            {({ id }) => (
              <select id={id} className="input" value={values.role} onChange={(e) => set('role', e.target.value as Role)}>
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {t(`role.${r}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('field.joinedAt')} error={err('joinedAt')}>
            {({ id, describedBy, invalid }) => (
              <input id={id} className="input" type="date" value={values.joinedAt} max={todayIso()}
                aria-describedby={describedBy} aria-invalid={invalid || undefined}
                onChange={(e) => set('joinedAt', e.target.value)} />
            )}
          </Field>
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
