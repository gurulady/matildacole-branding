'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  Sparkles,
  Palette,
  Crown,
  Compass,
  ArrowDown,
  CheckCircle2,
  Loader2,
  Heart,
  Mail,
} from 'lucide-react'

/* ─── types ─── */
type FormStatus = 'idle' | 'loading' | 'success' | 'error'

interface FormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  contactPreference: string
  interest: string
  consent: boolean
  marketingOptIn: boolean
  source: string
  campaign: string
  landingPath: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent: string
  utmTerm: string
  honeypot: string
}

/* ─── initial form state ─── */
const initialFormData: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  contactPreference: 'Email',
  interest: '',
  consent: false,
  marketingOptIn: false,
  source: 'matildacole_branding',
  campaign: 'savage_invites',
  landingPath: '/branding',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmContent: '',
  utmTerm: '',
  honeypot: '',
}

/* ─── validation helpers ─── */
const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const isValidPhone = (phone: string) => {
  // E.164-style validation: optional +, country code, then 6–15 digits
  const cleaned = phone.replace(/[\s\-().]/g, '')
  return /^\+?[1-9]\d{6,14}$/.test(cleaned)
}

/* ─── UTM parser ─── */
const getUtmParams = () => {
  if (typeof window === 'undefined') return {}
  const params = new URLSearchParams(window.location.search)
  return {
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
    utmContent: params.get('utm_content') || '',
    utmTerm: params.get('utm_term') || '',
  }
}

/* ─── Interest preselector ─── */
const getInterestParam = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const interest = params.get('interest')
  const map: Record<string, string> = {
    branding: "I'd like branding for my business",
    business: "I'd like to understand the business opportunity",
    exploring: 'Just exploring',
  }
  return map[interest || ''] || ''
}

/* ─── components ─── */

const GoldAntEmblem = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <img
    src="/images/gold-ant.png"
    alt="Gold Ant"
    className={className}
    aria-hidden="true"
    style={{ width: 80, height: 80, objectFit: 'contain', ...style }}
  />
)

const Section = ({
  children,
  className = '',
  id = '',
  style,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  style?: React.CSSProperties
}) => (
  <section
    id={id}
    className={`w-full px-6 py-20 md:px-12 lg:px-20 ${className}`}
    style={style}
  >
    <div className="mx-auto max-w-5xl">{children}</div>
  </section>
)

const Button = ({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'outline'
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-body text-sm font-semibold tracking-wide transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50'
  const styles = {
    primary:
      'bg-wine text-cream hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 shine',
    secondary:
      'bg-gold text-cream hover:bg-[#a8843a] hover:shadow-lg hover:shadow-gold/20 shine',
    outline:
      'border-2 border-wine text-wine hover:bg-wine hover:text-cream',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

/* ─── main page ─── */
export default function LandingPage() {
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [formStatus, setFormStatus] = useState<FormStatus>('idle')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitMessage, setSubmitMessage] = useState('')
  const [emailAccepted, setEmailAccepted] = useState<boolean | null>(null)

  /* Capture UTM params and interest preselection on mount */
  useEffect(() => {
    const utms = getUtmParams()
    const preselectedInterest = getInterestParam()
    setFormData((prev) => ({ ...prev, ...utms, ...(preselectedInterest ? { interest: preselectedInterest } : {}) }))
  }, [])

  /* Redirect to thank-you page on confirmed success */
  useEffect(() => {
    if (formStatus === 'success') {
      // Store personalization data securely in sessionStorage instead of URL
      try {
        sessionStorage.setItem('branding_firstName', formData.firstName.trim())
        sessionStorage.setItem('branding_interest', formData.interest)
        sessionStorage.setItem('branding_email', formData.email.trim().toLowerCase())
        if (emailAccepted !== null) {
          sessionStorage.setItem('branding_emailSent', String(emailAccepted))
        }
      } catch {
        // ignore storage errors
      }
      window.location.href = '/thank-you'
    }
  }, [formStatus, emailAccepted])

  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {}

    const first = formData.firstName.trim()
    if (!first) errors.firstName = 'First name is required'
    else if (first.length < 2)
      errors.firstName = 'First name must be at least 2 characters'

    if (formData.email.trim() && !isValidEmail(formData.email.trim()))
      errors.email = 'Please enter a valid email address'
    else if (!formData.email.trim()) errors.email = 'Email is required'

    if (formData.phone.trim() && !isValidPhone(formData.phone)) {
      errors.phone = 'Please enter a valid telephone number, including your country code.'
    }

    if (!formData.interest) errors.interest = 'Please select your primary interest'

    if (!formData.contactPreference) errors.contactPreference = 'Please select how you would prefer to be contacted'

    if (!formData.consent)
      errors.consent = 'You must agree to be contacted about this enquiry'

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }, [formData])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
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

  const handleRadioChange = (value: string) => {
    setFormData((prev) => ({ ...prev, interest: value }))
    setFormErrors((prev) => {
      const next = { ...prev }
      delete next.interest
      return next
    })
  }

  const handleContactPreferenceChange = (value: string) => {
    setFormData((prev) => ({ ...prev, contactPreference: value }))
    setFormErrors((prev) => {
      const next = { ...prev }
      delete next.contactPreference
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.honeypot) return // spam trap

    if (!validateForm()) {
      setFormStatus('error')
      setSubmitMessage('Please correct the errors below.')
      return
    }

    setFormStatus('loading')
    setSubmitMessage('')

    try {
      const res = await fetch('/api/branding-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          contactPreference: formData.contactPreference,
          interest: formData.interest,
          consent: formData.consent,
          marketingOptIn: formData.marketingOptIn,
          source: formData.source,
          campaign: formData.campaign,
          landingPath: formData.landingPath,
          utmSource: formData.utmSource,
          utmMedium: formData.utmMedium,
          utmCampaign: formData.utmCampaign,
          utmContent: formData.utmContent,
          utmTerm: formData.utmTerm,
        }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setEmailAccepted(data.emailSent ?? null)
        setFormStatus('success')
        setSubmitMessage(
          "Thank you for your interest. Your enquiry has been received. Redirecting you now..."
        )
        // Form data intentionally kept on-screen; redirect follows immediately
      } else if (res.status === 409) {
        setFormStatus('success')
        setSubmitMessage(
          "Thanks — your request has been received. We'll be in touch with the next details."
        )
      } else {
        setFormStatus('error')
        setSubmitMessage(
          data.message || 'Something went wrong. Please try again.'
        )
      }
    } catch {
      setFormStatus('error')
      setSubmitMessage(
        'Unable to submit at this time. Please try again later.'
      )
    }
  }

  const scrollToForm = () => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' })
  }

  const scrollToBenefits = () => {
    document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-cream">
      {/* ─── Decorative background elements ─── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-blush/40 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-pink/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
      </div>

      {/* ═══════════════════════════════════════
          HERO
      ═══════════════════════════════════════ */}
      <section className="relative min-h-screen w-full overflow-hidden">
        {/* Background decorative elements */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-20 top-20 h-[500px] w-[500px] rounded-full bg-blush/30 blur-3xl" />
          <div className="absolute -right-20 bottom-20 h-[400px] w-[400px] rounded-full bg-pink/20 blur-3xl" />
        </div>

        <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center px-6 py-20 lg:flex-row lg:items-center lg:gap-12 lg:px-12 lg:py-0">
          {/* Left: Text Content */}
          <div className="flex flex-1 flex-col items-center text-center lg:items-start lg:text-left">
            <GoldAntEmblem className="mb-6" />

            <p className="mb-4 font-body text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              An Invitation to Entrepreneurs, Creators & Business Owners
            </p>

            <h1 className="mb-6 font-display text-5xl font-bold leading-tight text-wine md:text-6xl lg:text-7xl">
              Designs That
              <br />
              <span className="gradient-text">Showcase the Real You</span>
            </h1>

            <p className="mb-10 max-w-xl font-body text-lg leading-relaxed text-ink/80 md:text-xl">
              Explore custom, human-created branding that gives your ideas a more polished presence — and discover the options available through BrandSavage.
            </p>

            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <Button onClick={scrollToForm}>
                <Heart className="h-4 w-4" />
                Register for More Details
              </Button>
              <Button variant="outline" onClick={scrollToBenefits}>
                See What We&apos;ll Explore
              </Button>
            </div>

            <button
              onClick={scrollToBenefits}
              className="mt-12 animate-bounce text-wine/50 transition-colors hover:text-wine lg:mt-16"
              aria-label="Scroll down"
            >
              <ArrowDown className="h-6 w-6" />
            </button>
          </div>

          {/* Right: Flyer Image */}
          <div className="relative mt-12 flex flex-1 justify-center lg:mt-0">
            <div className="relative">
              {/* Decorative frame */}
              <div className="absolute -inset-4 rounded-3xl border-2 border-gold/30" />
              <div className="absolute -inset-8 rounded-[2rem] border border-gold/10" />

              {/* Image */}
              <div className="relative overflow-hidden rounded-2xl shadow-2xl shadow-wine/20">
                <img
                  src="/images/matilda-photo.jpg"
                  alt="Matilda Cole"
                  className="h-auto w-full max-w-md object-cover lg:max-w-lg"
                  loading="eager"
                />
                {/* Subtle overlay gradient */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-wine/10 via-transparent to-transparent" />
              </div>

              {/* Floating accent */}
              <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-gold/20 blur-xl" />
              <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-blush/40 blur-lg" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          INVITATION
      ═══════════════════════════════════════ */}
      <Section className="relative" style={{ backgroundColor: '#EDF2EA' }}>
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
          </div>

          <h2 className="mb-8 font-display text-3xl font-bold text-wine md:text-4xl lg:text-5xl">
            Your Ideas Deserve
            <br />
            a Beautiful Introduction
          </h2>

          <blockquote className="relative mb-8">
            <div className="mb-4 text-6xl leading-none text-gold/40">&ldquo;</div>
            <p className="mb-6 font-body text-lg leading-relaxed text-ink/90 md:text-xl">
              I&apos;m inviting you to discover how thoughtful, professional design can help you share your story and present your business with confidence. In this online introduction, I&apos;ll show you the BrandSavage design experience, what kinds of branding assets are available, and how to explore the platform at your own pace.
            </p>
            <p className="font-body text-lg leading-relaxed text-ink/90 md:text-xl">
              If you&apos;re curious about sharing this service with others, I&apos;ll also explain the <strong>optional promoter pathway</strong>. There&apos;s no obligation to become a promoter or make a purchase to request more information.
            </p>
          </blockquote>

          <div className="flex items-center justify-center gap-4">
            <div className="h-px w-12 bg-gold/50" />
            <p className="font-display text-lg font-semibold text-wine">
              Matilda Cole
            </p>
            <div className="h-px w-12 bg-gold/50" />
          </div>
        </div>
      </Section>

      {/* ═══════════════════════════════════════
          BENEFIT TILES
      ═══════════════════════════════════════ */}
      <Section id="explore">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold text-wine md:text-4xl">
            What Awaits You
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Sparkles,
              title: 'Express Your Story',
              description:
                'Shape the look and feel of the ideas you want the world to recognise.',
            },
            {
              icon: Palette,
              title: 'Explore Human-Created Design',
              description:
                'See professionally crafted design options for your business and personal brand.',
            },
            {
              icon: Crown,
              title: 'Present Yourself Beautifully',
              description:
                'Create a consistent impression across the places your audience meets you.',
            },
            {
              icon: Compass,
              title: 'Discover Your Next Option',
              description:
                'Learn about the services first, with a separate optional introduction to the promoter pathway.',
            },
          ].map((tile, idx) => (
            <div
              key={idx}
              className="group relative overflow-hidden rounded-2xl border border-blush/50 bg-white/60 p-8 shadow-sm backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 hover:border-pink/50 hover:shadow-xl"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blush to-pink/50 transition-transform duration-500 group-hover:scale-110">
                <tile.icon className="h-7 w-7 text-wine" />
              </div>
              <h3 className="mb-3 font-display text-xl font-bold text-wine">
                {tile.title}
              </h3>
              <p className="font-body text-sm leading-relaxed text-ink/70">
                {tile.description}
              </p>
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-blush/20 transition-transform duration-700 group-hover:scale-150" />
            </div>
          ))}
        </div>
      </Section>

      {/* ═══════════════════════════════════════
          WHAT HAPPENS NEXT (3-STEP)
      ═══════════════════════════════════════ */}
      <Section className="bg-gradient-to-b from-cream via-wine/5 to-cream">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold text-wine md:text-4xl">
            Here&apos;s What Happens After You Register
          </h2>
        </div>

        <div className="relative">
          {/* Connecting line - desktop */}
          <div
            className="absolute left-1/2 top-8 hidden h-1 w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/40 to-transparent lg:block"
            aria-hidden="true"
          />

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Share Your Details',
                description:
                  'Share your name, email and telephone number below.',
              },
              {
                step: '2',
                title: 'Receive More Details',
                description:
                  'Receive more details about the branding overview and how to access the presentation.',
              },
              {
                step: '3',
                title: 'Decide Your Path',
                description:
                  'Decide whether you want to explore design services, the optional promoter pathway, or simply learn more.',
              },
            ].map((item, idx) => (
              <div key={idx} className="relative text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-wine to-ruby font-display text-2xl font-bold text-cream shadow-lg shadow-wine/20">
                  {item.step}
                </div>
                <h3 className="mb-3 font-display text-xl font-bold text-wine">
                  {item.title}
                </h3>
                <p className="font-body text-sm leading-relaxed text-ink/70">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════════════════════════════════
          FORM SECTION
      ═══════════════════════════════════════ */}
      <Section id="register" className="relative">
        <div className="mx-auto max-w-2xl">
          <div className="mb-12 text-center">
            <GoldAntEmblem className="mx-auto mb-6" style={{ width: 64, height: 64 }} />
            <h2 className="mb-4 font-display text-3xl font-bold text-wine md:text-4xl lg:text-5xl">
              Get the Branding Details
            </h2>
            <p className="font-body text-base text-ink/70 md:text-lg">
              Leave your details and I&apos;ll share the information for the next branding introduction.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-blush/50 bg-white/70 p-8 shadow-xl backdrop-blur-sm md:p-12">
            {/* Decorative corner */}
            <div
              className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blush/30 blur-2xl"
              aria-hidden="true"
            />

            {formStatus === 'success' ? (
              <div className="relative py-8 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-gold/20 to-gold/40">
                  <CheckCircle2 className="h-10 w-10 text-gold" />
                </div>
                <h3 className="mb-4 font-display text-2xl font-bold text-wine">
                  You&apos;re on the list for more details.
                </h3>
                <p className="font-body text-base leading-relaxed text-ink/80">
                  {submitMessage}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="relative space-y-6" noValidate>
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="honeypot"
                    value={formData.honeypot}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* Hidden fields */}
                <input type="hidden" name="source" value={formData.source} />
                <input type="hidden" name="campaign" value={formData.campaign} />
                <input type="hidden" name="landingPath" value={formData.landingPath} />
                <input type="hidden" name="utmSource" value={formData.utmSource} />
                <input type="hidden" name="utmMedium" value={formData.utmMedium} />
                <input type="hidden" name="utmCampaign" value={formData.utmCampaign} />
                <input type="hidden" name="utmContent" value={formData.utmContent} />
                <input type="hidden" name="utmTerm" value={formData.utmTerm} />

                {/* Name row */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="firstName"
                      className="mb-2 block font-body text-sm font-medium text-ink"
                    >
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
                      aria-describedby={
                        formErrors.firstName ? 'firstName-error' : undefined
                      }
                      className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                        formErrors.firstName
                          ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                          : 'border-blush/60'
                      }`}
                      placeholder="Your first name"
                    />
                    {formErrors.firstName && (
                      <p id="firstName-error" className="mt-2 font-body text-xs text-ruby">
                        {formErrors.firstName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lastName"
                      className="mb-2 block font-body text-sm font-medium text-ink"
                    >
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      aria-invalid={!!formErrors.lastName}
                      aria-describedby={
                        formErrors.lastName ? 'lastName-error' : undefined
                      }
                      className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                        formErrors.lastName
                          ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                          : 'border-blush/60'
                      }`}
                      placeholder="Your last name"
                    />
                    {formErrors.lastName && (
                      <p id="lastName-error" className="mt-2 font-body text-xs text-ruby">
                        {formErrors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block font-body text-sm font-medium text-ink"
                  >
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
                    aria-describedby={
                      formErrors.email ? 'email-error' : undefined
                    }
                    className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                      formErrors.email
                        ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                        : 'border-blush/60'
                    }`}
                    placeholder="you@example.com"
                  />
                  {formErrors.email && (
                    <p id="email-error" className="mt-2 font-body text-xs text-ruby">
                      {formErrors.email}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block font-body text-sm font-medium text-ink"
                  >
                    Telephone number
                  </label>
                  <p className="mb-2 font-body text-xs text-ink/60">
                    Your number is collected so I can respond to your branding enquiry. It will not be used for unrelated promotional calls, SMS or WhatsApp.
                  </p>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    aria-invalid={!!formErrors.phone}
                    aria-describedby={
                      formErrors.phone ? 'phone-error' : undefined
                    }
                    className={`w-full rounded-xl border bg-white/80 px-4 py-3 font-body text-sm text-ink shadow-sm transition-all duration-300 placeholder:text-ink/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 ${
                      formErrors.phone
                        ? 'border-ruby focus:border-ruby focus:ring-ruby/20'
                        : 'border-blush/60'
                    }`}
                    placeholder="+61 412 345 678"
                  />
                  {formErrors.phone && (
                    <p id="phone-error" className="mt-2 font-body text-xs text-ruby">
                      {formErrors.phone}
                    </p>
                  )}
                </div>

                {/* Contact preference */}
                <fieldset>
                  <legend className="mb-3 block font-body text-sm font-medium text-ink">
                    How would you prefer to be contacted? <span className="text-ruby">*</span>
                  </legend>
                  <div className="flex flex-wrap gap-3">
                    {['Email', 'WhatsApp', 'Telegram', 'Phone call'].map((option) => (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 transition-all duration-300 hover:bg-blush/20 ${
                          formData.contactPreference === option
                            ? 'border-gold bg-gold/5'
                            : 'border-blush/60 bg-white/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="contactPreference"
                          value={option}
                          checked={formData.contactPreference === option}
                          onChange={() => handleContactPreferenceChange(option)}
                          required
                          aria-required="true"
                          className="h-4 w-4 accent-wine"
                        />
                        <span className="font-body text-sm text-ink">
                          {option}
                        </span>
                      </label>
                    ))}
                  </div>
                  {formErrors.contactPreference && (
                    <p className="mt-2 font-body text-xs text-ruby">
                      {formErrors.contactPreference}
                    </p>
                  )}
                </fieldset>

                {/* Primary interest */}
                <fieldset>
                  <legend className="mb-3 block font-body text-sm font-medium text-ink">
                    Primary Interest <span className="text-ruby">*</span>
                  </legend>
                  <div className="space-y-3">
                    {[
                      "I'd like branding for my business",
                      "I'd like to understand the business opportunity",
                      "I'm interested in both",
                      "Just exploring",
                    ].map((option) => (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all duration-300 hover:bg-blush/20 ${
                          formData.interest === option
                            ? 'border-gold bg-gold/5'
                            : 'border-blush/60 bg-white/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="interest"
                          value={option}
                          checked={formData.interest === option}
                          onChange={() => handleRadioChange(option)}
                          required
                          aria-required="true"
                          className="h-4 w-4 accent-wine"
                        />
                        <span className="font-body text-sm text-ink">
                          {option}
                        </span>
                      </label>
                    ))}
                  </div>
                  {formErrors.interest && (
                    <p className="mt-2 font-body text-xs text-ruby">
                      {formErrors.interest}
                    </p>
                  )}
                </fieldset>

                {/* Consent checkbox */}
                <div>
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="consent"
                      name="consent"
                      checked={formData.consent}
                      onChange={handleChange}
                      required
                      aria-required="true"
                      aria-invalid={!!formErrors.consent}
                      aria-describedby={
                        formErrors.consent ? 'consent-error' : undefined
                      }
                      className="mt-0.5 h-4 w-4 accent-wine"
                    />
                    <label htmlFor="consent" className="cursor-pointer font-body text-sm text-ink/80">
                      I agree to the privacy policy and consent to being contacted about this enquiry.{' '}
                      <span className="text-ruby">*</span>
                    </label>
                  </div>
                  <p className="mt-1 pl-7 font-body text-sm text-ink/70">
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="elegant-underline font-semibold text-wine hover:text-ruby"
                    >
                      Privacy Policy (opens in a new tab)
                    </a>
                  </p>
                  {formErrors.consent && (
                    <p id="consent-error" className="mt-2 font-body text-xs text-ruby">
                      {formErrors.consent}
                    </p>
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
                      I would also like to receive occasional marketing updates and inspiration. (Optional — you can unsubscribe at any time.)
                    </span>
                  </label>
                </div>

                {/* Disclosure */}
                <p className="font-body text-sm text-ink/70">
                  We use your details to respond to your enquiry.
                </p>

                {/* Submit */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={formStatus === 'loading'}
                    className="w-full"
                  >
                    {formStatus === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" />
                        Send Me the Details
                      </>
                    )}
                  </Button>
                </div>

                <p className="text-center font-body text-xs text-ink/50">
                  No pressure. Your information will only be used to respond to this enquiry and for any communications you explicitly opt into.
                </p>

                {/* Status message */}
                {formStatus === 'error' && submitMessage && (
                  <div className="rounded-xl border border-ruby/30 bg-ruby/5 p-4 text-center">
                    <p className="font-body text-sm text-ruby">{submitMessage}</p>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </Section>

      {/* ═══════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════ */}
      <footer className="w-full border-t border-blush/30 bg-wine px-6 py-12 text-center md:px-12">
        <div className="mx-auto max-w-5xl">
          <GoldAntEmblem className="mx-auto mb-6" style={{ width: 56, height: 56 }} />
          <p className="mb-2 font-display text-lg font-semibold text-cream">
            Matilda Cole
          </p>
          <p className="mb-6 font-body text-sm text-cream/60">
            Professional Branding Introduction
          </p>
          <div className="mx-auto mb-6 h-px w-24 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
          <p className="font-body text-xs text-cream/40">
            &copy; {new Date().getFullYear()} Matilda Cole. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  )
}
