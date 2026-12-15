-- Brand Blueprint Migration — 2 December 2026
-- Run in Supabase SQL Editor for celestra-leads project

-- ============================================
-- 1. branding_leads: add scoring and stage fields
-- ============================================
ALTER TABLE branding_leads
ADD COLUMN IF NOT EXISTS design_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS promoter_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS design_stage TEXT DEFAULT 'enquiry',
ADD COLUMN IF NOT EXISTS promoter_stage TEXT DEFAULT 'enquiry',
ADD COLUMN IF NOT EXISTS next_action TEXT,
ADD COLUMN IF NOT EXISTS manual_pause BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Update design_stage values: enquiry, clarity_check, booking_pending, booked, attended, purchased, onboarded
-- Update promoter_stage values: enquiry, overview, booking_pending, booked, attended, registered, onboarded

-- ============================================
-- 2. brand_intakes: clarity check answers
-- ============================================
CREATE TABLE IF NOT EXISTS brand_intakes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    lead_id UUID REFERENCES branding_leads(id) ON DELETE CASCADE,
    
    -- Answers
    business_name TEXT,
    audience_offer TEXT NOT NULL,
    public_presence TEXT,
    clarity_gap TEXT,
    client_language TEXT,
    first_priority TEXT CHECK (first_priority IN (
        'Message or bio',
        'Logo or visual identity',
        'Website branding',
        'Social graphics',
        'Print or signage',
        'Other',
        'Help me decide'
    )),
    timing TEXT CHECK (timing IN ('This month', 'Next 1–3 months', 'Exploring for later', 'Unsure')),
    conversation_goal TEXT,
    
    -- Tracking
    completed BOOLEAN DEFAULT FALSE,
    form_version TEXT DEFAULT 'v1'
);

CREATE INDEX IF NOT EXISTS idx_brand_intakes_lead_id ON brand_intakes(lead_id);

COMMENT ON TABLE brand_intakes IS 'Stores Brand Clarity Check answers for design leads';

-- ============================================
-- 3. bookings: private calls and Zoom registrations
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    lead_id UUID REFERENCES branding_leads(id) ON DELETE CASCADE,
    
    -- Booking details
    route TEXT CHECK (route IN ('design', 'promoter')),
    type TEXT CHECK (type IN ('private', 'group')),
    provider TEXT,
    provider_event_id TEXT,
    utc_start TIMESTAMP WITH TIME ZONE,
    iana_zone TEXT,
    meeting_link TEXT,
    
    -- Status tracking
    status TEXT CHECK (status IN ('registered', 'confirmed', 'rescheduled', 'cancelled', 'attended', 'no_show')),
    verification_source TEXT,
    
    UNIQUE(provider, provider_event_id)
);

CREATE INDEX IF NOT EXISTS idx_bookings_lead_id ON bookings(lead_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

COMMENT ON TABLE bookings IS 'Tracks private calls and Zoom registrations';

-- ============================================
-- 4. enrolments: verified purchases and registrations
-- ============================================
CREATE TABLE IF NOT EXISTS enrolments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    lead_id UUID REFERENCES branding_leads(id) ON DELETE CASCADE,
    
    -- Enrolment details
    route TEXT CHECK (route IN ('design', 'promoter')),
    status TEXT CHECK (status IN ('pending', 'confirmed', 'cancelled')),
    confirmation_reference TEXT,
    verification_source TEXT,
    verified_by TEXT,
    checkout_requested_at TIMESTAMP WITH TIME ZONE,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    onboarding_status TEXT DEFAULT 'pending',
    
    UNIQUE(lead_id, route, confirmation_reference)
);

CREATE INDEX IF NOT EXISTS idx_enrolments_lead_id ON enrolments(lead_id);

COMMENT ON TABLE enrolments IS 'Tracks verified design purchases and promoter registrations';

-- ============================================
-- 5. consent_events: permission history
-- ============================================
CREATE TABLE IF NOT EXISTS consent_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    lead_id UUID REFERENCES branding_leads(id) ON DELETE CASCADE,
    
    -- Consent details
    purpose TEXT NOT NULL,
    granted BOOLEAN NOT NULL,
    source TEXT,
    form_version TEXT,
    actor TEXT DEFAULT 'system'
);

CREATE INDEX IF NOT EXISTS idx_consent_events_lead_id ON consent_events(lead_id);

COMMENT ON TABLE consent_events IS 'Tracks contact and marketing consent history';

-- ============================================
-- 6. outbox: event-driven dispatch queue
-- ============================================
CREATE TABLE IF NOT EXISTS outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Event details
    lead_id UUID REFERENCES branding_leads(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    source_id TEXT,
    idempotency_key TEXT UNIQUE NOT NULL,
    
    -- Dispatch details
    destination TEXT NOT NULL,
    template_version TEXT,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'cancelled')),
    attempt_count INTEGER DEFAULT 0,
    provider_message_id TEXT,
    failure_code TEXT,
    
    -- Timing
    processed_at TIMESTAMP WITH TIME ZONE,
    last_attempt_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_outbox_status ON outbox(status);
CREATE INDEX IF NOT EXISTS idx_outbox_scheduled ON outbox(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_outbox_lead_id ON outbox(lead_id);

COMMENT ON TABLE outbox IS 'Event-driven dispatch queue for emails, tags, and notifications';

-- ============================================
-- 7. Security: RLS policies for new tables
-- ============================================
ALTER TABLE brand_intakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrolments ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbox ENABLE ROW LEVEL SECURITY;

-- Service role has full access
CREATE POLICY "Service role access on brand_intakes"
    ON brand_intakes FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role access on bookings"
    ON bookings FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role access on enrolments"
    ON enrolments FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role access on consent_events"
    ON consent_events FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role access on outbox"
    ON outbox FOR ALL TO service_role USING (true) WITH CHECK (true);

-- No anonymous reads on operational tables
CREATE POLICY "Deny anonymous reads on brand_intakes"
    ON brand_intakes FOR SELECT TO anon USING (false);

CREATE POLICY "Deny anonymous reads on bookings"
    ON bookings FOR SELECT TO anon USING (false);

CREATE POLICY "Deny anonymous reads on enrolments"
    ON enrolments FOR SELECT TO anon USING (false);

CREATE POLICY "Deny anonymous reads on consent_events"
    ON consent_events FOR SELECT TO anon USING (false);

CREATE POLICY "Deny anonymous reads on outbox"
    ON outbox FOR SELECT TO anon USING (false);

-- ============================================
-- Verification
-- ============================================
SELECT 'Brand Blueprint migration complete' as status;
