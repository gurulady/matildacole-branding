-- Client Journey & Automation Blueprint — Phase 1-3 Migration
-- 2 December 2026
-- Run in Supabase SQL Editor for celestra-leads project

-- ============================================
-- 1. branding_leads: add contact_preference
-- ============================================
ALTER TABLE branding_leads
ADD COLUMN IF NOT EXISTS contact_preference TEXT DEFAULT 'Email';

COMMENT ON COLUMN branding_leads.contact_preference IS 'Preferred contact method: Email, WhatsApp, Telegram, Phone call';

-- Ensure design_stage allows all blueprint values
ALTER TABLE branding_leads
DROP CONSTRAINT IF EXISTS branding_leads_design_stage_check;

ALTER TABLE branding_leads
ADD CONSTRAINT branding_leads_design_stage_check
CHECK (design_stage IN (
  'enquiry',
  'clarity_check',
  'clarity_check_completed',
  'booking_pending',
  'booked',
  'attended',
  'purchased',
  'onboarded'
));

-- Ensure promoter_stage allows all blueprint values
ALTER TABLE branding_leads
DROP CONSTRAINT IF EXISTS branding_leads_promoter_stage_check;

ALTER TABLE branding_leads
ADD CONSTRAINT branding_leads_promoter_stage_check
CHECK (promoter_stage IN (
  'enquiry',
  'overview',
  'booking_pending',
  'booked',
  'attended',
  'registered',
  'onboarded'
));

-- ============================================
-- 2. worksheet_requests: new table
-- ============================================
CREATE TABLE IF NOT EXISTS worksheet_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    email TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    marketing_opt_in BOOLEAN DEFAULT FALSE,
    worksheet_sent BOOLEAN DEFAULT FALSE,
    worksheet_sent_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_worksheet_requests_email ON worksheet_requests(email);

COMMENT ON TABLE worksheet_requests IS 'Stores Brand Clarity Check worksheet opt-in requests';

-- RLS for worksheet_requests
ALTER TABLE worksheet_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role access on worksheet_requests"
    ON worksheet_requests FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Deny anonymous reads on worksheet_requests"
    ON worksheet_requests FOR SELECT TO anon USING (false);

-- ============================================
-- Verification
-- ============================================
SELECT 'Phase 1-3 migration complete' as status;
