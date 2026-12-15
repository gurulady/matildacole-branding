import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || ''
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

export interface BrandingLead {
  id?: string
  email: string
  first_name: string
  last_name?: string
  phone?: string
  contact_preference?: string
  interest: string
  marketing_opt_in: boolean
  created_at?: string
  // Welcome email (immediate)
  welcome_sent: boolean
  welcome_sent_at?: string
  // Design sequence: D2 (+48h), D3 (+96h), D4 (+168h)
  day2_sent: boolean
  day2_sent_at?: string
  day4_sent: boolean
  day4_sent_at?: string
  // Promoter sequence: P2 (+48h), P3 (+120h)
  day5_sent: boolean
  day5_sent_at?: string
  // Both sequence: B2 (+72h)
  day3_sent: boolean
  day3_sent_at?: string
  // Legacy fields (kept for backward compatibility)
  day7_sent: boolean
  day7_sent_at?: string
  day14_sent: boolean
  day14_sent_at?: string
}

export async function storeLead(
  lead: Pick<BrandingLead, 'email' | 'first_name' | 'last_name' | 'phone' | 'contact_preference' | 'interest' | 'marketing_opt_in'>
): Promise<BrandingLead | null> {
  const { data, error } = await supabase
    .from('branding_leads')
    .upsert({
      email: lead.email,
      first_name: lead.first_name,
      last_name: lead.last_name,
      phone: lead.phone,
      contact_preference: lead.contact_preference,
      interest: lead.interest,
      marketing_opt_in: lead.marketing_opt_in,
      welcome_sent: false,
      day2_sent: false,
      day3_sent: false,
      day4_sent: false,
      day5_sent: false,
      day7_sent: false,
      day14_sent: false,
    }, { onConflict: 'email' })
    .select()
    .single()

  if (error) {
    console.error('[SUPABASE] storeLead error:', error.message)
    return null
  }

  return data
}

export async function getPendingEmails(
  hours: number, 
  field: 'welcome_sent' | 'day2_sent' | 'day3_sent' | 'day4_sent' | 'day5_sent' | 'day7_sent' | 'day14_sent'
): Promise<BrandingLead[]> {
  const now = new Date()
  const cutoff = new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('branding_leads')
    .select('*')
    .eq(field, false)
    .lt('created_at', cutoff)

  if (error) {
    console.error('[SUPABASE] getPending error:', error.message)
    return []
  }

  return data || []
}

export async function markEmailSent(
  email: string, 
  field: 'welcome_sent' | 'day2_sent' | 'day3_sent' | 'day4_sent' | 'day5_sent' | 'day7_sent' | 'day14_sent'
): Promise<void> {
  const update: any = { [field]: true }
  update[`${field.replace('_sent', '_sent_at')}`] = new Date().toISOString()

  const { error } = await supabase
    .from('branding_leads')
    .update(update)
    .eq('email', email)

  if (error) {
    console.error('[SUPABASE] markSent error:', error.message)
  }
}

/* ─── Worksheet requests ─── */

export interface WorksheetRequest {
  id?: string
  email: string
  first_name: string
  marketing_opt_in: boolean
  created_at?: string
}

export async function storeWorksheetRequest(
  request: Pick<WorksheetRequest, 'email' | 'first_name' | 'marketing_opt_in'>
): Promise<WorksheetRequest | null> {
  const { data, error } = await supabase
    .from('worksheet_requests')
    .upsert({
      email: request.email,
      first_name: request.first_name,
      marketing_opt_in: request.marketing_opt_in,
    }, { onConflict: 'email' })
    .select()
    .single()

  if (error) {
    console.error('[SUPABASE] storeWorksheetRequest error:', error.message)
    return null
  }

  return data
}
