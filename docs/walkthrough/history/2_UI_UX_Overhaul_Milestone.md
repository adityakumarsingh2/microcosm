# Walkthrough 2 — UI/UX Overhaul Milestone

**Date:** July 26, 2026  
**Time:** ~afternoon (IST)  
**Status:** Completed  
**Phase Context:** Between Phase 5 (Python AI Service Foundation) and Phase 6 (Basic RAG)

---

## 1. Overview

This milestone was a full UI/UX overhaul of the Microcosm client before moving into Phase 6. The goal was to close the gap between the functional but rough foundation-era UI and a polished, production-minded product experience.

No backend changes were made. All work was confined to the React frontend — the CSS design system, the workspace shell, the auth screens, and the Tiptap editor component.

### What was accomplished

- Replaced an ad-hoc accumulation of CSS rules with a proper, token-driven design system.
- Rebuilt the workspace app shell with a cleaner sidebar hierarchy, an improved topbar, and a redesigned AI Companion panel.
- Rebuilt the auth page to properly use the new CSS structure and improve the marketing copy layout.
- Rebuilt the Tiptap editor component with a better toolbar, a config-driven knowledge status pill, and improved save state UX.
- Verified the full build passes with zero TypeScript errors.

---

## 2. Motivation

The existing CSS had grown organically across multiple development sessions. Several issues had accumulated:

- Duplicate and conflicting class definitions (e.g., `.app-shell` declared twice, `.sidebar` overridden mid-file).
- No consistent spacing or radius scale — values like `border-radius: 14px`, `12px`, `999px` were used interchangeably with no token.
- Save state transitions were broken: the `scheduled → saving → saved` pipeline was not correctly wired — `isSaving` toggling did not cleanly drive the state machine.
- The `KnowledgePill` was an inline conditional string instead of a component, making it hard to maintain.
- The companion panel used inline styles and hardcoded color strings instead of CSS variables.
- The auth page used CSS classes (`auth-shell`, `auth-panel`, `auth-copy`, `auth-card`) inconsistently — the JSX class names did not fully match what was defined in the stylesheet.
- The topbar displayed a hardcoded string "Microcosm" instead of the active workspace name.
- The companion chat had no send button — it only supported Enter key submission, which is not obvious to users.
- Chat auto-scroll was absent — new messages did not scroll into view.

---

## 3. Files Changed

### Frontend

---

#### `client/src/styles/index.css` — [MODIFY]

Complete rewrite. The file was restructured into clearly labeled sections:

**Design token system (`：root`)**
- Added `--font-sans`, `--font-mono`, `--font-serif` variables to centralize font stacks.
- Added a radius scale: `--r-sm` (6px), `--r-md` (10px), `--r-lg` (14px), `--r-xl` (18px), `--r-pill` (9999px).
- Added transition constants: `--ease`, `--t-fast` (120ms), `--t-mid` (220ms).
- Added shadow tokens: `--shadow-sm`, `--shadow-md`, `--shadow-lg`.
- Added glow tokens: `--glow-orange`, `--glow-blue`.
- Introduced `--text-2` as a secondary text color (between `--text` and `--muted`) for body copy.
- Added `--border-mid` between `--border` and `--border-strong`.
- Added per-accent surface variables: `--orange-s`, `--blue-s`, `--purple-s`.

**Body background**
- Replaced the two radial gradients with three — added a blue gradient at the bottom-left for depth.
- Added `background-clip` text for WebKit in gradient text elements.

**Sidebar**
- Removed the double declaration of `.app-shell` and `.sidebar`.
- Sidebar padding changed to `0 12px 16px` (top padding removed — brand-row handles its own top padding).
- `.brand-row` uses its own `padding: 18px 4px 16px` rather than relying on parent padding.
- `.primary-nav` and `.sidebar-section` now use `flex-direction: column` explicitly.
- `.sidebar-inline-action` width/height reduced from 25px to 22px for better visual proportion.
- Active page row now uses a 3×14px left border bar (orange) instead of `::before` dot — more visible at small font sizes.
- `.section-list` and `.page-list` left-border indentation preserved but gap reduced from 4px to 1px between items.

**Workspace area**
- `.workspace` changed to `display: flex; flex-direction: column` so it fills height correctly.
- `.topbar` split into `.topbar-left` for the text content and keeps the button on the right.
- `.topbar-title` replaces the raw `h1` — uses `var(--font-serif)`, `1.9rem`, `letter-spacing: -0.02em`.
- `.primary-button` changed from `background: linear-gradient(#ff7a2a, #ff9d26)` (solid orange) to a semi-transparent orange tinted background with an orange border and orange text — less aggressive, more consistent with the dark theme.
- `.editor-panel` no longer has `padding` — padding is handled inside `.page-meta` and `.editor-wrap`.
- `.page-meta` now sits inside `.editor-panel` with `padding: 14px 20px 0`.
- `.editor-wrap` has `margin: 12px` to give breathing room inside the panel.

**Editor content typography**
- `h1`: `2.2rem` (was `2.6rem`), `letter-spacing: -0.02em` added.
- `h2`: `1.55rem` (was `1.7rem`), top margin tightened.
- `p`: `font-size: 1rem`, `line-height: 1.7`, `margin: 0.2em 0 0.4em` (was 0.25em both).
- `blockquote`: border changed from purple to `var(--purple)`, paragraph color set to `var(--muted)`.
- `pre` / `code`: added explicit border, background, padding, and `var(--font-mono)` stack.
- Task list: explicit `list-style: none; padding-left: 0` for `ul[data-type="taskList"]`.

**Save state pills**
- Each state now has a `::before` pseudo-element dot (5px circle) that matches the state color.
- `scheduled` dot pulses with a 1s `pulse` animation (opacity 1→0.3→1).
- `saving` dot pulses faster (0.6s).
- Added `saving` as an explicit fourth state class (was previously mapped to `scheduled` in the old code).

**Knowledge pill**
- `not_indexed` state: neutral border/color (previously unstyled / no class applied).
- Icons are now rendered inline within the pill via the React component — the CSS only handles color/border theming.

**AI Companion panel**
- Removed all inline `style={}` color strings from the companion panel JSX (they were moved to CSS classes).
- `.neo-welcome` wrapper for the empty chat state.
- `.neo-welcome-msg` for the initial greeting bubble.
- `.neo-suggestions-label` for the "Suggested" heading row.
- `.neo-chips` flex column container for suggestion buttons.
- `.neo-chip` redesigned: no longer uses `font-family: Space Mono` inline — uses `var(--font-mono)` via CSS. Removed `transform: translateX` hover — replaced with `translateX(2px)` slide.
- `.neo-thinking` for the animated dots loading indicator.
- `.neo-thinking-dots` with 3 `span` children, each with `dotBounce` keyframe animation (staggered 0.2s each).
- `.neo-input-row` replaces `.neo-input-box` — now uses `display: flex` with an inline send button.
- `.neo-send-btn`: 28×28 grid button with orange tint, disabled state at `opacity: 0.35`.
- `.neo-status` has a `.generating` modifier that turns it blue when the AI is responding.
- `.neo-header-title` uses gradient text (orange → purple) via `-webkit-background-clip: text`.

**Auth page**
- `.auth-shell` changed from `grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.85fr)` to `1fr 420px` — fixed right column, fluid left.
- `.auth-copy` padding changed to `60px 64px` (was `48px`).
- `.auth-panel` is now a plain flex column (`justify-content: center`) — no longer uses `.auth-card` as an inner wrapper.
- `.auth-proof-grid` items renamed to `.auth-proof-card` — now uses `flex-direction: column` and `gap: 8px`.
- `.auth-form-header` is a new wrapper `div` around the kicker label and title.
- `.auth-section-label` replaces `.section-label` to avoid collision with sidebar label class.
- `.auth-form-title` replaces the raw `h2` for the form heading.
- `.auth-eyebrow` is a new class for the monospace eyebrow line on the copy side.
- `.auth-headline` replaces the raw `h1` on the copy side — uses `clamp(2.4rem, 4vw, 3.6rem)`.
- `.auth-brand` replaces `.brand-mark` inside auth context to avoid sidebar brand style bleed.
- `.auth-error` now uses `display: flex; align-items: center; gap: 8px` to accommodate the `AlertCircle` icon.

**Slash command menu**
- `.slash-menu-item.is-selected` now gets a blue tinted background instead of the generic hover style.
- `.slash-menu-icon` hover state tied to `.is-selected` for the icon background.

**Onboarding overlay**
- `.onboarding-card` border changed from `rgba(255,255,255,0.08)` to `var(--border-mid)`.
- Icon container background changed to `var(--blue-s)`.

**New utility**
- `@keyframes spin` added for the `Loader2` rotating spinner icon used during saving and image upload.

---

#### `client/src/modules/workspace/WorkspaceApp.tsx` — [MODIFY]

**Imports**
- Replaced `ChevronDown` with `ChevronRight` (rotates to indicate expanded state).
- Added `SendHorizontal` (send button icon), `Zap` (companion header icon), `useRef`.
- Removed `Layers3`, `Image`, `Image as ImageIcon` (not needed in workspace shell).
- Removed all `motion.button` and `AnimatePresence` from suggestion chips — replaced with `motion.div` wrapping `neo-chip` buttons for lighter animation.

**Topbar**
- `h1` replaced with `<h1 className="topbar-title">`.
- The static text "Microcosm" replaced with `activeWorkspace?.name` — the topbar now reflects the selected workspace.
- The raw `<div>` wrapping replaced with `<div className="topbar-left">`.

**Sidebar notebook chevron**
- `ChevronDown` replaced with `ChevronRight` with an inline `transform: rotate(90deg)` applied when the notebook is active — gives a natural expand/collapse affordance.
- Transition `transition: "transform 180ms ease"` applied inline.

**Companion panel header**
- `// CHATBOT` label replaced with `<div className="neo-header-title"><Zap size={13} /> AI Companion</div>`.
- Status span uses `neo-status${chatMutation.isPending ? " generating" : ""}` class modifier.
- Status text changed from `GENERATING...` / `READY` to `Generating` / `Ready` (sentence case, no all-caps).

**Companion suggestions**
- Removed `AnimatePresence` around individual chips — replaced with individual `motion.button` with `initial={{ opacity: 0, x: -8 }}` entrance.
- Each chip now has an explicit icon (`BookOpen`, `Sparkles`, `FileText`) rendered in a `<span className="neo-chip-icon">`.
- Chip click handler simplified: sets `chatInput` then focuses `#neo-input`.

**Chat history**
- `chatHistory.length === 0` block restructured into `<div className="neo-welcome">` containing:
  - `.neo-welcome-msg` for the greeting bubble.
  - `.neo-suggestions-label` with `<Sparkles size={11} />`.
  - `.neo-chips` wrapper for chip buttons.
- `chatMutation.isPending` block changed from a plain text bubble to a `<div className="neo-thinking">` with `<div className="neo-thinking-dots"><span/><span/><span/></div>`.
- `<div ref={chatBottomRef} />` added at the bottom of the history container.
- `useEffect` auto-scrolls `chatBottomRef.current` into view on `chatHistory` and `chatMutation.isPending` changes.

**Send button**
- `.neo-input-box` replaced with `.neo-input-row`.
- The bold `>` prefix character removed.
- `<button className="neo-send-btn">` with `<SendHorizontal size={14} />` added after the input.
- Button `disabled` when `chatInput` is empty or `chatMutation.isPending`.
- `handleSendChat` now trims input before checking emptiness.

**Empty editor state**
- `<h2>` and `<p>` unchanged in content but wrapped properly inside the new `.editor-empty-state` div.
- Action buttons now include `<Plus size={13} />` icons.

**Page meta breadcrumb**
- Changed from `<span>/</span>` separators to `<ChevronRight size={11} />` icons.
- Added `activeSection?.title` as a new breadcrumb segment between notebook and page.

**Onboarding overlay**
- `OnboardingOverlay` is extracted to a named function above `WorkspaceApp`.
- Input `placeholder` updated to `"e.g. Personal, Engineering, Research…"`.
- Button content conditionally renders spinner text vs. Sparkles icon.

---

#### `client/src/modules/auth/AuthPage.tsx` — [MODIFY]

**Imports**
- Added `AlertCircle` from lucide-react for the error banner icon.
- Removed `ArrowRight` from the disabled state (only renders when not submitting).
- Added `FileText`, `Search` for the two new feature cards.

**Feature cards**
- Replaced two hardcoded `<div>` feature entries with a `FEATURES` constant array (defined outside the component).
- Array contains `{ icon, title, desc }` objects — renders via `.map()` into `.auth-proof-card` divs.
- This makes adding/removing/reordering feature cards a one-line change.

**Left column structure**
- `<div className="brand-mark">` → `<div className="auth-brand">` to prevent style bleed from sidebar `.brand-mark`.
- Added `<p className="auth-eyebrow">// knowledge operating system</p>` above the headline.
- `<h1>` → `<h1 className="auth-headline">` to use the new auth-specific serif heading style.
- `<p className="auth-lede">` content rewritten to be more descriptive and specific.

**Right column structure**
- Outer `<section>` class changed from `"auth-panel auth-card"` to `"auth-panel"` — inner `.auth-card` wrapper removed.
- Replaced raw `<p className="section-label">` with `<p className="auth-section-label">`.
- Replaced raw `<h2>` with `<h2 className="auth-form-title">`.
- Both wrapped in `<div className="auth-form-header">`.

**Form inputs**
- Added `autoComplete="name"` on the name field.
- Added `autoComplete="email"` on the email field.
- Added `autoComplete="new-password"` on the password field for register mode, `"current-password"` for login mode.
- `autoFocus` on name field for register mode, email field for login mode.
- Password placeholder changed to `"Your password"` in login mode (was `"At least 8 characters"` for both).

**Error banner**
- Changed from plain `<div className="auth-error">{error}</div>` to include `<AlertCircle size={15} style={{ flexShrink: 0 }} />` before the message text.

**Auth switch link**
- "Login" text changed to "Sign in" to match the submit button label.

---

#### `client/src/modules/editor/MicrocosmEditor.tsx` — [MODIFY]

**Imports**
- Added: `Loader2`, `CheckCircle2`, `Clock`, `AlertCircle`, `Database` from lucide-react.
- Removed: `Heading1`, `Heading2`, `List`, `CheckSquare`, `Quote` from the main import (they were already used — kept, just reorganized).

**`KnowledgePill` component (new)**
- Extracted from inline JSX into a standalone `KnowledgePill({ status })` function.
- Backed by `KNOWLEDGE_CONFIG` — a `Record<KnowledgeStatus, { label, icon, className }>` constant.
- Each status maps to: a label string, a lucide icon node, and a CSS class name.
- `not_indexed` → `Database` icon, neutral class.
- `pending` → `Clock` icon, `.knowledge-pill.pending`.
- `indexed` → `CheckCircle2` icon, `.knowledge-pill.indexed`.
- `failed` → `AlertCircle` icon, `.knowledge-pill.failed`.
- `title` attribute on the pill shows `"Knowledge layer: {status}"` on hover.
- Pill only renders in the toolbar when `knowledgeStatus` is present AND is not `"not_indexed"` (to avoid showing "Not indexed" noise on every page before RAG exists).

**`SAVE_LABELS` map (new)**
- `Record<SaveState, string>` constant replaces the ternary chain in the old save label rendering.

**`SaveState` type (new)**
- Explicit union type: `"saved" | "dirty" | "scheduled" | "saving"` replaces informal string usage.

**Save state machine fixes**
- Old code: `if (!isSaving && saveState === "scheduled") setSaveState("saved")` — this skipped the `saving` intermediate state entirely.
- New code:
  - `isSaving && saveState === "scheduled"` → transition to `"saving"`.
  - `!isSaving && saveState === "saving"` → transition to `"saved"`.
- This means the save indicator now correctly shows `Saving` while the network request is in flight, then `Saved` when it completes.

**Toolbar restructure**
- `.toolbar-left` now contains the `// page` monospace label and the `KnowledgePill`.
- `.toolbar-actions` contains: save state span, a `.toolbar-divider`, the Image button, and the Save now button.
- `Loader2` spinner rendered inside save state span when `effectiveSaveState === "saving"`.
- `effectiveSaveState` derived value: if `isSaving` prop is true, force display to `"saving"` regardless of internal state (handles the case where the parent mutation starts before state transitions).
- Image button now shows `<Loader2> Uploading` during upload vs `<ImageIcon> Image` at rest.
- Save now button `disabled` condition: `!editor || disabled || isSaving || saveState === "saved"` — disabled when already saved (no-op prevention).

**`blocksToDocument` refactor**
- `if/else` chain replaced with a `switch` statement on `block.type`.
- Empty content arrays `[]` used instead of absent `content` key to prevent Tiptap warnings on empty blocks.

**`documentToBlocks` refactor**
- `if/else` chain replaced with a `switch` statement on `node.type`.
- Empty paragraph filter changed from `!text.trim()` returning `null` to an explicit `default: { }` block with the null return inside.
- `previousBlocks` parameter removed — it was unused in the conversion logic.

**`handleImageUpload` cleanup**
- `catch (err)` changed to `catch` (unused variable removed).
- Alert message simplified.

---

## 4. Verification

### TypeScript type check
```
npx tsc --noEmit
Exit code: 0 — no errors
```

### Vite production build
```
npx vite build
✔ built in 14.69s
Exit code: 0 — build succeeded
```

The only output was the expected chunk size warning for the Tiptap/editor bundle, which is a known pre-existing condition documented in the foundation walkthrough. No new warnings were introduced.

### Manual checklist (run locally before committing)
The following flow should be verified in the browser:

1. Open `http://127.0.0.1:5173/register` — confirm two-column layout, four feature cards, error banner shows icon on bad input.
2. Register and confirm redirect to `/app`.
3. Onboarding overlay appears — enter a notebook name, confirm workspace/notebook/section/page are created.
4. Sidebar shows notebook with right-pointing chevron; clicking expands sections.
5. Topbar shows the workspace name (not a hardcoded string).
6. Open a page — editor loads with content.
7. Type in the editor — save state transitions: `Saved → Unsaved → Queued → Saving → Saved`.
8. Click Image in toolbar — file picker opens; uploaded image appears in editor.
9. Knowledge pill in toolbar: visible only when `knowledgeStatus` is `pending`, `indexed`, or `failed`.
10. Type in companion input and press Enter or click send button — message appears, thinking dots animate, AI response renders with markdown.
11. Companion auto-scrolls to the latest message.
12. Suggestion chips load with icons; clicking one populates the input and focuses it.

---

## 5. Known Limitations (Unchanged from Before)

- No Qdrant/RAG integration — `knowledgeStatus` will remain `not_indexed` for all pages until Phase 6.
- Companion responds to raw prompts only — no workspace context injection yet (Phase 7).
- No chat history persistence — conversation resets on page refresh.
- Chunk size warning on Vite build for the editor bundle — pre-existing, Phase 6 will address with route-level code splitting.
