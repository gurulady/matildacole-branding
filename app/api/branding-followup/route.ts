import { NextRequest, NextResponse } from 'next/server'
import { getEmailSequence } from '@/lib/emails'
import { getPendingEmails, markEmailSent } from '@/lib/supabase'

// Mailgun API
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY || ''
const MAILGUN_DOMAIN = 'm.wereply.com'
const MAILGUN_FROM = 'Matilda Cole <matilda@m.wereply.com>'

const CRON_SECRET = process.env.CRON_SECRET || 'branding-cron-2026'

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

// Playbook timing:
// Design: D1 (immediate/welcome), D2 (+48h), D3 (+96h), D4 (+168h)
// Promoter: P1 (immediate/welcome), P2 (+48h), P3 (+120h)
// Both: B1 (immediate/welcome), B2 (+72h)

const FOLLOW_UP_STAGES = [
  // Design sequence (D2, D3, D4)
  { field: 'day2_sent' as const, hours: 48, templateKey: 'day2' as const, name: 'D2', interests: ["I'd like branding for my business"] },
  { field: 'day4_sent' as const, hours: 96, templateKey: 'day4' as const, name: 'D3', interests: ["I'd like branding for my business"] },
  { field: 'day7_sent' as const, hours: 168, templateKey: 'day7' as const, name: 'D4', interests: ["I'd like branding for my business"] },
  
  // Promoter sequence (P2, P3)
  { field: 'day2_sent' as const, hours: 48, templateKey: 'day2' as const, name: 'P2', interests: ["I'd like to understand the business opportunity"] },
  { field: 'day5_sent' as const, hours: 120, templateKey: 'day5' as const, name: 'P3', interests: ["I'd like to understand the business opportunity"] },
  
  // Both sequence (B2)
  { field: 'day3_sent' as const, hours: 72, templateKey: 'day3' as const, name: 'B2', interests: ["I'm interested in both"] },
]

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('x-cron-secret')
  const body = await request.json().catch(() => ({}))
  const isManual = body.manual === true

  if (!isManual && authHeader !== CRON_SECRET) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401 }
    )
  }

  const results: { job: string; sent: number; failed: number; errors: string[] }[] = []

  for (const stage of FOLLOW_UP_STAGES) {
    let sent = 0
    let failed = 0
    const errors: string[] = []

    const leads = await getPendingEmails(stage.hours, stage.field)

    // Filter leads by interest for this stage
    const matchingLeads = leads.filter(lead => 
      stage.interests.includes(lead.interest || '')
    )

    for (const lead of matchingLeads) {
      const sequence = getEmailSequence(lead.interest || '')
      const template = sequence[stage.templateKey as keyof typeof sequence]
      
      if (!template) {
        console.error(`[FOLLOWUP] No template for ${lead.interest} / ${stage.templateKey}`)
        continue
      }

      const result = await sendEmail(
        lead.email,
        template.subject,
        template.html(lead.first_name)
      )

      if (result.success) {
        await markEmailSent(lead.email, stage.field)
        sent++
      } else {
        failed++
        errors.push(`${lead.email}: ${result.error}`)
        console.error(`[FOLLOWUP] ${stage.name} failed for ${lead.email}: ${result.error}`)
      }
    }

    results.push({ job: stage.name, sent, failed, errors: errors.slice(0, 5) })
    console.log(`[FOLLOWUP] ${stage.name}: ${sent} sent, ${failed} failed`)
  }

  return NextResponse.json({
    success: true,
    timestamp: new Date().toISOString(),
    results,
  })
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('x-cron-secret')
  if (authHeader !== CRON_SECRET) {
    return NextResponse.json({ status: 'ok', message: 'Follow-up service active' })
  }

  const counts: Record<string, number> = {}
  const stages = [
    { field: 'day2_sent' as const, hours: 48, name: 'Day 2' },
    { field: 'day3_sent' as const, hours: 72, name: 'Day 3' },
    { field: 'day4_sent' as const, hours: 96, name: 'Day 4' },
    { field: 'day5_sent' as const, hours: 120, name: 'Day 5' },
    { field: 'day7_sent' as const, hours: 168, name: 'Day 7' },
  ]

  for (const stage of stages) {
    const leads = await getPendingEmails(stage.hours, stage.field)
    counts[stage.name] = leads.length
  }

  return NextResponse.json({
    status: 'ok',
    pending: counts,
    timestamp: new Date().toISOString(),
  })
}
