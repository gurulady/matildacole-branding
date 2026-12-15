'use client'

import { Suspense, useState, useEffect } from 'react'
import Link from 'next/link'

const GoldAntEmblem = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <img
    src="/images/gold-ant.png"
    alt="Gold Ant"
    className={className}
    aria-hidden="true"
    style={{ width: 48, height: 48, objectFit: 'contain', ...style }}
  />
)

function ThankYouContent() {
  const [displayName, setDisplayName] = useState<string | null>(null)
  const [interest, setInterest] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState<boolean | null>(null)

  useEffect(() => {
    try {
      const fn = sessionStorage.getItem('branding_firstName')
      const intr = sessionStorage.getItem('branding_interest')
      const es = sessionStorage.getItem('branding_emailSent')
      if (fn) setDisplayName(fn)
      if (intr) setInterest(intr)
      if (es) setEmailSent(es === 'true')
      // Clean up sessionStorage after reading
      sessionStorage.removeItem('branding_firstName')
      sessionStorage.removeItem('branding_interest')
      sessionStorage.removeItem('branding_emailSent')
    } catch {
      // ignore storage errors
    }
  }, [])

  // Determine which path to show based on interest
  const isDesign = interest === "I'd like branding for my business"
  const isPromoter = interest === "I'd like to understand the business opportunity"
  const isBoth = interest === "I'm interested in both"

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-cream">
      {/* Decorative background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-blush/40 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-pink/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6 py-20 md:py-28">
        {/* Header */}
        <div className="text-center mb-12">
          <GoldAntEmblem className="mx-auto mb-6" />

          {isDesign && (
            <>
              <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-wine leading-tight mb-4">
                {displayName ? (
                  <>You're on the list for branding details, {displayName}.</>
                ) : (
                  <>You're on the list for branding details.</>
                )}
              </h1>
              <p className="font-body text-base md:text-lg text-ink/70 max-w-xl mx-auto">
                Thanks for telling me what you're interested in. I'm sending the design overview to your inbox. 
                While you're here, my short video will help you choose what to tackle first.
              </p>
            </>
          )}

          {isPromoter && (
            <>
              <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-wine leading-tight mb-4">
                {displayName ? (
                  <>Your BrandSavage overview is on its way, {displayName}.</>
                ) : (
                  <>Your BrandSavage overview is on its way.</>
                )}
              </h1>
              <p className="font-body text-base md:text-lg text-ink/70 max-w-xl mx-auto">
                I'm sending you the product overview and official promoter information. 
                Start with my short introduction below.
              </p>
            </>
          )}

          {isBoth && (
            <>
              <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-wine leading-tight mb-4">
                {displayName ? (
                  <>I'll send you both ways to explore, {displayName}.</>
                ) : (
                  <>I'll send you both ways to explore.</>
                )}
              </h1>
              <p className="font-body text-base md:text-lg text-ink/70 max-w-xl mx-auto">
                Your email will have the design overview and promoter details together. 
                Start with whatever feels most useful for where you are today.
              </p>
            </>
          )}

          {!isDesign && !isPromoter && !isBoth && (
            <>
              <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-wine leading-tight mb-4">
                {displayName ? (
                  <>Thank you, {displayName}. I'm glad you're here.</>
                ) : (
                  <>Thank you. I'm glad you're here.</>
                )}
              </h1>
              <p className="font-body text-base md:text-lg text-ink/70 max-w-xl mx-auto">
                {emailSent === true ? (
                  <>Your details have been received. A little introduction is on its way to your inbox. While you're here, let me show you what caught my attention.</>
                ) : (
                  <>Your details have been received. You can explore a little more below.</>
                )}
              </p>
            </>
          )}
        </div>

        {/* Video Section */}
        <div 
          className="rounded-3xl p-8 md:p-12 mb-12"
          style={{ backgroundColor: '#EDF2EA' }}
        >
          <h2 className="font-display text-xl md:text-2xl font-bold text-wine text-center mb-8">
            A little introduction to professional branding
          </h2>
          
          {/* Product video */}
          <div className="relative aspect-video rounded-2xl overflow-hidden mb-6 shadow-lg bg-wine/5">
            <video
              controls
              preload="metadata"
              playsInline
              className="w-full h-full object-contain"
              poster="/images/matilda-photo.jpg"
            >
              <source
                src="https://corp.cdn.brandsavage.com/videos/product-video-en.mp4"
                type="video/mp4"
              />
              <p className="font-body text-sm text-ink/70 text-center py-12">
                Your browser does not support the video tag.
                <a
                  href="https://corp.cdn.brandsavage.com/videos/product-video-en.mp4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-wine underline ml-1"
                >
                  Watch the video directly
                </a>
              </p>
            </video>
          </div>

          {/* Transcript for accessibility */}
          <details className="bg-white/60 rounded-xl mb-4">
            <summary className="p-4 font-body text-sm font-semibold text-wine cursor-pointer">
              Read the video transcript
            </summary>
            <div className="px-4 pb-4">
              <p className="font-body text-sm text-ink/80 leading-relaxed">
                "Hi, I'm Matilda. Thank you for telling me what brought you here. I've always loved helping people 
                discover what they do best. Branding gives you a way to show others what you already bring to your work. 
                If you're here for design, start by thinking about the one thing you use most. It might be your homepage, 
                a social profile or the information you hand a new client. If you also asked about recommending BrandSavage, 
                you'll find the product overview and official promoter details here. And if you'd like to talk it through, 
                you're welcome to book a chat with me."
              </p>
            </div>
          </details>

          <p className="font-body text-sm text-ink/70 text-center max-w-lg mx-auto">
            BrandSavage creates custom, human-crafted branding that gives your business 
            a polished, professional presence — without losing the real you.
          </p>
        </div>

        {/* Next Steps Section */}
        <div className="bg-white/80 border border-blush/40 rounded-3xl p-8 md:p-12 mb-12">
          {isDesign && (
            <>
              <h2 className="font-display text-xl md:text-2xl font-bold text-wine text-center mb-4">
                Before we meet, tell me a little about your business and what you'd like to improve.
              </h2>
              <p className="font-body text-base text-ink/70 text-center mb-8">
                A few short answers will help me make our conversation useful for you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/brand-clarity-check" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Complete my Brand Clarity Check
                </Link>
              </div>
            </>
          )}

          {isPromoter && (
            <>
              <h2 className="font-display text-xl md:text-2xl font-bold text-wine text-center mb-4">
                Explore the promoter overview
              </h2>
              <p className="font-body text-base text-ink/70 text-center mb-8">
                See the product video, official terms and current plan.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a href="#" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Explore the Promoter Overview
                </a>
              </div>
              <p className="font-body text-xs text-ink/50 text-center mt-4">
                Promoter overview link will be configured with verified destination.
              </p>
            </>
          )}

          {isBoth && (
            <>
              <h2 className="font-display text-xl md:text-2xl font-bold text-wine text-center mb-4">
                Choose where you'd like to start.
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/brand-clarity-check" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Complete my Brand Clarity Check
                </Link>
                <a href="#" className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-wine text-wine rounded-full font-body text-sm font-semibold tracking-wide hover:bg-wine hover:text-cream transition-all duration-300">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Explore Promoter Overview
                </a>
              </div>
            </>
          )}

          {!isDesign && !isPromoter && !isBoth && (
            <>
              <h2 className="font-display text-xl md:text-2xl font-bold text-wine text-center mb-4">
                Would you like to explore your brand before we talk?
              </h2>
              <p className="font-body text-base text-ink/70 text-center mb-8">
                The Brand Clarity Check takes about three minutes and helps me prepare for our conversation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/brand-clarity-check" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-wine text-cream rounded-full font-body text-sm font-semibold tracking-wide hover:bg-ruby hover:shadow-lg hover:shadow-wine/20 transition-all duration-300">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Try the Brand Clarity Check
                </Link>
                <a href="#" className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-wine text-wine rounded-full font-body text-sm font-semibold tracking-wide hover:bg-wine hover:text-cream transition-all duration-300">
                  Explore Promoter Overview
                </a>
              </div>
            </>
          )}
        </div>

        {/* Network Marketing Disclosure */}
        <div className="bg-ivory/50 border border-sage/20 rounded-xl p-6 mb-8">
          <p className="font-body text-xs text-ink/60 text-center leading-relaxed">
            <strong>Disclosure:</strong> I'm an independent BrandSavage promoter and may earn a commission on eligible activity. 
            The optional promoter route is network marketing. Earnings are not guaranteed. 
            Please review the official compensation plan, fees and terms before making any decisions.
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

      {/* Footer */}
      <footer className="w-full border-t border-blush/30 bg-wine px-6 py-12 text-center md:px-12">
        <div className="mx-auto max-w-5xl">
          <GoldAntEmblem className="mx-auto mb-6" style={{ width: 40, height: 40 }} />
          <p className="mb-2 font-display text-lg font-semibold text-cream">
            Matilda Cole
          </p>
          <p className="mb-6 font-body text-sm text-cream/60">
            Professional Branding Introduction
          </p>
          <div className="mx-auto mb-6 h-px w-24 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
          <p className="font-body text-xs text-cream/40">
            &copy; 2026 Matilda Cole. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  )
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="w-8 h-8 text-wine" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="font-body text-wine">Loading...</p>
        </div>
      </main>
    }>
      <ThankYouContent />
    </Suspense>
  )
}
