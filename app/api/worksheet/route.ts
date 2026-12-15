import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { W1_WORKSHEET } from '@/lib/emails'

const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY || ''
const MAILGUN_DOMAIN = 'm.wereply.com'
const MAILGUN_FROM = 'Matilda Cole <matilda@m.wereply.com>'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { firstName, email, marketingOptIn } = body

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

    const trimmedEmail = email.trim().toLowerCase()
    const trimmedFirstName = firstName.trim()

    // Store worksheet request in Supabase
    const { error: insertError } = await supabase
      .from('worksheet_requests')
      .upsert({
        email: trimmedEmail,
        first_name: trimmedFirstName,
        marketing_opt_in: !!marketingOptIn,
      }, { onConflict: 'email' })

    if (insertError) {
      console.error('[WORKSHEET] store error:', insertError.message)
      throw new Error('Failed to save worksheet request')
    }

    // Send W1 email via Mailgun
    const emailResult = await sendEmail(
      trimmedEmail,
      W1_WORKSHEET.subject,
      W1_WORKSHEET.html(trimmedFirstName)
    )

    if (!emailResult.success) {
      console.error(`[WORKSHEET] email failed | email:${trimmedEmail} | error:${emailResult.error}`)
    } else {
      console.log(`[WORKSHEET] email sent | email:${trimmedEmail}`)
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Worksheet request saved.',
        emailSent: emailResult.success,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error(`[WORKSHEET] error: ${error.message}`)
    return NextResponse.json(
      { success: false, message: 'Unable to process your request. Please try again.' },
      { status: 500 }
    )
  }
}
