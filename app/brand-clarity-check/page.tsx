'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'

/* ─── types ─── */
type FormStatus = 'idle' | 'loading' | 'success' | 'error'

interface ClarityFormData {
  businessName: string
  audienceOffer: string
  publicPresence: string
  clarityGap: string
  clientLanguage: string
  firstPriority: string
  timing: string
  conversationGoal: string
}

const initialFormData: ClarityFormData = {
  businessName: '',
  audienceOffer: '',
  publicPresence: '',
  clarityGap: '',
  clientLanguage: '',
  firstPriority: '',
  timing: '',
  conversationGoal: '',
}

const priorityOptions = [
  'Message or bio',
  'Logo or visual identity',
  'Website branding',
  'Social graphics',
  'Print or signage',
  'Other',
  'Help me decide',
]

const timingOptions = [
  'This month',
  'Next 1–3 months',
  'Exploring for later',
  'Unsure',
]

const GoldAntEmblem = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <img
    src="/images/gold-ant.png"
    alt="Gold Ant"
    className={className}
    aria-hidden="true"
    style={{ width: 48, height: 48, objectFit: 'contain', ...style }}
  />
)

export default function BrandClarityCheckPage() {
  const [formData, setFormData] = useState<ClarityFormData>(initialFormData)
  const [formStatus, setFormStatus] = useState<FormStatus>('idle')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitMessage, setSubmitMessage] = useState('')
  const [leadEmail, setLeadEmail] = useState<string | null>(null)
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [recoveryError, setRecoveryError] = useState('')

  /* Try to recover lead from session or query param */
  useEffect(() => {
    try {
      const email = sessionStorage.getItem('branding_email')
      if (email) setLeadEmail(email)
    } catch {
      // ignore
    }
  }, [])

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!recoveryEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) {
      setRecoveryError('Please enter a valid email address.')
      return
    }
    setLeadEmail(recoveryEmail.trim().toLowerCase())
    setRecoveryError('')
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.businessName.trim()) {
      errors.businessName = 'Business name is required'
    }
    if (!formData.audienceOffer.trim()) {
      errors.audienceOffer = 'Please describe who you help and what you help them with'
    }
    if (!formData.firstPriority) {
      errors.firstPriority = 'Please select what you would most like to work on first'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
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
      setSubmitMessage('Please complete the required fields.')
      return
    }

    setFormStatus('loading')
    setSubmitMessage('')

    try {
      const res = await fetch('/api/brand-clarity-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          leadEmail,
        }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setFormStatus('success')
        setSubmitMessage('Thank you. I have your answers.')
        // Store completion in session
        try {
          sessionStorage.setItem('clarity_check_completed', 'true')
        } catch {
          // ignore
        }
      } else {
        setFormStatus('error')
        setSubmitMessage(data.message || 'Something went wrong. Please try again.')
      }
    } catch {
      setFormStatus('error')
      setSubmitMessage('Unable to save at this time. Please try again.')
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
            Let's get clear on your brand
          </h1>
          <p className="font-body text-base md:text-lg text-ink/70 max-w-lg mx-auto">
            I use your answers to prepare for our conversation. Please leave out sensitive or confidential details.
          </p>
        </div>

        {/* Recovery prompt when lead email is not in session */}
        {!leadEmail && formStatus !== 'success' && (
          <div className="rounded-2xl border border-blush/50 bg-white/70 p-6 mb-8">
            <p className="font-body text-sm text-ink/80 mb-4">
              If you already registered, enter the email you used so I can link your answers to your enquiry.
            </p>
            <form onSubmit={handleRecoverySubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={recoveryEmail}
                onChange={(e) => {
                  setRecoveryEmail(e.target.value)
                  setRecoveryError('')
                }}
                placeholder="you@example.com"
                className="flex-1 rounded-xl border border-blush/60 bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300"
              >
                Link my answers
              </button>
            </form>
            {recoveryError && (
              <p className="mt-2 font-body text-xs text-ruby">{recoveryError}</p>
            )}
          </div>
        )}

        {/* Form */}
        {formStatus === 'success' ? (
          <div className="space-y-8">
            <div className="rounded-3xl p-8 md:p-12 text-center" style={{ backgroundColor: '#EDF2EA' }}>
              <div className="w-16 h-16 bg-wine/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-wine" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="font-display text-xl md:text-2xl font-bold text-wine mb-4">
                Thank you. I have your answers.
              </h2>
              <p className="font-body text-base text-ink/70 max-w-md mx-auto mb-8">
                Based on what you've shared, here's what I suggest next.
              </p>

              {/* Booking CTAs */}
              <div className="space-y-4">
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300 w-full sm:w-auto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Book a private branding call
                </a>
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-wine text-wine rounded-full font-body text-sm font-semibold tracking-wide hover:bg-wine hover:text-cream transition-all duration-300 w-full sm:w-auto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Join a group Branding Overview on Zoom
                </a>
              </div>

              <p className="font-body text-xs text-ink/50 text-center mt-6">
                Booking links will be configured with verified scheduling destinations.
              </p>
            </div>

            {/* Back to home */}
            <div className="text-center">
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
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Question 1: Business name */}
            <div>
              <label htmlFor="businessName" className="block font-body text-sm font-medium text-ink mb-2">
                What's your business called? <span className="text-ruby">*</span>
              </label>
              <p className="font-body text-xs text-ink/60 mb-2">
                A personal name or "Still deciding" is fine.
              </p>
              <input
                type="text"
                id="businessName"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                required
                aria-required="true"
                aria-invalid={!!formErrors.businessName}
                className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                  formErrors.businessName
                    ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                    : 'border-blush/60'
                }`}
                placeholder="Your business name"
              />
              {formErrors.businessName && (
                <p className="mt-2 font-body text-xs text-ruby">{formErrors.businessName}</p>
              )}
            </div>

            {/* Question 2: Who do you help */}
            <div>
              <label htmlFor="audienceOffer" className="block font-body text-sm font-medium text-ink mb-2">
                Who do you help, and what do you help them with? <span className="text-ruby">*</span>
              </label>
              <p className="font-body text-xs text-ink/60 mb-2">
                Try: "I help [person] with [problem] so they can [result]."
              </p>
              <textarea
                id="audienceOffer"
                name="audienceOffer"
                value={formData.audienceOffer}
                onChange={handleChange}
                required
                aria-required="true"
                rows={3}
                aria-invalid={!!formErrors.audienceOffer}
                className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                  formErrors.audienceOffer
                    ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                    : 'border-blush/60'
                }`}
                placeholder="I help..."
              />
              {formErrors.audienceOffer && (
                <p className="mt-2 font-body text-xs text-ruby">{formErrors.audienceOffer}</p>
              )}
            </div>

            {/* Question 3: Public presence */}
            <div>
              <label htmlFor="publicPresence" className="block font-body text-sm font-medium text-ink mb-2">
                Where do people first find you?
              </label>
              <p className="font-body text-xs text-ink/60 mb-2">
                Optional — website, business profile or listing.
              </p>
              <input
                type="text"
                id="publicPresence"
                name="publicPresence"
                value={formData.publicPresence}
                onChange={handleChange}
                className="w-full rounded-xl border border-blush/60 bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                placeholder="https://yourwebsite.com or @yourhandle"
              />
            </div>

            {/* Question 4: Clarity gap */}
            <div>
              <label htmlFor="clarityGap" className="block font-body text-sm font-medium text-ink mb-2">
                What's hardest for a new client to understand right now?
              </label>
              <p className="font-body text-xs text-ink/60 mb-2">
                Optional — audience, offer, or what to do next.
              </p>
              <textarea
                id="clarityGap"
                name="clarityGap"
                value={formData.clarityGap}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-xl border border-blush/60 bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                placeholder="What feels unclear..."
              />
            </div>

            {/* Question 5: Client language */}
            <div>
              <label htmlFor="clientLanguage" className="block font-body text-sm font-medium text-ink mb-2">
                What do clients say you make easier?
              </label>
              <p className="font-body text-xs text-ink/60 mb-2">
                Optional — a short phrase. Leave out client names and personal details.
              </p>
              <input
                type="text"
                id="clientLanguage"
                name="clientLanguage"
                value={formData.clientLanguage}
                onChange={handleChange}
                className="w-full rounded-xl border border-blush/60 bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                placeholder="They say I make..."
              />
            </div>

            {/* Question 6: First priority */}
            <div>
              <label className="block font-body text-sm font-medium text-ink mb-3">
                What would you most like to work on first? <span className="text-ruby">*</span>
              </label>
              <div className="space-y-2">
                {priorityOptions.map((option) => (
                  <label
                    key={option}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      formData.firstPriority === option
                        ? 'border-wine bg-wine/5'
                        : 'border-blush/60 bg-white/60 hover:border-gold/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="firstPriority"
                      value={option}
                      checked={formData.firstPriority === option}
                      onChange={handleChange}
                      className="h-4 w-4 accent-wine"
                    />
                    <span className="font-body text-sm text-ink">{option}</span>
                  </label>
                ))}
              </div>
              {formErrors.firstPriority && (
                <p className="mt-2 font-body text-xs text-ruby">{formErrors.firstPriority}</p>
              )}
            </div>

            {/* Question 7: Timing */}
            <div>
              <label className="block font-body text-sm font-medium text-ink mb-3">
                When would you like to start?
              </label>
              <div className="flex flex-wrap gap-2">
                {timingOptions.map((option) => (
                  <label
                    key={option}
                    className={`px-4 py-2 rounded-full border cursor-pointer transition-all font-body text-sm ${
                      formData.timing === option
                        ? 'border-wine bg-wine text-cream'
                        : 'border-blush/60 bg-white/60 text-ink hover:border-gold/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="timing"
                      value={option}
                      checked={formData.timing === option}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>

            {/* Question 8: Conversation goal */}
            <div>
              <label htmlFor="conversationGoal" className="block font-body text-sm font-medium text-ink mb-2">
                What would make our conversation useful for you?
              </label>
              <p className="font-body text-xs text-ink/60 mb-2">
                Optional — anything you'd like me to know before we talk.
              </p>
              <textarea
                id="conversationGoal"
                name="conversationGoal"
                value={formData.conversationGoal}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-xl border border-blush/60 bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                placeholder="I'd like to..."
              />
            </div>

            {/* Submit */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={formStatus === 'loading'}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formStatus === 'loading' ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    Save my answers and see booking options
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

            <p className="font-body text-xs text-ink/50">
              Your answers haven't been saved yet. They're still here. Please try again if saving fails.
            </p>
          </form>
        )}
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
