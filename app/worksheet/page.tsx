'use client'

import React, { useState } from 'react'
import Link from 'next/link'

/* ─── types ─── */
type FormStatus = 'idle' | 'loading' | 'success' | 'error'

interface WorksheetFormData {
  firstName: string
  email: string
  marketingOptIn: boolean
}

const initialFormData: WorksheetFormData = {
  firstName: '',
  email: '',
  marketingOptIn: false,
}

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const GoldAntEmblem = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <img
    src="/images/gold-ant.png"
    alt="Gold Ant"
    className={className}
    aria-hidden="true"
    style={{ width: 48, height: 48, objectFit: 'contain', ...style }}
  />
)

export default function WorksheetPage() {
  const [formData, setFormData] = useState<WorksheetFormData>(initialFormData)
  const [formStatus, setFormStatus] = useState<FormStatus>('idle')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitMessage, setSubmitMessage] = useState('')
  const [emailSent, setEmailSent] = useState<boolean | null>(null)

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required'
    } else if (formData.firstName.trim().length < 2) {
      errors.firstName = 'First name must be at least 2 characters'
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!isValidEmail(formData.email.trim())) {
      errors.email = 'Please enter a valid email address'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value, type } = e.target
    const checked = e.target.checked
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setFormErrors((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      setFormStatus('error')
      setSubmitMessage('Please correct the errors below.')
      return
    }

    setFormStatus('loading')
    setSubmitMessage('')

    try {
      const res = await fetch('/api/worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          email: formData.email.trim().toLowerCase(),
          marketingOptIn: formData.marketingOptIn,
        }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setEmailSent(data.emailSent ?? null)
        setFormStatus('success')
        setSubmitMessage('Thank you. Your Brand Clarity Check is on its way.')
      } else {
        setFormStatus('error')
        setSubmitMessage(data.message || 'Something went wrong. Please try again.')
      }
    } catch {
      setFormStatus('error')
      setSubmitMessage('Unable to submit at this time. Please try again later.')
    }
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-cream">
      {/* Decorative background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-blush/40 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-pink/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-6 py-20 md:py-28">
        {/* Header */}
        <div className="text-center mb-12">
          <GoldAntEmblem className="mx-auto mb-6" />
          <h1 className="font-display text-3xl md:text-4xl font-bold text-wine leading-tight mb-4">
            Your Brand Clarity Check
          </h1>
          <p className="font-body text-base md:text-lg text-ink/70 max-w-lg mx-auto">
            A short worksheet to help you think about what your brand says before you change anything.
          </p>
        </div>

        {formStatus === 'success' ? (
          <div className="rounded-3xl p-8 md:p-12 text-center" style={{ backgroundColor: '#EDF2EA' }}>
            <div className="w-16 h-16 bg-wine/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-wine" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-wine mb-4">
              Thank you, {formData.firstName.trim()}.
            </h2>
            <p className="font-body text-base text-ink/70 max-w-md mx-auto mb-6">
              {emailSent === true
                ? "Your Brand Clarity Check is ready to download here. I've also sent it to your inbox."
                : "Your Brand Clarity Check is ready to download here."}
            </p>
            <a
              href="#"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </a>
            <p className="font-body text-xs text-ink/50 text-center mt-4">
              PDF link will be configured with the final worksheet destination.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* First name */}
            <div>
              <label htmlFor="firstName" className="mb-2 block font-body text-sm font-medium text-ink">
                First Name <span className="text-ruby">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                aria-required="true"
                aria-invalid={!!formErrors.firstName}
                className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                  formErrors.firstName
                    ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                    : 'border-blush/60'
                }`}
                placeholder="Your first name"
              />
              {formErrors.firstName && (
                <p className="mt-2 font-body text-xs text-ruby">{formErrors.firstName}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block font-body text-sm font-medium text-ink">
                Email Address <span className="text-ruby">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                aria-required="true"
                aria-invalid={!!formErrors.email}
                className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                  formErrors.email
                    ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                    : 'border-blush/60'
                }`}
                placeholder="you@example.com"
              />
              {formErrors.email && (
                <p className="mt-2 font-body text-xs text-ruby">{formErrors.email}</p>
              )}
            </div>

            {/* Marketing opt-in */}
            <div>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  name="marketingOptIn"
                  checked={formData.marketingOptIn}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 accent-wine"
                />
                <span className="font-body text-sm text-ink/70">
                  I would also like to receive occasional branding updates and inspiration. (Optional — you can unsubscribe at any time.)
                </span>
              </label>
            </div>

            {/* Privacy link */}
            <p className="font-body text-sm text-ink/70">
              We use your details to send the worksheet and respond to your enquiry.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="elegant-underline font-semibold text-wine hover:text-ruby"
              >
                Privacy Policy (opens in a new tab)
              </a>
            </p>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={formStatus === 'loading'}
                className="inline-flex items-center justify-center gap-2 w-full px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formStatus === 'loading' ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    Send me the Brand Clarity Check
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </div>

            {/* Status message */}
            {formStatus === 'error' && submitMessage && (
              <div className="rounded-xl border border-ruby/30 bg-ruby/5 p-4">
                <p className="font-body text-sm text-ruby">{submitMessage}</p>
              </div>
            )}
          </form>
        )}

        {/* Back to home */}
        <div className="text-center mt-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-body text-sm text-wine hover:text-ruby transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to homepage
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full border-t border-blush/30 bg-wine px-6 py-12 text-center md:px-12">
        <div className="mx-auto max-w-5xl">
          <GoldAntEmblem className="mx-auto mb-6" style={{ width: 40, height: 40 }} />
          <p className="mb-2 font-display text-lg font-semibold text-cream">Matilda Cole</p>
          <p className="mb-6 font-body text-sm text-cream/60">Professional Branding Introduction</p>
          <div className="mx-auto mb-6 h-px w-24 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
          <p className="font-body text-xs text-cream/40">&copy; {new Date().getFullYear()} Matilda Cole. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
