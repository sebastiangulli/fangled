import { useState, type FormEvent } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { COMPANY } from '../data/site'
import contact from '../content/contact.json'
import { Button } from './Button'

const control =
  'peer block w-full rounded-xl bg-white px-4 text-body text-ink ring-1 ring-line outline-none ring-inset transition-shadow duration-200 placeholder:text-transparent focus:ring-2 focus:ring-brand user-invalid:ring-2 user-invalid:ring-danger'

/** Field whose label sits inside and floats up once it has focus or a value. */
function Field({
  name,
  label,
  error,
  optional,
  textarea,
  type = 'text',
  autoComplete,
  maxLength,
  className = '',
}: {
  name: string
  label: string
  error?: string
  optional?: boolean
  textarea?: boolean
  type?: string
  autoComplete?: string
  maxLength?: number
  className?: string
}) {
  const float =
    'pointer-events-none absolute top-[15px] left-4 text-body text-mute transition-all duration-200 peer-focus:top-2 peer-focus:text-caption peer-focus:text-brand peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-caption'
  return (
    <label className={`relative block ${className}`}>
      {textarea ? (
        <textarea name={name} required={!optional} rows={5} maxLength={maxLength} placeholder={label} className={`${control} min-h-40 pt-7 pb-3`} />
      ) : (
        <input name={name} type={type} maxLength={maxLength} required={!optional} autoComplete={autoComplete} placeholder={label} className={`${control} h-14 pt-5`} />
      )}
      <span className={float}>
        {label}
        {optional ? <span className="text-mute"> {contact.form.optional}</span> : <span aria-hidden="true" className="text-danger"> *</span>}
      </span>
      {error && <span className="mt-1.5 hidden text-caption text-danger peer-user-invalid:block">{error}</span>}
    </label>
  )
}

const c = contact.form

// andrewdeutsch.com's mail route serves all of Andrew's sites: JSON {name, email, message ≤ 2000, startedAt, form}.
const ENDPOINT = 'https://andrewdeutsch.com/api/contact'
const startedAt = Date.now() // the route drops anything sent within 1.5 s of page load as a bot

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>
    const message = f.company ? `Company: ${f.company}\n\n${f.message}` : f.message
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' }, // CORS "simple request", no preflight
        body: JSON.stringify({ name: f.name, email: f.email, message, startedAt, form: 'fangled' }),
      })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl bg-white p-6 shadow-pop ring-1 ring-line sm:p-9">
      <p className="text-title text-ink">{c.title}</p>
      <p className="mt-1 text-small text-mute">{c.requiredNote}</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <Field name="name" maxLength={100} label={c.name} autoComplete="name" error={c.nameError} />
        <Field name="email" maxLength={254} label={c.email} type="email" autoComplete="email" error={c.emailError} />
        <Field name="company" maxLength={100} label={c.company} autoComplete="organization" optional className="sm:col-span-2" />
        <Field name="message" maxLength={1850} label={c.message} textarea error={c.messageError} className="sm:col-span-2" />
      </div>
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" arrow disabled={status === 'sending'} className="h-12 px-6">{c.submit}</Button>
        <p className="text-caption text-mute sm:max-w-[26ch] sm:text-right">{c.note}</p>
      </div>
      <div aria-live="polite">
        {(status === 'sent' || status === 'error') && (
          <p className="mt-6 flex animate-fade gap-3 rounded-2xl bg-sky-soft p-4 text-small text-ink">
            {status === 'sent' ? <CircleCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-brand" /> : <CircleAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-danger" />}
            <span>
              {status === 'sent' ? c.successText : c.errorText}{' '}
              <a href={`mailto:${COMPANY.email}`} className="font-medium text-brand underline underline-offset-2">{COMPANY.email}</a>.
            </span>
          </p>
        )}
      </div>
    </form>
  )
}
