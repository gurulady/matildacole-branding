// BrandSavage Attraction Marketing Playbook — Complete Email Templates
// Matilda Cole · Campaign copy · December 2026
// Every email written to also work as plain text

export interface EmailTemplate {
  subject: string
  preview?: string
  html: (firstName: string) => string
}

const brandStyles = `
body{margin:0;padding:0;background:#fff9f4;font-family:Georgia,serif;color:#32222a}
.container{max-width:600px;margin:0 auto;padding:40px 24px}
.header{text-align:center;margin-bottom:32px}
.header h1{color:#5c1535;font-size:28px;margin:0 0 8px}
.header p{color:#c6a15b;font-size:14px;letter-spacing:0.1em;text-transform:uppercase;margin:0}
.preview-text{display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden}
.content{background:#fffdfb;border:1px solid #ead9dc;border-top:4px solid #c6a15b;border-radius:12px;padding:32px}
.content p{line-height:1.7;margin:0 0 16px;font-size:16px}
.cta{text-align:center;margin:32px 0}
.cta a{display:inline-block;background:#5c1535;color:#fff9f4;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600}
.disclosure{background:#f5f5f5;padding:16px;border-radius:8px;margin:20px 0;font-size:13px;color:#666}
.footer{text-align:center;margin-top:32px;padding-top:24px;border-top:1px solid #ead9dc}
.footer p{color:#888;font-size:13px;margin:4px 0}
`;

// ═══════════════════════════════════════
// DESIGN ENQUIRIES (D1–D4)
// Trigger: D1 immediate, D2 +2 days, D3 +4 days, D4 +7 days
// Exit: reply, booking, purchase, changed interest
// ═══════════════════════════════════════

export const D1_DESIGN_WELCOME: EmailTemplate = {
  subject: "Your BrandSavage design details",
  preview: "See how a human designer can help with your next project.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">See how a human designer can help with your next project.</span>
  <div class="header"><p>Matilda Cole · Professional Branding</p><h1>Welcome</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>Thanks for asking about branding. BrandSavage's human designers can help with logos, social graphics and marketing materials.</p>
    <p>The short overview explains the design credit system and what you'll need for a brief.</p>
    <div class="cta"><a href="https://branding.matildacole.com">Watch the Design Overview</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible purchases through my link.</p>
    </div>
  </div>
  <div class="footer">
    <p>You received this because you enquired about professional branding on matildacole.com</p>
    <p>Questions? Reply to this email or contact collabswithmatildacole@gmail.com</p>
  </div>
</div>
</body></html>`,
}

export const D2_DESIGN: EmailTemplate = {
  subject: "What should you change first?",
  preview: "One example to help you decide.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">One example to help you decide.</span>
  <div class="header"><h1>What to Change First</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>Imagine a consultant gets nearly all their enquiries from LinkedIn. I'd check their headline and banner before ordering stationery.</p>
    <p>Think about where a new client first notices you. <strong>Reply with the one place people usually find you.</strong></p>
    <p>Matilda</p>
  </div>
  <div class="footer"><p>You received this because you enquired about professional branding on matildacole.com</p></div>
</div>
</body></html>`,
}

export const D3_DESIGN: EmailTemplate = {
  subject: "A simple way to choose design credits",
  preview: "Work out what to brief and price first.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Work out what to brief and price first.</span>
  <div class="header"><h1>Choose Design Credits</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>I start with a list of what you'll actually use. One design might be plenty. If you need a coordinated set of assets, add up the credit cost of each item and compare that total with the current packs.</p>
    <p>The pricing page explains the credit system and lists pricing in USD.</p>
    <div class="cta"><a href="https://branding.matildacole.com">See Current BrandSavage Pricing</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible purchases through my link.</p>
    </div>
  </div>
  <div class="footer"><p>You received this because you enquired about professional branding on matildacole.com</p></div>
</div>
</body></html>`,
}

export const D4_DESIGN: EmailTemplate = {
  subject: "Want a hand with your first brief?",
  preview: "One project is enough to get started.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">One project is enough to get started.</span>
  <div class="header"><h1>Book a Branding Chat</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>If your branding is still on your list, bring one piece you want to improve. We can spend 15 minutes working out where it appears, what it needs to do and how to brief it.</p>
    <div class="cta"><a href="#">Book a Branding Chat</a></div>
    <p>If now's busy, keep the worksheet for later.</p>
    <p>Matilda</p>
  </div>
  <div class="footer"><p>You received this because you enquired about professional branding on matildacole.com</p></div>
</div>
</body></html>`,
}

// ═══════════════════════════════════════
// PROMOTER ENQUIRIES (P1–P3)
// Trigger: P1 immediate, P2 +2 days, P3 +5 days
// Exit: reply, booking, approved signup, interest switch
// ═══════════════════════════════════════

export const P1_PROMOTER_WELCOME: EmailTemplate = {
  subject: "The BrandSavage promoter details you asked for",
  preview: "See the design service and the official plan.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">See the design service and the official plan.</span>
  <div class="header"><p>Matilda Cole · BrandSavage</p><h1>Welcome</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>I'd start with the product so you can decide whether it's something you'd feel comfortable recommending.</p>
    <p>I've put the product video, compensation overview, current written plan and relevant disclosures together.</p>
    <div class="cta"><a href="https://branding.matildacole.com">Explore the Promoter Overview</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible activity. Earnings are not guaranteed.</p>
    </div>
  </div>
  <div class="footer">
    <p>You received this because you enquired about BrandSavage on matildacole.com</p>
    <p>Questions? Reply to this email or contact collabswithmatildacole@gmail.com</p>
  </div>
</div>
</body></html>`,
}

export const P2_PROMOTER: EmailTemplate = {
  subject: "Buying design or becoming a promoter?",
  preview: "Two different decisions, explained simply.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Two different decisions, explained simply.</span>
  <div class="header"><h1>Two Different Paths</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>A design customer buys credits to use on their own projects. A promoter can recommend the service under the BrandSavage network-marketing plan.</p>
    <p>Check the current fee and qualification terms before you choose. The official plan explains how personal sales volume and team qualifications apply.</p>
    <div class="cta"><a href="#">Read the Current Plan</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible activity. Earnings are not guaranteed.</p>
    </div>
  </div>
  <div class="footer"><p>You received this because you enquired about BrandSavage on matildacole.com</p></div>
</div>
</body></html>`,
}

export const P3_PROMOTER: EmailTemplate = {
  subject: "Want to talk it through together?",
  preview: "Bring your questions about the product or promoter role.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Bring your questions about the product or promoter role.</span>
  <div class="header"><h1>Let's Talk</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>If you're curious what the work would look like for you, bring one type of client you already understand and one question about the plan.</p>
    <div class="cta"><a href="#">Choose a Call or Zoom</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible activity. Earnings are not guaranteed.</p>
    </div>
  </div>
  <div class="footer"><p>You received this because you enquired about BrandSavage on matildacole.com</p></div>
</div>
</body></html>`,
}

// ═══════════════════════════════════════
// BOTH INTERESTS (B1–B2)
// Trigger: B1 immediate, B2 +3 days
// Exit: explicit choice, then send only D or P series
// ═══════════════════════════════════════

export const B1_BOTH_WELCOME: EmailTemplate = {
  subject: "Two ways to explore BrandSavage",
  preview: "Start with the part that matters most today.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Start with the part that matters most today.</span>
  <div class="header"><p>Matilda Cole · BrandSavage</p><h1>Welcome</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>You asked about design for your own business and how the promoter option works.</p>
    <p>I've put the design video and official promoter information together on one page.</p>
    <div class="cta"><a href="https://branding.matildacole.com">Explore Both Options</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible activity. Earnings are not guaranteed.</p>
    </div>
  </div>
  <div class="footer">
    <p>You received this because you enquired about BrandSavage on matildacole.com</p>
    <p>Questions? Reply to this email or contact collabswithmatildacole@gmail.com</p>
  </div>
</div>
</body></html>`,
}

export const B2_BOTH: EmailTemplate = {
  subject: "What would you put in the brief?",
  preview: "Start with one practical example.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Start with one practical example.</span>
  <div class="header"><h1>Design or Promote?</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>Picture a café changing its takeaway packaging and social launch graphics. The design brief should explain what customers already recognise and what has changed.</p>
    <p>If you were helping the café, would you be more interested in scoping the creative work or learning how a referral works?</p>
    <div class="cta"><a href="#">Choose Where to Start</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible activity. Earnings are not guaranteed.</p>
    </div>
  </div>
  <div class="footer"><p>You received this because you enquired about BrandSavage on matildacole.com</p></div>
</div>
</body></html>`,
}

// ═══════════════════════════════════════
// WORKSHEET NURTURE (W1–W3)
// Trigger: W1 immediate, W2 +2 days, W3 +5 days
// Requires marketing opt-in
// ═══════════════════════════════════════

export const W1_WORKSHEET: EmailTemplate = {
  subject: "Here's your 10-Minute Brand Clarity Check",
  preview: "Start with the words your clients already use.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Start with the words your clients already use.</span>
  <div class="header"><h1>Your Free Check</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>Here's the worksheet you asked for. Open your profile or homepage before you start. When you get to the client-feedback question, choose something people say more than once. That's often where the clearest language is hiding.</p>
    <div class="cta"><a href="#">Download Your Check</a></div>
    <p>Matilda</p>
  </div>
  <div class="footer"><p>You received this because you requested the Brand Clarity Check on matildacole.com</p></div>
</div>
</body></html>`,
}

export const W2_WORKSHEET: EmailTemplate = {
  subject: "What do clients always come back for?",
  preview: "Borrow the words your clients use.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Borrow the words your clients use.</span>
  <div class="header"><h1>Client Language</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>Try this today. Pull up one review or thank-you message and underline the bit that describes what changed for that person. If three people mention the same thing, you might have found the beginning of a much clearer bio.</p>
    <p><strong>Reply with one phrase that surprised you.</strong></p>
    <p>Matilda</p>
  </div>
  <div class="footer"><p>You received this because you requested the Brand Clarity Check on matildacole.com</p></div>
</div>
</body></html>`,
}

export const W3_WORKSHEET: EmailTemplate = {
  subject: "Give one part of your brand a job",
  preview: "Pick the piece your clients see first.",
  html: (firstName: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${brandStyles}</style></head>
<body>
<div class="container">
  <span class="preview-text">Pick the piece your clients see first.</span>
  <div class="header"><h1>One Piece at a Time</h1></div>
  <div class="content">
    <p>Hi ${firstName},</p>
    <p>If most people discover you on Instagram, look at the bio and first three pinned posts. Can they see what you do and where to begin?</p>
    <p>Once the message is clear, choose the one design that would help it travel further. If you'd like me to show you what professional design support looks like, see the design options.</p>
    <div class="cta"><a href="#">See Design Options</a></div>
    <p>Matilda</p>
    <div class="disclosure">
      <p>I'm an independent BrandSavage promoter and may earn a commission on eligible purchases through my link.</p>
    </div>
  </div>
  <div class="footer"><p>You received this because you requested the Brand Clarity Check on matildacole.com</p></div>
</div>
</body></html>`,
}

// ═══════════════════════════════════════
// HELPER: Get email sequence by interest
// ═══════════════════════════════════════

export function getEmailSequence(interest: string) {
  switch (interest) {
    case "I'd like branding for my business":
      return {
        welcome: D1_DESIGN_WELCOME,
        day2: D2_DESIGN,
        day4: D3_DESIGN,
        day7: D4_DESIGN,
      }
    case "I'd like to understand the business opportunity":
      return {
        welcome: P1_PROMOTER_WELCOME,
        day2: P2_PROMOTER,
        day5: P3_PROMOTER,
      }
    case "I'm interested in both":
      return {
        welcome: B1_BOTH_WELCOME,
        day3: B2_BOTH,
      }
    case "Just exploring":
      return {
        welcome: B1_BOTH_WELCOME,
        day3: B2_BOTH,
      }
    default:
      return {
        welcome: D1_DESIGN_WELCOME,
        day2: D2_DESIGN,
        day4: D3_DESIGN,
        day7: D4_DESIGN,
      }
  }
}

// ═══════════════════════════════════════
// LEGACY NAMES (for backward compatibility)
// ═══════════════════════════════════════

export const WELCOME_EMAIL = D1_DESIGN_WELCOME
export const DAY3_EMAIL = D2_DESIGN
export const DAY7_EMAIL = D3_DESIGN
export const DAY14_EMAIL = D4_DESIGN
export const DESIGN_WELCOME = D1_DESIGN_WELCOME
export const PROMOTER_WELCOME = P1_PROMOTER_WELCOME
export const BOTH_WELCOME = B1_BOTH_WELCOME
