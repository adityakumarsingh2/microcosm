# Microcosm Design System

Version: 1.0 Draft  
Status: Design Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines the initial design direction for Microcosm. The product should feel like a focused knowledge workspace: calm, precise, intelligent, and built for long sessions of thinking and writing.

---

## 2. Brand Direction

Name: Microcosm  
Category: AI-native Knowledge Operating System  
Tagline: Your knowledge. Connected. Alive.

Brand feeling:

- Intelligent
- Calm
- Structured
- Personal
- Deep
- Trustworthy

Microcosm should not feel like a flashy AI toy. It should feel like a serious workspace for learning and thought.

Visual inspiration should come from Aditya Kumar Singh portfolio articles section: dark editorial canvas, quiet borders, code-like details, orange/blue/purple accents, and a classy writing-first atmosphere. Microcosm should inherit the essence, not copy the portfolio literally.

---

## 3. UI Principles

- Prioritize writing and reading comfort.
- Keep navigation predictable.
- Keep AI visible but not intrusive.
- Use restrained visual styling.
- Avoid oversized marketing UI inside the app.
- Avoid decorative gradients and noisy backgrounds.
- Use whitespace to support focus, not emptiness.
- Make common actions easy to find.

---


---

## 3.1 Portfolio-Inspired Theme Direction

Microcosm should use the visual essence of the portfolio articles section as its starting identity.

Core visual traits:

- Near-black background
- Subtle grid/noise or barely visible texture
- Thin neutral borders
- Orange primary accent
- Blue secondary accent
- Purple AI/knowledge accent
- Monospace labels and metadata
- Editorial serif display headings for marketing and article-like surfaces
- Clean sans-serif body/UI text for app workflows
- Spacious, calm layouts
- Minimal but precise interaction states

This theme is a good fit because Microcosm is a knowledge product. The portfolio article design already communicates engineering, writing, research, depth, and personal taste. That gives Microcosm a more original identity than a generic SaaS dashboard.

However, the app must adapt the theme for long-term usability.

Use the portfolio style strongly in:

- Landing page
- Dashboard hero moments
- Article/document reading mode
- Empty states
- AI Companion identity
- Knowledge graph visual language
- Public/share pages later

Use a quieter version inside:

- Editor
- Sidebar navigation
- Forms
- Settings
- Daily note-taking workflows

Important constraint:

> The product should feel inspired by the portfolio, not trapped inside a portfolio page.

The editor must remain comfortable for long writing sessions. Large decorative headings, heavy contrast, and strong glow effects should be reduced in core app surfaces.

## 4. Layout System

Core app layout:

```text
Sidebar | Editor | Companion
```

Recommended proportions:

- Sidebar: 260-300px
- Editor: flexible, max readable width
- Companion: 320-380px

The editor should remain the visual center.

---

## 5. Color Direction

Microcosm should use a dark-first palette inspired by the portfolio articles section.

Suggested token direction:

```text
background.main      #030303 / near black
background.subtle    #080808
surface.base         #0b0b0d
surface.elevated     #111114
surface.hover        #19191c
border.subtle        rgba(255,255,255,0.10)
border.strong        rgba(255,255,255,0.28)
text.primary         #f5f2eb
text.secondary       #b8b8b8
text.muted           #777777
accent.orange        #ff8a2a
accent.blue          #5aa7ff
accent.purple        #a970ff
accent.green         #22c55e
error                #ef4444
warning              #f59e0b
```

Primary accent usage:

- Orange: primary actions, active bullets, important progress states
- Blue: links, code-like identity, navigation highlights
- Purple: AI Companion, semantic search, knowledge intelligence
- Green: success and completed processing

Avoid a one-note palette. The app should not become only orange, only purple, or only dark slate.

Design rule:

> Dark is the atmosphere. Orange, blue, and purple are signals.
---

## 6. Typography

Microcosm should use a mixed typography system inspired by the portfolio.

Recommended roles:

- Editorial serif for brand moments, public pages, article reading headings, and major dashboard moments
- Clean sans-serif for app UI, navigation, forms, buttons, and editor body
- Monospace for metadata, command labels, code blocks, timestamps, breadcrumbs, and technical accents

Requirements:

- Highly readable editor typography
- No viewport-based font scaling
- No negative letter spacing
- Clear hierarchy between page title, headings, body, captions, and UI labels
- Avoid oversized display typography inside dense app panels

Suggested roles:

- Brand display
- Page title
- Heading 1
- Heading 2
- Body
- Code
- Caption
- Sidebar label
- Button label
- Metadata mono
---

## 7. Components

V1 component set:

- Button
- IconButton
- Input
- Textarea
- Menu
- Dropdown
- Tooltip
- Modal
- SidebarItem
- TreeItem
- PageHeader
- EmptyState
- LoadingState
- ErrorState
- CompanionPanel
- SourceCitation
- EditorToolbar
- SlashCommandMenu

Use lucide-react icons where possible.

---

## 8. Editor Design

The editor should feel minimal and direct.

Important interactions:

- Slash command for blocks
- Floating menu on selection
- Image resize handles
- Code block language selector
- Save state indicator

Do not overload the editor with permanent toolbars if contextual controls are better.

---

## 9. Companion Design

The Companion sidebar should feel helpful, not noisy.

Sections:

- Ask
- Current context
- Sources
- Related notes
- Insights later

The Companion should interrupt rarely. Proactive suggestions should be high-signal.

---

## 10. Accessibility

V1 should support:

- Keyboard navigation for major flows
- Sufficient color contrast
- Focus states
- Clear button labels
- Tooltips for icon-only controls
- Form validation messages

---

## 11. Responsive Behavior

Desktop is the primary V1 target.

Tablet/mobile behavior:

- Sidebar collapses
- Companion becomes drawer
- Editor remains readable

Mobile app is out of MVP scope, but the web app should not be unusable on smaller screens.

---

## 12. Future Design Work

- Logo exploration
- Full token system
- Component library
- Landing page identity
- Knowledge graph visual language
- AI status animations
- Dark mode

