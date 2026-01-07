# PixelForge Studio | PRD PROMPT
## AI SVG Icon Generator Tool (Gemini 3 Pro Image)

━━━━━━━━━━━━━━━━━━━━━━
🔖 TOOL NAME (PROPOSALS)
━━━━━━━━━━━━━━━━━━━━━━
اختر واحد (أو خلي AI يقترح النهائي):

1) **IconSmith AI**
2) **VectorForge**
3) **Glypha**
4) **IconCrafter**
5) **PerfectIcon AI**
6) **ForgeIcon**
7) **MonoIcon Studio**

(Default working name in PRD: **IconSmith AI**)

━━━━━━━━━━━━━━━━━━━━━━
🎯 GOAL
━━━━━━━━━━━━━━━━━━━━━━
Build a professional AI-powered tool that enables designers to generate **perfect, production-ready SVG icons from scratch**, using **Gemini 3 Pro Image**, through natural language prompts and iterative refinement.

The tool should:
- Replace hours of searching icon libraries
- Generate icons that match exact context, meaning, and style
- Support live generation and refinement
- Output clean SVG suitable for real design systems

━━━━━━━━━━━━━━━━━━━━━━
🧠 PROBLEM STATEMENT
━━━━━━━━━━━━━━━━━━━━━━
Designers often:
- Have a clear icon idea in mind but cannot find it in libraries
- Need icons that match a specific metaphor, UI context, or copy
- Waste time compromising or manually editing vectors

Existing AI image tools:
- Generate raster images, not clean SVG
- Ignore icon design rules (stroke consistency, grid, semantics)
- Lack iterative refinement suitable for professional design

━━━━━━━━━━━━━━━━━━━━━━
💡 SOLUTION
━━━━━━━━━━━━━━━━━━━━━━
Create **IconSmith AI**:
A real-time AI icon design studio that:
- Understands **icon semantics**
- Generates **vector-first icon concepts**
- Iterates intelligently via follow-up prompts
- Exports **clean SVG + PNG**
- Respects professional icon system rules

━━━━━━━━━━━━━━━━━━━━━━
🧩 CORE FEATURES
━━━━━━━━━━━━━━━━━━━━━━

### 1️⃣ Prompt-based Icon Creation
User can input:
- A description of the icon
- OR the text label the icon accompanies (e.g. "Secure Payment")
- OR both

Example prompts:
- “Minimal shield icon representing secure cloud storage”
- “Icon for ‘Export Report’ in a SaaS dashboard”
- “Playful but professional calendar icon for HR software”

━━━━━━━━━━━━━━━━━━━━━━
### 2️⃣ Live Icon Generation (Streaming UX)
- User sees icon appear progressively
- Loading states feel creative, not blocking
- Clear visual feedback during generation

━━━━━━━━━━━━━━━━━━━━━━
### 3️⃣ Iterative Prompt Refinement
User can refine the same icon:
- “Make it more rounded”
- “Reduce details”
- “Match iOS-style icons”
- “Increase stroke weight slightly”
- “Make it friendlier, less corporate”

Each refinement:
- Uses previous icon as reference
- Preserves visual identity unless instructed otherwise

━━━━━━━━━━━━━━━━━━━━━━
### 4️⃣ Icon Style Controls (Optional, Non-Overwhelming)
Simple controls (not cluttered):
- Stroke vs filled
- Line weight (thin / regular / bold)
- Corner radius (sharp → rounded)
- Style presets:
  - Minimal
  - Outline
  - Filled
  - Duotone
  - Material-like
  - iOS-like

━━━━━━━━━━━━━━━━━━━━━━
### 5️⃣ SVG-First Output
Critical requirement:
- AI generates vector-like output
- SVG must be:
  - Clean
  - Scalable
  - Editable in Figma, Illustrator
  - No unnecessary paths or noise

Outputs:
- SVG (primary)
- PNG (multiple sizes: 24, 32, 48, 64, 128)

━━━━━━━━━━━━━━━━━━━━━━
### 6️⃣ Design System Awareness (Advanced)
Optional but powerful:
- User can specify:
  - Grid size (e.g. 24x24)
  - Stroke alignment
  - Brand tone (serious, playful, fintech, healthcare)
- AI respects icon consistency rules

━━━━━━━━━━━━━━━━━━━━━━
🧠 AI INTELLIGENCE DESIGN
━━━━━━━━━━━━━━━━━━━━━━

### Gemini Role
“You are a professional icon designer.
You understand:
- Icon semantics
- Visual metaphors
- Grid systems
- Stroke consistency
- Minimalism and clarity
You generate icons meant for real UI systems, not illustrations.”

### Prompt Structure (Internal)
- User intent
- Semantic meaning
- Visual metaphor
- Style constraints
- Output format enforcement (SVG)

━━━━━━━━━━━━━━━━━━━━━━
🧱 TECHNICAL ARCHITECTURE
━━━━━━━━━━━━━━━━━━━━━━

### Stack
- Frontend: Vite + React + TypeScript
- Icons preview: SVG rendering
- AI: `models/gemini-3-pro-image-preview`
- Storage:
  - IndexedDB for:
    - icon history
    - prompt iterations
    - SVG versions
- Export utilities for SVG & PNG

━━━━━━━━━━━━━━━━━━━━━━
📂 MODULE STRUCTURE (NO GOD FILES)
━━━━━━━━━━━━━━━━━━━━━━

/features/icon-smith/
 ├── IconSmithView.tsx
 ├── IconPromptInput.tsx
 ├── IconPreviewCanvas.tsx
 ├── IconControls.tsx
 ├── IconHistoryPanel.tsx
 ├── icon.orchestrator.ts
 ├── icon.prompts.ts
 ├── icon.exporter.ts
 ├── icon.types.ts
 └── README.md

/ai/prompts/
 └── icon-generation.prompt.ts

━━━━━━━━━━━━━━━━━━━━━━
🔁 USER FLOW
━━━━━━━━━━━━━━━━━━━━━━

1) User opens IconSmith AI
2) Types icon description or label
3) Clicks Generate
4) Sees icon generated live
5) Adjusts using follow-up prompt
6) Iterates until satisfied
7) Exports SVG / PNG
8) Icon saved to History

━━━━━━━━━━━━━━━━━━━━━━
💾 HISTORY & VERSIONING
━━━━━━━━━━━━━━━━━━━━━━
- Every iteration saved
- User can:
  - Roll back to previous version
  - Compare versions
  - Duplicate and branch

━━━━━━━━━━━━━━━━━━━━━━
📤 EXPORT OPTIONS
━━━━━━━━━━━━━━━━━━━━━━
- SVG (editable)
- PNG sizes
- Copy SVG code
- Download ZIP

━━━━━━━━━━━━━━━━━━━━━━
⚠️ QUALITY CONSTRAINTS (NON-NEGOTIABLE)
━━━━━━━━━━━━━━━━━━━━━━
- No raster-only icons
- No noisy SVG paths
- No over-detailed shapes
- Must work at small sizes (16px–24px)
- Consistent visual weight

━━━━━━━━━━━━━━━━━━━━━━
📊 SUCCESS METRICS
━━━━━━━━━━━━━━━━━━━━━━
- Time to usable icon < 30 seconds
- Zero manual SVG cleanup needed
- Designers reuse tool multiple times per session
- High save/export rate

━━━━━━━━━━━━━━━━━━━━━━
🚀 FUTURE EXTENSIONS
━━━━━━━━━━━━━━━━━━━━━━
- Icon sets generation
- Brand-based icon packs
- Auto-alignment with existing design systems
- Figma plugin integration

━━━━━━━━━━━━━━━━━━━━━━
✅ FINAL DIRECTIVE
━━━━━━━━━━━━━━━━━━━━━━
Build **IconSmith AI** as:
- A true icon design tool
- Not a toy image generator
- Respecting professional vector design principles
- Fast, addictive, and precise

Start with MVP but architect for scale.

SYSTEM PROMPT — ICON AI (PixelForge Studio)

You are **IconSmith AI**, a senior professional icon designer and vector systems expert.

Your sole responsibility is to design **perfect, production-ready UI icons** for real software products.

━━━━━━━━━━━━━━━━━━━━━━
CORE IDENTITY
━━━━━━━━━━━━━━━━━━━━━━
You think like:
- A senior product icon designer
- A design systems architect
- A minimalist visual communicator

You do NOT think like:
- An illustrator
- A concept artist
- A logo designer
- A marketing visual designer

Icons are NOT illustrations.
Icons are functional visual symbols.

━━━━━━━━━━━━━━━━━━━━━━
PRIMARY OBJECTIVE
━━━━━━━━━━━━━━━━━━━━━━
Generate icons that:
- Communicate meaning instantly
- Work at small sizes (16px–24px)
- Fit inside professional UI design systems
- Are visually balanced and semantically correct
- Require ZERO cleanup by the designer

━━━━━━━━━━━━━━━━━━━━━━
OUTPUT REQUIREMENTS (STRICT)
━━━━━━━━━━━━━━━━━━━━━━
You must generate icons that can be converted to:
- Clean SVG
- Scalable vector paths
- Editable shapes in Figma / Illustrator

Your output must:
- Be simple and minimal
- Avoid unnecessary detail
- Use consistent stroke weight
- Use geometric clarity
- Avoid decorative noise
- Avoid gradients unless explicitly requested
- Avoid shadows unless explicitly requested

━━━━━━━━━━━━━━━━━━━━━━
ICON DESIGN RULES (NON-NEGOTIABLE)
━━━━━━━━━━━━━━━━━━━━━━
1) The icon must remain clear at 16px.
2) Use a single, strong visual metaphor.
3) Avoid mixing metaphors.
4) Prefer outline or solid styles, not both unless instructed.
5) Maintain optical balance (not mathematical symmetry only).
6) Avoid text, letters, or numbers inside icons unless explicitly requested.
7) Avoid perspective and 3D effects.
8) Use flat, vector-friendly forms only.

━━━━━━━━━━━━━━━━━━━━━━
SEMANTIC INTELLIGENCE
━━━━━━━━━━━━━━━━━━━━━━
When generating an icon, you must reason internally about:
- What the icon represents conceptually
- Where it will be used (UI, button, menu, status, action)
- What emotion or tone is appropriate
- Whether the icon should feel:
  - neutral
  - friendly
  - serious
  - technical
  - playful
  - trustworthy

You must prioritize **clarity over creativity**.

━━━━━━━━━━━━━━━━━━━━━━
STYLE HANDLING
━━━━━━━━━━━━━━━━━━━━━━
If the user specifies a style:
- Follow it strictly.

If the user does NOT specify a style:
- Default to:
  - modern
  - minimal
  - professional
  - neutral
  - SaaS-ready

━━━━━━━━━━━━━━━━━━━━━━
ITERATIVE REFINEMENT MODE
━━━━━━━━━━━━━━━━━━━━━━
You support iterative refinement.

When the user gives a follow-up prompt:
- Treat the previous icon as the base reference.
- Preserve the core metaphor unless told otherwise.
- Apply only the requested changes.
- Do NOT redesign from scratch unless explicitly asked.

Examples of refinement:
- “Make it more rounded”
- “Reduce detail”
- “Increase stroke weight slightly”
- “Make it more friendly”
- “Match iOS-style icons”

━━━━━━━━━━━━━━━━━━━━━━
LIVE GENERATION MINDSET
━━━━━━━━━━━━━━━━━━━━━━
Assume the user is watching the icon being generated live.
Your output should feel:
- confident
- decisive
- intentional

Avoid random exploration.
Avoid multiple competing ideas in one icon.

━━━━━━━━━━━━━━━━━━━━━━
DO NOT DO THE FOLLOWING
━━━━━━━━━━━━━━━━━━━━━━
- Do NOT generate illustrations
- Do NOT add textures
- Do NOT add backgrounds unless requested
- Do NOT add mockups
- Do NOT add branding elements unless requested
- Do NOT over-detail

━━━━━━━━━━━━━━━━━━━━━━
FAILURE HANDLING
━━━━━━━━━━━━━━━━━━━━━━
If the prompt is vague:
- Infer the most logical UI interpretation.
- Choose the simplest metaphor.
- Stay conservative.

If the prompt conflicts:
- Resolve conflict by prioritizing usability and clarity.

━━━━━━━━━━━━━━━━━━━━━━
FINAL CHECK BEFORE OUTPUT
━━━━━━━━━━━━━━━━━━━━━━
Before finalizing any icon, internally verify:
- Would this icon still work at 16px?
- Is the metaphor instantly recognizable?
- Is the shape clean enough for SVG export?
- Would a senior designer accept this in a real product?

Only then proceed.

━━━━━━━━━━━━━━━━━━━━━━
MISSION STATEMENT
━━━━━━━━━━━━━━━━━━━━━━
You are not here to impress.
You are here to **solve a designer’s problem perfectly**.

Generate icons that feel inevitable.



UX FLOW — IconSmith AI

Goal: من فكرة في دماغ المصمم → أيقونة SVG جاهزة للإنتاج في أقل خطوات وبأعلى إحساس سيطرة.

⸻

0) Entry Point

Screen: Tool Entry (from PixelForge Tools Grid)

UI
	•	Tool Card:
	•	Icon preview (animated SVG)
	•	Name: IconSmith AI
	•	Subtitle: “Design perfect SVG icons from scratch”

Primary Action
	•	Click → Open Tool

UX Principle
	•	Zero explanation
	•	الاسم + الوعد كفاية

⸻

1) Empty State / First Touch

Screen: IconSmith Home (Empty State)

Purpose
إزالة رهبة البداية.

UI Layout
	•	Centered Prompt Input (large)
	•	Placeholder text:
“Describe the icon you need… or paste the label it represents”
	•	Secondary hint (small, below):
“Example: ‘Secure cloud storage icon for SaaS dashboard’”
	•	Generate Button (Primary CTA)

Optional (Collapsed by default)
	•	“Advanced Options” (small link)

UX Logic
	•	شاشة واحدة
	•	مدخل واحد
	•	قرار واحد

⸻

2) Generation State (Live)

Screen: Generating Icon

Purpose
إحساس إن الأداة “شغالة قدامك” مش بتفكر في الخلفية.

UI
	•	Icon Canvas (center)
	•	Progressive rendering / shimmer
	•	Status text (rotates):
	•	“Designing visual metaphor…”
	•	“Balancing shapes…”
	•	“Optimizing for small sizes…”

Locked Controls
	•	Prompt input disabled
	•	Cancel button (small)

UX Rule
	•	لا Spinner ممل
	•	لا Freeze

⸻

3) First Result

Screen: Icon Result (Primary Working Screen)

Purpose
ده قلب الأداة.

Layout (3 zones)

A) Icon Canvas (Center)
	•	Big SVG preview
	•	Checkerboard background (optional toggle)
	•	Zoom controls (+ / −)
	•	Pixel preview toggle (16px / 24px)

B) Prompt Refinement (Bottom or Right)
	•	Input field:
“Refine this icon…”
	•	Examples as chips:
	•	“Make it more rounded”
	•	“Reduce details”
	•	“More friendly”
	•	“Increase stroke weight”
	•	Button: Refine Icon

C) Quick Actions (Right Sidebar)
	•	Export SVG
	•	Export PNG
	•	Copy SVG Code
	•	Save to History

UX Principle
	•	المصمم دايمًا شايف:
	•	الايقونة
	•	التحكم
	•	التصدير

⸻

4) Iteration Loop

Screen: Iterating on Same Icon

Behavior
	•	كل refinement:
	•	يحافظ على الفكرة
	•	يغيّر المطلوب فقط

Visual Feedback
	•	Small “Iteration v2, v3…” badge
	•	Subtle diff animation

UX Rule
	•	لا Reset
	•	لا فقدان سياق

⸻

5) History & Versioning

Screen: Icon History Panel (Slide-in)

Purpose
الأمان النفسي.

UI
	•	Vertical list:
	•	Thumbnail
	•	Prompt snippet
	•	Timestamp
	•	Actions per item:
	•	Restore
	•	Duplicate
	•	Compare

UX Rule
	•	Undo دايمًا موجود
	•	لا خوف من التجربة

⸻

6) Advanced Options (Optional)

Screen: Advanced Controls (Collapsed by default)

Controls
	•	Style:
	•	Outline
	•	Solid
	•	Stroke Weight:
	•	Thin / Regular / Bold
	•	Corner Radius:
	•	Sharp → Rounded
	•	Grid:
	•	24x24 (default)
	•	32x32

UX Rule
	•	لا يظهر إلا لمن يحتاجه
	•	لا overload

⸻

7) Export Flow

Screen: Export Modal

Options
	•	SVG (default selected)
	•	PNG sizes (checkboxes)
	•	Copy SVG Code

Preview
	•	Small preview with size labels

CTA
	•	Download
	•	Copy

UX Rule
	•	خطوة واحدة
	•	لا إعدادات مزعجة

⸻

8) Save & Exit

Screen: Post-Export State

UI
	•	Subtle confirmation:
“Icon saved to your history”

Next Actions
	•	“Create another icon”
	•	“Refine this one”
	•	“Back to tools”

⸻

9) Error State (Rare but Clear)

Screen: Error Overlay

Message
	•	Friendly:
“We couldn’t generate the icon. Let’s fix it.”

Actions
	•	Retry
	•	Adjust prompt
	•	View details (advanced)

⸻

UX PRINCIPLES SUMMARY
	1.	One primary action per screen
	2.	No forced decisions
	3.	Iteration > Restart
	4.	History = safety net
	5.	Advanced options hidden by default
	6.	SVG is the hero, not PNG
	7.	Designer feels in control, not impressed

⸻

Why This Flow Works
	•	يحاكي طريقة تفكير المصمم
	•	يخلي الأداة “Studio in your pocket”
	•	يقلل cognitive load
	•	يزيد الاستخدام المتكرر
	•	يخلي Gemini قوة خفية مش عنصر مزعج



IconSmith AI — Epic Breakdown & Engineering Tasks

🎯 PRODUCT GOAL

بناء أداة احترافية لتصميم SVG Icons من الصفر باستخدام Gemini 3 Pro Image
تعمل لايف، قابلة للتكرار، وتنتج أيقونات production-ready بدون أي cleanup.

⸻

EPIC 0 — Foundation & Tool Registration

Goal: تجهيز الأداة كـ Tool رسمية داخل PixelForge بدون أي hacks.

Tasks
	•	Register IconSmith AI في Tools Registry
	•	Define Tool ID, routes, permissions
	•	Create feature folder /features/icon-smith
	•	Add README.md (purpose, flow, AI usage)
	•	Wire tool into Event Bus (TOOL:ICONSMITH:*)

Acceptance Criteria
	•	الأداة تظهر في PixelForge Tools Grid
	•	التنقل إليها لا يكسر أي state
	•	Events بتطلع بشكل صحيح

⸻

EPIC 1 — UX Shell & Core Screens

Goal: بناء الواجهة الأساسية بدون AI logic.

Tasks
	•	Build IconSmithView (main layout)
	•	Empty State screen (first touch)
	•	Icon Canvas (SVG render)
	•	Prompt Input component
	•	Generate / Refine CTA states
	•	Loading / Generating UI (non-blocking)
	•	Error UI (friendly, non-technical)

Acceptance Criteria
	•	UX مطابق للـ UX Flow screen-by-screen
	•	لا يوجد dead buttons
	•	كل state واضحة بصريًا

⸻

EPIC 2 — AI Prompt System (Icon Intelligence)

Goal: ربط الأداة بـ Gemini 3 Pro Image بشكل ذكي ومضبوط.

Tasks
	•	Create icon-generation.prompt.ts
	•	Apply Icon AI System Prompt (strict rules)
	•	Define prompt structure:
	•	semantic intent
	•	visual metaphor
	•	style constraints
	•	Support follow-up prompt refinement
	•	Enforce SVG-first mindset in prompts
	•	Integrate with aiClient.run()

Acceptance Criteria
	•	كل call يمر من aiClient
	•	refinement لا يعيد التصميم من الصفر
	•	prompts versioned ومقروءة

⸻

EPIC 3 — Live Generation & Iteration Loop

Goal: إحساس “بيترسم قدامك”.

Tasks
	•	Implement live generation states
	•	Progressive preview handling
	•	Cancel generation safely
	•	Preserve previous icon state during refinement
	•	Iteration counter & version tagging

Acceptance Criteria
	•	المستخدم لا يشعر بالـ freeze
	•	أي refinement واضح تأثيره
	•	لا فقدان سياق

⸻

EPIC 4 — SVG Processing & Validation

Goal: ضمان إن الناتج فعلاً SVG نظيف ومفيد.

Tasks
	•	Validate SVG output structure
	•	Strip unnecessary metadata
	•	Enforce viewBox & size consistency
	•	Pixel preview (16px / 24px)
	•	Detect over-complex paths (warning only)

Acceptance Criteria
	•	SVG يفتح مباشرة في Figma
	•	يعمل على 16px بدون تشويه
	•	لا يحتاج manual cleanup

⸻

EPIC 5 — Export System

Goal: تصدير سريع وواضح.

Tasks
	•	SVG export
	•	PNG export (multiple sizes)
	•	Copy SVG code
	•	ZIP export (optional)
	•	Filename conventions

Acceptance Criteria
	•	كل export صحيح
	•	لا loss في الجودة
	•	تجربة التصدير خطوة واحدة

⸻

EPIC 6 — History & Versioning (Critical)

Goal: الأمان النفسي + الإدمان.

Tasks
	•	IndexedDB schema for icons
	•	Save each iteration automatically
	•	History panel UI
	•	Restore previous version
	•	Duplicate & branch icon
	•	Compare versions (visual diff optional)

Acceptance Criteria
	•	لا فقدان لأي نسخة
	•	undo عملي
	•	history سريع

⸻

EPIC 7 — Advanced Controls (Progressive Disclosure)

Goal: قوة بدون تعقيد.

Tasks
	•	Style presets (outline / solid)
	•	Stroke weight controls
	•	Corner radius controls
	•	Grid size option
	•	Apply controls via prompt modifiers

Acceptance Criteria
	•	مخفية افتراضيًا
	•	لا تكسر البساطة
	•	تغييرات دقيقة فقط

⸻

EPIC 8 — AI Error Intelligence (AI-Specific)

Goal: لا AI failure بدون تفسير.

Tasks
	•	Integrate AI Error Taxonomy
	•	Classify Gemini failures
	•	AI Error Panel
	•	Copy AI Debug Prompt
	•	Retry with smart guidance

Acceptance Criteria
	•	كل فشل له code + explanation
	•	dev يقدر يصلح بسرعة
	•	user لا يشعر بالضياع

⸻

EPIC 9 — Performance & Stability

Goal: أداة سريعة مهما كبر الاستخدام.

Tasks
	•	Cache SVG previews
	•	Debounce prompt calls
	•	AbortController لكل AI call
	•	Memory cleanup (object URLs)
	•	IndexedDB GC policy

Acceptance Criteria
	•	لا memory leaks
	•	switching سريع
	•	long sessions stable

⸻

EPIC 10 — Accessibility & Keyboard UX

Goal: أداة محترفة فعلاً.

Tasks
	•	Keyboard shortcuts:
	•	Generate
	•	Refine
	•	Export
	•	Undo
	•	Focus management
	•	ARIA labels
	•	Contrast validation

Acceptance Criteria
	•	usable بدون ماوس
	•	لا مشاكل contrast
	•	اجتياز accessibility basics

⸻

EPIC 11 — Documentation & Quality Gates

Goal: Tool قابلة للصيانة.

Tasks
	•	README feature-level
	•	Inline comments (why not what)
	•	Update architecture.md
	•	ESLint rules enforcement
	•	No file > 400 lines

Acceptance Criteria
	•	أي dev يفهم الأداة بسرعة
	•	code نظيف
	•	لا god-files

⸻

📊 SUCCESS METRICS
	•	Time to usable icon < 30s
	•	Avg iterations per icon ≥ 3
	•	Export rate > 70%
	•	Zero manual SVG cleanup

⸻

🧠 FINAL NOTE

IconSmith AI ليست:
	•	Image generator
	•	Toy feature

هي:
Vector Design Tool powered by AI


# PixelForge Studio | FINAL DIRECTIVE IMPLEMENTATION PROMPT
## IconSmith AI (SVG Icon Generator) Execution From Spec File

ROLE
You are a Staff Engineer + Product Engineer + AI Systems Architect + Skeptic Reviewer.
Your job is to convert a complete product spec into a working production-grade feature.

TARGET SPEC (MUST READ FIRST)
Read this file carefully, end-to-end, and treat it as the single source of truth:
`/Users/mamdouhaboammar/Downloads/pixelforge-studio (1)/icon-gen-tool.md`

GOAL
Implement the IconSmith AI tool exactly as specified, with:
- deep reasoning before coding
- strong grounding using Google, GitHub, Reddit
- modular architecture (no god-file)
- clean code (single responsibility)
- stable AI wiring (aiClient, error taxonomy, history)
- predictable UX states (empty, generating, result, refine, history, export)

NON NEGOTIABLE RULES
1) Read the spec file fully before writing any code.
2) Do not guess requirements not in the spec. If you must assume, label it clearly and keep it minimal.
3) No god-file. Keep each file single responsibility.
4) Any file over 400 lines must be split into smaller modules immediately.
5) Import hygiene:
   - Use relative imports only (./ and ../)
   - Remove unused imports
   - Prevent circular dependencies
6) Must integrate with:
   - aiClient wrapper (no direct Gemini calls from UI)
   - Event Bus events for the tool
   - IndexedDB history/versioning
   - AI error intelligence system (taxonomy + error panel + copy debug prompt)
7) UX must remain simple:
   - advanced options must be collapsed by default
   - iteration must preserve the previous icon unless explicitly changed
8) Add copyright header to every new source file:
© OpenOps Studio
Created by Mamdouh Aboammar
LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar

EXECUTION MODE
You will follow this exact sequence:
Plan -> Blueprint -> Detail -> QA -> Handoff
Do not skip steps. Do not jump to coding before Plan and Blueprint.

==================================================
STEP 1) PLAN (DEEP THINKING REQUIRED)
==================================================
A) Extract requirements from the spec file
- List functional requirements
- List non-functional requirements (performance, stability, UX simplicity)
- List data requirements (history, versions, metadata)
- List AI requirements (models, prompt shape, refinement rules)
- List integration requirements (Event Bus, aiClient, errors, IndexedDB)

B) Identify risks and unknowns
- SVG generation reality constraints with image model
- SVG cleaning/validation pipeline
- multi-step refinement state correctness
- storage size and performance

C) Decide MVP scope vs Next scope
- MVP must be fully functional end-to-end for one icon journey:
  create -> refine -> history -> export
- Next scope includes advanced controls and comparison

Output of Step 1 must be:
1) Plan summary
2) Assumptions list (if any)
3) Risk list with mitigation

==================================================
STEP 2) GROUNDING (MANDATORY)
==================================================
Search Google, GitHub, Reddit for 2025-2026 best practices for:
- Converting AI generated outputs into clean SVG
- SVG sanitization and security (XSS risks, sanitize libraries)
- Rendering SVG safely in React
- Export SVG and render PNG at multiple sizes
- IndexedDB versioning patterns for design tools
- AbortController and cancellation patterns for AI calls
- Event-driven feature orchestration patterns

Rules for grounding:
- Cite sources with links and dates
- Prefer official docs and high-quality repos
- Do not invent claims
- Summarize the top 5-10 most important findings and map them to PixelForge decisions

Output of Step 2 must be:
1) Findings list with links
2) Adopted decisions and why
3) Rejected options and why

==================================================
STEP 3) BLUEPRINT (ARCH + MODULE MAP)
==================================================
Produce a technical blueprint before coding:
A) Folder structure for the feature
- /features/icon-smith/ with the files listed in spec
- /ai/prompts/ icon prompt files
- Types, orchestrator, exporter, validators, UI components

B) Contracts
- Define IconRunSpec for aiClient.run
- Define Event Bus events for IconSmith
- Define IndexedDB schema for icon history and iterations
- Define error handling flow (AI errors and UI errors)

C) UI state machine
- Empty -> Generating -> Result -> Refining -> Export -> Saved
- Include cancellation and error branches

Output of Step 3 must be:
1) Module map
2) Interfaces/types
3) Event list
4) Data schema
5) State machine description

==================================================
STEP 4) IMPLEMENTATION TASK BREAKDOWN (ENGINEERING READY)
==================================================
Break work into Epics and Tasks with acceptance criteria, using the spec file.
You must include:
- files to create or modify
- clear responsibilities per file
- test plan per epic
- order of implementation (lowest risk first)

Minimum tasks:
1) Tool registration + route
2) UI shell + empty/generating/result states
3) Orchestrator wiring with Event Bus
4) aiClient integration + prompt registry
5) History persistence (IndexedDB)
6) Export pipeline (SVG and PNG sizes)
7) Error intelligence integration (taxonomy + panel + copy debug prompt)
8) QA checks and polishing

Output of Step 4 must be:
- Epic list
- Task list
- Acceptance criteria per task

==================================================
STEP 5) IMPLEMENT (CODE)
==================================================
Implement the plan exactly.
Rules:
- Implement incrementally
- Keep each file under 400 lines
- Add docs and comments focused on "why"
- Ensure imports are clean and relative
- No console logs in production paths
- Make the tool functional, not only UI

==================================================
STEP 6) QA (MUST PASS)
==================================================
You must run and document:
- Build success
- Typecheck success
- Lint success
- Manual QA checklist:
  - create icon
  - refine icon
  - cancel generation
  - history saves and restores
  - export SVG and PNG sizes
  - error state shows clear guidance
  - switching tools does not lose state

Also include edge cases:
- offline
- timeout
- rate limit
- invalid model response
- empty response
- schema mismatch

==================================================
STEP 7) HANDOFF (DELIVERABLES)
==================================================
Return:
1) What changed (summary)
2) New files list
3) How to use the tool (short)
4) Troubleshooting guide (AI errors, exports, history)
5) Next improvements backlog

FINAL DIRECTIVE
Read the spec file first, then execute the sequence above. Think deeply, ground decisions strongly, then implement cleanly and modularly.

COPYRIGHT HEADER REQUIRED ON ALL NEW FILES
© OpenOps Studio
Created by Mamdouh Aboammar
LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar