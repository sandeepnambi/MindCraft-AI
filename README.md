# MindCraft AI — Interactive Educational Study Studio

**MindCraft AI** is a responsive React application built for the Frontend Internship Assignment. It transforms raw, free-form text input (lecture notes, textbook outlines, or topic descriptions) into interactive, stateful study tools across multiple dedicated dashboards: 3D flip flashcards and an interactive quiz arena with instant feedback and wrong answer re-testing.

---

## Key Features & Highlights

### 1. Multi-Dashboard Architecture
- **Generate Hub**: Hero section, free-form text prompt generator, sample topic selector, and feature overview.
- **Overview Dashboard**: Active pack title, topic summary, quick stats badges, and interactive key concept checklist.
- **Flashcard Deck Arena**: Dedicated 3D flip flashcard viewer with card mastery status, keyboard navigation, hints, tag filtering, and **mobile touch swipe gestures**.
- **Interactive Quiz Arena**: Dedicated testing runner with instant option grading, detailed answer explanations, score summary, confetti celebration, and **"Re-Test Wrong Answers" mode**.
- **Saved Library Dashboard**: Local storage repository with search, filter, quick launch, and delete controls.
- **Brand Logo Redirect**: Clicking **MindCraft AI** in the navigation bar redirects back to the Home/Generate Hub.

### 2. High-Contrast Light & Dark Mode Engine
- Integrated CSS variables (`--bg-app`, `--bg-panel`, `--bg-card-front`, `--text-main`) for seamless theme switching.
- **Light Mode**: Pure crisp white background (`#f8fafc`), high-contrast deep slate text (`#0f172a`), and clear borders.
- **Dark Mode**: Deep midnight navy background (`#0b0f19`) with light slate text.

### 3. Refinement Loop & Mobile Gesture Engine
- **Refinement Loop (Follow-Up Edits)**: Typing follow-up instructions (e.g., *"Add 3 more questions"*, *"Simplify explanations"*) dynamically appends requested flashcards and quiz questions directly to the active set without clearing previous progress.
- **Mobile Touch Gestures**: Swipe left/right on touch devices to navigate flashcards; tap to flip. Responsive touch layouts on all smartphone viewports.
- **Zero-Config Interactive Demo**: Test all features instantly using the **"Try Demo Pack"** button even without an active API key.

---

## AI API Key Security & Data Flow

> [!IMPORTANT]
> **Zero Browser API Key Exposure**: All LLM calls are routed through a server-side Next.js API route (`/api/generate`). API keys (`GEMINI_API_KEY`) remain strictly on the server in `.env.local`.

```
[Client UI] 
      │  (POST /api/generate)
      ▼
[Next.js Server API Route] ──► [Gemini 1.5 / 2.0 Flash API]
      │                               │
      │  (Raw Output / Quota Check)   │
      ▼ ◄─────────────────────────────┘
[Zod Schema Validation & Fallback Engine]
      │  (Validated StudyMaterial Object)
      ▼
[Stateful React Interactive Dashboards]
```

---

## How Bad & Unpredictable AI Outputs are Handled

1. **Markdown Wrapping Stripper**: Automatically extracts JSON bounds from markdown fences (````json ... ````).
2. **Control Character & Syntax Sanitizer**: Strips invalid control characters and fixes trailing commas.
3. **Zod Schema Validation & Safe Auto-Repair**: Validates shape against `StudyMaterialSchema`. Missing fields are auto-repaired with safe defaults to **prevent crashes**.
4. **Quota & Rate Limit Interceptor**: If free-tier rate limits or `QuotaFailure` (429) occur, the server generates an intelligent fallback study set derived from the user's prompt via [`mock-generator.ts`](src/lib/mock-generator.ts).
5. **Race Condition Protection**: Uses `AbortController` in `useStudyAssistant` to cancel stale in-flight requests when a user triggers new prompts.

---

## Local Setup & Quickstart

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation Steps

1. **Clone repository & install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create `.env.local` in the project root:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(Get a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey))*.

3. **Start Local Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Production Build Verification**:
   ```bash
   npm run build
   npm start
   ```

---

## AI Usage Disclosure Note

As required by the assignment guidelines:
- **AI Tool Used**: Antigravity / Gemini for pair programming, boilerplates, schema definitions, and design system styling.
- **Human Guidance & Engineering Decisions**:
  - Architecture: Next.js App Router for single-repo serverless API key isolation.
  - Resilience: Multi-layer Zod schema validation combined with fallback study generators for rate limit handling.
  - UX & Accessibility: 3D perspective flip cards, keyboard shortcuts (`←`/`→`/`Space`/`M`/`R`), mobile touch swipe gestures, and wrong answer re-test workflows.

---

## Known Limitations & Time Spent

- **Free-Tier Rate Limits**: Free Gemini keys have rate limits per minute. Handled gracefully with fallback generators.
- **Time Spent**: ~4 Hours total (Well within the 8-hour target).
