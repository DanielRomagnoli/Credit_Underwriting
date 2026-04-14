=== BASIS DESIGN SYSTEM ===

--- LOGO ---
File location: hack-the-globe/basis-logo.png
The logo includes both the B mark and "BASIS" wordmark — no separate text needed.

Relative paths by folder:
  - From frontend/auth/           → src="../../basis-logo.png"
  - From frontend/dashboard/      → src="../../basis-logo.png"
  - From frontend/lender/         → src="../../basis-logo.png"
  - From frontend/landing/        → src="../../basis-logo.png"
  - From frontend/subscription/   → src="../../basis-logo.png"
  - From frontend/ (root level)   → src="../basis-logo.png"

Usage: <img src="Screenshot 2026-03-22 at 4.59.47 AM.png" alt="Basis" style="height: 40px; width: auto;" />
Place in the top-left of every navbar/header.

--- SCREENSHOTS ---
All screenshots of the app are located in: hack-the-globe/
They are named in the format: "Screenshot 2026-[date] at [time].png"
When referencing a screenshot for context, always look in hack-the-globe/ first.
Do NOT copy screenshot images into the app — they are reference only.

--- COLOR PALETTE ---
Add these CSS variables to the :root of every page (or reference from styles.css):

:root {
  --color-primary:       #002060;   /* deep navy — headings, primary buttons, active nav */
  --color-primary-mid:   #1E3A7A;   /* hover state for primary */
  --color-secondary:     #D1E2F3;   /* light blue — secondary surfaces, tags */
  --color-tertiary:      #C8E6C9;   /* soft green — approved/success backgrounds */
  --color-tertiary-dark: #2D6A4F;   /* dark green — approved text, edit buttons */
  --color-danger:        #C62828;   /* red — declined, delete actions */
  --color-neutral-bg:    #F5F5F5;   /* page background */
  --color-surface:       #FFFFFF;   /* card and panel backgrounds */
  --color-border:        #E0E0E0;   /* borders and dividers */
  --color-text-1:        #1A1A2E;   /* primary text */
  --color-text-2:        #546E7A;   /* secondary/muted text */
  --color-text-3:        #90A4AE;   /* placeholder and disabled text */
}

--- TYPOGRAPHY ---
Add this import to the <head> of every page:
@import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap');

Rules:
  h1, h2:              font-family "Libre Baskerville", serif; color var(--color-text-1)
  h3, h4:              font-family "Libre Baskerville", serif; color var(--color-text-1)
  Body, labels, UI:    font-family "DM Sans", sans-serif; font-size 0.875–1rem
  Buttons, nav items:  font-family "DM Sans", sans-serif; font-weight 600
  Muted/secondary:     color var(--color-text-2)
  Placeholder text:    color var(--color-text-3)

--- COMPONENTS ---

Page:
  background: var(--color-neutral-bg)
  font-family: "DM Sans", sans-serif
  color: var(--color-text-1)

Cards / Panels:
  background: var(--color-surface)
  border: 1px solid var(--color-border)
  border-radius: 12px
  padding: 24px
  box-shadow: 0 2px 8px rgba(0,0,0,0.06)

Buttons:
  Primary:   background var(--color-primary); color #fff; border-radius 8px;
             font-family DM Sans; font-weight 600; padding 10px 20px; border none
             hover → background var(--color-primary-mid)
  Secondary: background var(--color-secondary); color var(--color-primary);
             border-radius 8px; font-weight 600; border none
  Inverted:  background var(--color-text-1); color #fff; border-radius 8px; border none
  Outlined:  background transparent; border 1.5px solid var(--color-border);
             color var(--color-text-1); border-radius 8px
  Danger:    background var(--color-danger); color #fff; border-radius 8px; border none

Icon Buttons (40×40px, border-radius 8px):
  Edit:      background var(--color-tertiary-dark); color #fff
  Tag/Label: background var(--color-primary); color #fff
  Delete:    background var(--color-danger); color #fff

Inputs / Search:
  background: var(--color-surface)
  border: 1px solid var(--color-border)
  border-radius: 8px
  color: var(--color-text-1)
  font-family: "DM Sans", sans-serif
  padding: 10px 14px
  focus: border-color var(--color-primary); outline none
  placeholder: color var(--color-text-3)

Status Badges (pill shape, border-radius 20px, padding 4px 12px, font-weight 600):
  APPROVED:  background var(--color-tertiary); color var(--color-tertiary-dark);
             border 1px solid var(--color-tertiary-dark)
  DECLINED:  background #FFEBEE; color var(--color-danger);
             border 1px solid var(--color-danger)
  PENDING:   background var(--color-secondary); color var(--color-primary);
             border 1px solid var(--color-primary)

Tables:
  header row:  background var(--color-neutral-bg); color var(--color-text-2);
               font-family DM Sans; font-size 0.75rem; text-transform uppercase;
               letter-spacing 0.05em; font-weight 600
  data rows:   border-bottom 1px solid var(--color-border); padding 12px 16px
               hover → background rgba(0,32,96,0.03)

Dividers:
  Thick:   3px solid var(--color-primary)
  Medium:  2px solid var(--color-secondary)
  Thin:    1px solid var(--color-border)

Navigation (sidebar or top bar):
  background: var(--color-surface)
  border-right or border-bottom: 1px solid var(--color-border)
  Active item:    background var(--color-primary); color #fff; border-radius 8px; padding 8px 12px
  Inactive item:  color var(--color-text-2); padding 8px 12px
  hover (inactive): background var(--color-secondary); border-radius 8px

--- LAYOUT ---
  Page background:   var(--color-neutral-bg)
  Max content width: 1200px; margin: 0 auto
  Sidebar width:     240px; background var(--color-surface);
                     border-right 1px solid var(--color-border)
  Spacing scale:     4 / 8 / 12 / 16 / 24 / 32 / 48px
  Border radius:     small 6px / medium 12px / large 16px

--- RULES ---
  - Do NOT change any JavaScript logic, routing, data, or functionality
  - Do NOT use dark backgrounds, heavy gradients, or bubbly rounded UI
  - Do NOT duplicate styles already defined in frontend/styles.css — use classes
  - The approved/declined visual contrast must be immediate and unmistakable
  - Every page must use the logo image — never recreate it in CSS or text
  - Light mode only throughout
  - All reference screenshots live in hack-the-globe/ and are named
    "Screenshot 2026-[date] at [time].png" — always check there first

=== END BASIS DESIGN SYSTEM ===
