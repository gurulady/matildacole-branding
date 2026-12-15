import { NextRequest, NextResponse } from 'next/server'
import { getEmailSequence } from '@/lib/emails'
import { storeLead } from '@/lib/supabase'

const GC_API_KEY = process.env.GC_API_KEY || '823053a423f8ede11e6ff137460dc2092521bafa681f27906413da5b25ced1bc'
const GC_BASE_URL = 'https://api.globalcontrol.io/api/ai'

// Tag mapping based on interest selection
const TAG_IDS: Record<string, string> = {
  "I'd like branding for my business": '6b0ea933c684bedbd2794f5d',
  "I'd like to understand the business opportunity": '6b0ea947dba01c6e34020019',
  "I'm interested in both": '6b0ea947c684bedbd2794f7f',
  "Just exploring": '6b0ea947c684bedbd2794f7f', // Reuse "both" tag or assign generic
}
const DEFAULT_TAG_ID = '6b02d37840f3f1813044e8f9' // Savage Invites fallback

// Mailgun API — direct email delivery
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY || ''
const MAILGUN_DOMAIN = 'm.wereply.com'
const MAILGUN_FROM = 'Matilda Cole <matilda@m.wereply.com>'

const MAX_RETRIES = 3
const RETRY_DELAY_MS = 1000

interface LeadPayload {
  firstName: string
  lastName?: string
  email: string
  phone?: string
  contactPreference?: string
  interest: string
  consent: boolean
  marketingOptIn?: boolean
  source?: string
  campaign?: string
  landingPath?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
  utmTerm?: string
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function sendEmail(
  toEmail: string,
  subject: string,
  html: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const params = new URLSearchParams()
    params.append('from', MAILGUN_FROM)
    params.append('to', toEmail)
    params.append('subject', subject)
    params.append('html', html)

    const auth = Buffer.from(`api:${MAILGUN_API_KEY}`).toString('base64')

    const res = await fetch(`https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => 'unknown')
      return { success: false, error: `Mailgun ${res.status}: ${errText}` }
    }

    return { success: true }
  } catch (ex: any) {
    return { success: false, error: ex.message }
  }
}

async function upsertContactToGCC(
  email: string,
  firstName: string,
  lastName: string,
  phone: string
): Promise<string | undefined> {
  const payload: any = { email: email.toLowerCase().trim(), firstName: firstName.trim() }
  if (lastName?.trim()) payload.lastName = lastName.trim()
  if (phone?.trim()) payload.phone = phone.trim()

  const res = await fetch(`${GC_BASE_URL}/contacts`, {
    method: 'POST',
    headers: {
      'X-API-KEY': GC_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok && res.status !== 409) {
    throw new Error(`Contact upsert failed: ${res.status}`)
  }

  const data = await res.json()
  return data.data?.contact?._id || data.data?.contact?.id
}

export async function POST(request: NextRequest) {
  let retryCount = 0

  while (retryCount < MAX_RETRIES) {
    try {
      const body = await request.json()

      const {
        firstName,
        lastName,
        email,
        phone,
        contactPreference,
        interest,
        consent,
        marketingOptIn,
        source,
        campaign,
        landingPath,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
      }: LeadPayload = body

      if (!firstName || firstName.trim().length < 2) {
        return NextResponse.json(
          { success: false, message: 'First name is required (minimum 2 characters).' },
          { status: 400 }
        )
      }
      if (!email || !isValidEmail(email.trim())) {
        return NextResponse.json(
          { success: false, message: 'A valid email address is required.' },
          { status: 400 }
        )
      }
      const phoneCleaned = phone?.trim().replace(/[\s\-().]/g, '') || ''
      if (phone?.trim() && !/^\+?[1-9]\d{6,14}$/.test(phoneCleaned)) {
        return NextResponse.json(
          { success: false, message: 'Please enter a valid telephone number, including your country code.' },
          { status: 400 }
        )
      }
      if (!interest) {
        return NextResponse.json(
          { success: false, message: 'Please select your primary interest.' },
          { status: 400 }
        )
      }
      if (!consent) {
        return NextResponse.json(
          { success: false, message: 'You must agree to the privacy policy to continue.' },
          { status: 400 }
        )
      }

      const trimmedEmail = email.trim().toLowerCase()
      const trimmedFirstName = firstName.trim()
      const trimmedLastName = lastName?.trim() || ''
      const trimmedPhone = phone?.trim() || ''

      // Step 1: Create / upsert contact in GCC
      const contactId = await upsertContactToGCC(
        trimmedEmail,
        trimmedFirstName,
        trimmedLastName,
        trimmedPhone
      )
      if (!contactId) {
        throw new Error('Failed to create or update contact')
      }

      // Step 2: Fire interest-specific tag (plus default Savage Invites)
      const interestTagId = TAG_IDS[interest] || DEFAULT_TAG_ID
      const tagsToFire = [DEFAULT_TAG_ID, interestTagId].filter((v, i, a) => a.indexOf(v) === i) // dedupe
      
      let tagFireResult = 'unknown'
      for (const tagId of tagsToFire) {
        try {
          const tagRes = await fetch(
            `${GC_BASE_URL}/tags/fire-tag/${tagId}`,
            {
              method: 'POST',
              headers: {
                'X-API-KEY': GC_API_KEY,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ email: trimmedEmail }),
            }
          )
          tagFireResult = `${tagRes.status}`
          if (!tagRes.ok) {
            const tagErr = await tagRes.text().catch(() => 'unknown error')
            console.error(`[BRANDING-LEAD] tag fire failed | tag:${tagId} | status:${tagRes.status} | error:${tagErr}`)
          } else {
            console.log(`[BRANDING-LEAD] tag fired | tag:${tagId} | status:${tagRes.status}`)
          }
        } catch (tagEx: any) {
          tagFireResult = `exception: ${tagEx.message}`
          console.error(`[BRANDING-LEAD] tag fire exception | tag:${tagId} | contact:${contactId} | error:${tagEx.message}`)
        }
      }

      // Step 3: Restore contact fields after tag firing (GCC workflow wipes them)
      try {
        await upsertContactToGCC(
          trimmedEmail,
          trimmedFirstName,
          trimmedLastName,
          trimmedPhone
        )
      } catch {
        // Best-effort restore
      }

      // Step 4: Send interest-specific welcome email via Mailgun
      const sequence = getEmailSequence(interest)
      const emailResult = await sendEmail(
        trimmedEmail,
        sequence.welcome.subject,
        sequence.welcome.html(trimmedFirstName)
      )
      if (!emailResult.success) {
        console.error(`[BRANDING-LEAD] email failed | contact:${contactId} | error:${emailResult.error}`)
      } else {
        console.log(`[BRANDING-LEAD] email sent | contact:${contactId}`)
      }

      // Step 5: Store lead in Supabase for follow-up automation
      await storeLead({
        email: trimmedEmail,
        first_name: trimmedFirstName,
        last_name: trimmedLastName,
        phone: trimmedPhone,
        contact_preference: contactPreference || 'Email',
        interest,
        marketing_opt_in: !!marketingOptIn,
      })

      // Secure log: no PII, only metadata
      console.log(
        `[BRANDING-LEAD] success | contact:${contactId} | tag:${tagFireResult} | email:${emailResult.success ? 'ok' : 'failed'} | source:${source || 'matildacole_branding'} | ` +
        `campaign:${campaign || 'savage_invites'} | interest:${interest} | marketing:${!!marketingOptIn} | ` +
        `landing:${landingPath || '/branding'} | utm:${utmSource || 'direct'}/${utmMedium || 'none'}/${utmCampaign || 'none'}`
      )

      return NextResponse.json(
        {
          success: true,
          message: 'Registration successful.',
          contactId,
          firstName: trimmedFirstName,
          email: trimmedEmail, // Used for session linking to clarity check
          emailSent: emailResult.success,
        },
        { status: 200 }
      )
    } catch (error: any) {
      retryCount++
      console.error(`Branding lead attempt ${retryCount} failed: ${error.message}`)

      if (retryCount >= MAX_RETRIES) {
        return NextResponse.json(
          { success: false, message: 'Unable to process your registration. Please try again.' },
          { status: 500 }
        )
      }

      await sleep(RETRY_DELAY_MS * retryCount)
    }
  }

  return NextResponse.json(
    { success: false, message: 'Unable to process your registration. Please try again.' },
    { status: 500 }
  )
}
