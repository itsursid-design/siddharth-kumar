# Portfolio Content Audit, Information Architecture & Benchmark Analysis

> Prepared as the foundation for reinventing Siddharth Kumar's portfolio in `/portfolio-reinvented`.

---

## 1. Complete Content Inventory (What Exists Today)

### Identity & Positioning
- **Name:** Siddharth Kumar ("Sid")
- **Current Role:** UX Designer at **Google** (Google TV — consumer-focused, AI-native experiences, interactive gaming, maker culture)
- **Career Trajectory:** Google (Current) ← Atlassian (Senior Design Associate / Product Designer, JSM Agentic AI & Incident Mgmt) ← Rippling ← OLX Group (Product Design Intern) ← IIT Guwahati (M.Des HCI, TA/RA) ← Trident Group (UX & Visual Designer) ← NIFT (B.Des Communication Design)
- **Current Hero Statement (Homepage):**
  - Kinetic display tagline: *"design makes tech edible! And that gives kick every morning!"*
  - Bio: *"Hey, I'm Sid! A senior product designer with 5+ years in building scalable, user-focused solutions across enterprise and consumer domains, currently at Google."*
  - Skills ticker (9 items): `data driven ux`, `interaction design`, `product strategy`, `visual design`, `design research`, `vibe coding`, `accessibility`, `micro-interactions`, `AI in design`.
- **Contact & Links:**
  - Email: `uxd.siddharth@gmail.com`
  - LinkedIn: `linkedin.com/in/itsursid`
  - Behance: `behance.net/itsurSid`
  - Instagram: `instagram.com/itsursid`
  - ADPList Mentorship: `adplist.org/mentors/siddharth-kumar`
  - ~~Resume link~~ (Explicitly removed by Siddharth — *"We don't need resumes anymore"*)

### Work / Case Studies (6 Projects)
| # | Project | Org & Year | Access | Key Proof / Metrics | Strength |
|---|---------|-----------|--------|---------------------|----------|
| 1 | **Opsgenie → JSM Migration** (*Migrating 1M customers & 8M users*) | Atlassian · 2024 | NDA (Summary + Scale) | **-65% support tickets**, **\$80M projected revenue**, 65+ stakeholders across 4 continents | **Flagship** (enterprise scale & leadership) |
| 2 | **Jira iOS Widgets** (*Goodbye screen fatigue, hi Jira widgets!*) | Atlassian · 2023 | Public (Full + 2m video) | **+14% CSAT**, **+32% MRR**, **87% adoption** | **Flagship** (craft + micro-interactions + measurable impact) |
| 3 | **Standardising Stakeholder Updates** | Atlassian · 2024 | NDA | Proactive incident outreach for enterprise admins | **Strong** (B2B systems) |
| 4 | **IT Operations Discovery & Onboarding** | Atlassian · 2023 | NDA | **+80% feature discovery**, **-45% config time** | **Strong** (growth & onboarding) |
| 5 | **OLX Autos — Speculative Future** | OLX Group · 2022 | Public (Behance) | Vision-led AI concept; 1 concept shipped | **Supporting** (early-career/speculative — move off top-4 hero) |
| 6 | **Ishanya 2021** (Design Festival Art Direction) | IIT Guwahati · 2021 | Public (Behance) | India's largest student-led design festival | **Archive / Visual Craft** |

### Play / Maker Culture & Craft (Currently Under-Leveraged!)
- **LookAway** (`/play/lookaway/`): Native 177 KB Swift/SwiftUI macOS Liquid Glass app (open-source `.dmg`, zero bloat, custom 220 Hz blink-pacing audio). **Massive differentiator for "maker culture" & "vibe coding" — currently buried!**
- **Lights Out** (`lightsout-eay.pages.dev`): Live interactive game/web experience.
- **Typeface Design (3 custom typefaces):** *Deadly Sins*, *Mura* (Behance), *Marth Stencil Regular* (Behance).
- **Calligraphy & Visual Design:** Instagram calligraphy archive (Note: "Visual design" currently shows a `"COMING SOON ✦"` dead placeholder).

### About / Human Signal
- **Recognitions (6):** ShipIt 58 Unplugged (2024), ShipIt 55 People's Choice (2022), India's Best Branding Award (2021), WorldSkills India National Bronze (2018) & Regional Gold (2018), Young Child Scientist — Govt. of India (2013).
- **Education:** M.Des HCI (IIT Guwahati, 8.74 CGPA), B.Des Communication Design (NIFT, 8.2 CGPA).
- **Personal Flavor:** Photography ("life outside work" 3-row gallery), Reading (6 books — note typo *"Surveillance Capitalisam"* → *"Surveillance Capitalism"*), Watching, Listening (Spotify embed).

---

## 2. Content Triage: Relevant vs. Cut / Demote

### ELEVATE (Front & Center)
1. **Google TV + AI-native consumer positioning** — immediately establishes senior caliber and range (Consumer AI/TV + Enterprise SaaS).
2. **Maker Culture / Shipped Products (`LookAway`, `Lights Out`)** — very few product designers actually ship native Swift macOS apps and live web games. Elevating a "Built & Shipped" or "Craft & Play" strip on the homepage instantly separates Siddharth from generic case-study portfolios.
3. **Hard Outcomes on Case Study Cards** — put `+87% adoption`, `-65% tickets / $80M`, `+80% discovery` right on the cards instead of burying them inside NDA walls.
4. **Sharp Editorial Voice** — keep the wit (*"design makes tech edible"*, *"Working from wherever the Wi-Fi is strong"*) without diluting senior authority.

### KEEP (Structured & Secondary)
- Core 4 Atlassian case studies (Jira iOS Widgets as primary public deep-dive; Opsgenie Migration, Onboarding, Stakeholder Updates as crisp NDA previews with metrics).
- Typeface design (Mura, Marth, Deadly Sins) & Calligraphy inside **Play** (shows rare typographic & communication-design roots from NIFT).
- WorldSkills + ShipIt awards, IIT Guwahati / NIFT education, Reading/Photography inside **About**.
- ADPList mentorship link (strong senior/leadership signal — currently hidden in footer/links!).

### CUT OR FIX
- **All "View my resume" buttons** (still lingering in footer of Framer export — remove everywhere).
- **Generic skills marquee** (`data driven ux 🫱🏽‍🫲🏾 interaction design 🫱🏽‍🫲🏾 product strategy...`) — reads like a 2021 bootcamp buzzword list. Senior/staff portfolios *show* these skills through work rather than ticker-taping buzzwords.
- **`"COMING SOON ✦"` section on `/play/`** — never ship "Coming Soon" placeholders; replace with `LookAway` & `Lights Out`.
- **Stale metadata & footer copyright** — still says `COPYRIGHT 2025`, `Atlassian` in OG tags/titles on subpages, and typo `"Surveillance Capitalisam"`.
- **OLX 2022 internship project in Homepage Top 4** — move to `/work/` archive so the homepage showcases Senior/Staff-level work (Google TV / Atlassian scale / Shipped native apps like LookAway).
- **Heavy unoptimized Framer runtime & 40+ MB media overhead** — rebuild clean, lightweight, sub-second static pages with purposeful motion.

---

## 3. Benchmark vs. World-Class Designer Portfolios

Studying standout craft-driven designer portfolios (e.g., **Rauno Freiberg**, **Emil Kowalski**, **Paco Coursey**, **Brian Lovin**, **Gavin Nelson**, **Rasmus Andersson**, **Devon Ko**):

| Dimension | What the Best Do | Current Gap on Siddharth's Site | Opportunity |
|-----------|-----------------|----------------------------------|-------------|
| **Above-the-Fold Clarity** | Name + 1–2 razor-sharp sentences of who you are, where you are, and what you obsess over — zero fluff. | Split between kinetic slogan, bio, and a 9-word buzzword marquee before any work appears. | Tight, confident hero that pairs editorial personality with immediate visual proof. |
| **Proof of Craft (Show > Tell)** | Live interactive demos, micro-interactions, real shipped software (`LookAway`, `Lights Out`) right on the homepage. | `LookAway` isn't even linked from `/`; homepage only shows static thumbnails. | Surface 1–2 interactive/shipped "Maker" artifacts alongside top 3 case studies. |
| **Scannable Work Index** | Clean hierarchy: Title + 1-line outcome metric + Role/Company/Year + clear NDA badge. | NDA cards look identical to public cards until you click and hit a wall. | Honest, scannable cards where NDA projects immediately convey scale & impact. |
| **Typography & Restraint** | Confident type hierarchy, generous whitespace, deliberate palette (no competing gimmicks). | Mixes dark Framer templates, emojis in tickers, and inconsistent subpage styles. | Cohesive design system driven by Siddharth's visual references — with room for his signature playful edge. |
| **Speed & Responsiveness** | Instant page loads (<0.5s), buttery 60fps CSS/WAAPI motion, zero mobile layout breaks. | Framer runtime hydration issues and heavy assets. | Native clean HTML/CSS/JS (or Astro) with zero bloat and mobile-first parity. |

---

## 4. Proposed Clean Information Architecture (IA)

```
/ (Home)
├── Minimal Header: Siddharth Kumar   |   Work · Play · About
├── 1. Hero (Above the Fold)
│     ├── Positioning statement (Google TV · Consumer & AI-native UX · Maker culture)
│     └── Subtle live status / current focus + direct anchor to Selected Work
├── 2. Selected Work (Top 3–4 High-Signal Pieces)
│     ├── Opsgenie → JSM Migration (Atlassian · 2024 · -65% tickets, $80M · NDA summary)
│     ├── Jira iOS Widgets (Atlassian · 2023 · +87% adoption, +32% MRR · Full case study)
│     ├── IT Operations Onboarding (Atlassian · 2023 · +80% discovery · NDA summary)
│     └── (Optional 4th) Stakeholder Updates OR Featured Maker Spotlight → LookAway
├── 3. Crafted & Shipped / Playground Preview (Maker Culture Differentiator!)
│     ├── LookAway (Native 177 KB macOS Liquid Glass app)
│     ├── Lights Out (Interactive game)
│     └── Custom Typefaces (Mura · Marth · Deadly Sins) → Link to /play
├── 4. Brief Career & Credibility Strip (Optional / Compact)
│     └── Google · Atlassian · Rippling · OLX · IIT Guwahati · WorldSkills
└── 5. Footer
      └── Direct Email · LinkedIn · Instagram · Behance · ADPList (No resume!)

/work (Full Case Study Archive)
├── Filterable index (All · Product · Speculative · Art Direction)
└── Dedicated clean case study pages (/ios-widgets, /og-migration, /onboarding, /stakeholder-updates)

/play (The Maker Lab)
├── Shipped Software: LookAway (macOS), Lights Out (Web)
├── Typography: Deadly Sins, Mura, Marth Stencil
└── Calligraphy & Visual Experiments (no "Coming Soon" placeholders)

/about (Human Story & Craft)
├── Intro + Currently at Google TV (mature third-person bio)
├── Experience timeline/grid (Google → Atlassian → Rippling → OLX → IITG → Trident)
├── Recognitions (ShipIt, WorldSkills, India's Best Design) & Education (IITG, NIFT)
└── Life Outside Work (Photos · Reading · Listening)
```

---

## 5. Siddharth's Distinct Creative DNA (Tone & Visual Signals)
- **Dual Identity:** Serious systems-level UX craft (8M-user enterprise migrations, Google TV OS) paired with irreverent humor, hands-on coding (`LookAway`, `Lights Out`, V4), and deep communication-design/typography roots (NIFT, custom typefaces, WorldSkills medals).
- **Design Principle for Reinvention:** Keep the **architecture razor-sharp and senior**, while letting **typography, motion, and micro-interactions** carry his unmistakable playful maker personality.
