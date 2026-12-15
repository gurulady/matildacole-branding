import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const MAX_RETRIES = 3
const RETRY_DELAY_MS = 1000

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

interface ClarityCheckPayload {
  businessName: string
  audienceOffer: string
  publicPresence?: string
  clarityGap?: string
  clientLanguage?: string
  firstPriority: string
  timing?: string
  conversationGoal?: string
  leadEmail?: string | null
  email?: string | null
}

export async function POST(request: NextRequest) {
  let retryCount = 0

  while (retryCount < MAX_RETRIES) {
    try {
      const body = await request.json()

      const {
        businessName,
        audienceOffer,
        publicPresence,
        clarityGap,
        clientLanguage,
        firstPriority,
        timing,
        conversationGoal,
        leadEmail,
        email,
      }: ClarityCheckPayload = body

      // Validate required fields
      if (!businessName?.trim()) {
        return NextResponse.json(
          { success: false, message: 'Business name is required.' },
          { status: 400 }
        )
      }
      if (!audienceOffer?.trim()) {
        return NextResponse.json(
          { success: false, message: 'Please describe who you help and what you help them with.' },
          { status: 400 }
        )
      }
      if (!firstPriority) {
        return NextResponse.json(
          { success: false, message: 'Please select what you would most like to work on first.' },
          { status: 400 }
        )
      }

      // Try to find the lead by email if provided
      let leadId: string | null = null
      let designScore = 0

      const lookupEmail = leadEmail || email
      if (lookupEmail) {
        const { data: lead, error: leadError } = await supabase
          .from('branding_leads')
          .select('id, design_score, interest')
          .eq('email', lookupEmail.toLowerCase().trim())
          .single()

        if (!leadError && lead) {
          leadId = lead.id
          designScore = (lead.design_score || 0) + 3 // Base +3 for completing clarity check
          // Add timing bonus to score
          if (timing === 'This month') designScore += 2
          else if (timing === 'Next 1–3 months') designScore += 1
        }
      }

      // Save the intake
      const { data: intake, error: intakeError } = await supabase
        .from('brand_intakes')
        .upsert({
          lead_id: leadId,
          business_name: businessName.trim(),
          audience_offer: audienceOffer.trim(),
          public_presence: publicPresence?.trim() || null,
          clarity_gap: clarityGap?.trim() || null,
          client_language: clientLanguage?.trim() || null,
          first_priority: firstPriority,
          timing: timing || null,
          conversation_goal: conversationGoal?.trim() || null,
          completed: true,
        }, {
          onConflict: 'lead_id',
        })
        .select()
        .single()

      if (intakeError) {
        console.error('[CLARITY-CHECK] intake save error:', intakeError.message)
        throw new Error('Failed to save clarity check')
      }

      // Update lead score and stage if we found the lead
      if (leadId) {
        const { error: updateError } = await supabase
          .from('branding_leads')
          .update({
            design_score: designScore,
            design_stage: 'clarity_check_completed',
            updated_at: new Date().toISOString(),
          })
          .eq('id', leadId)

        if (updateError) {
          console.error('[CLARITY-CHECK] score update error:', updateError.message)
        }
      }

      console.log('[CLARITY-CHECK] success | intake:', intake.id, '| lead:', leadId, '| score:', designScore)

      return NextResponse.json(
        {
          success: true,
          message: 'Clarity check saved.',
          intakeId: intake.id,
          leadId,
          designScore,
        },
        { status: 200 }
      )
    } catch (error: any) {
      retryCount++
      console.error(`[CLARITY-CHECK] attempt ${retryCount} failed:`, error.message)

      if (retryCount >= MAX_RETRIES) {
        return NextResponse.json(
          { success: false, message: 'Unable to save your answers. Please try again.' },
          { status: 500 }
        )
      }

      await sleep(RETRY_DELAY_MS * retryCount)
    }
  }

  return NextResponse.json(
    { success: false, message: 'Unable to save your answers. Please try again.' },
    { status: 500 }
  )
}
