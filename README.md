<div align="center">

  <a href="https://github.com/ABHiiiCHOUHAN/my-svelte-app">
    <img src="static/assets/brand/footer-logo.png" alt="YOUNIQUE Design Studio Logo" width="420" />
  </a>

# YOUNIQUE Design Studio

**DEFY THE DEFAULT.**

A high-contrast, neobrutalist creative agency website and interactive portfolio built with **SvelteKit 2**, **Svelte 5**, **Three.js**, **OGL**, and **GSAP**.

  <p>
    <img src="https://img.shields.io/badge/Svelte-5-FF3E00?style=for-the-badge&logo=svelte&logoColor=white" alt="Svelte 5" />
    <img src="https://img.shields.io/badge/SvelteKit-2-FF3E00?style=for-the-badge&logo=svelte&logoColor=white" alt="SvelteKit 2" />
    <img src="https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 7" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Three.js-0.183-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/GSAP-3.14-88CE02?style=for-the-badge&logo=greensock&logoColor=black" alt="GSAP" />
  </p>

  <p>
    <a href="#overview">Overview</a> •
    <a href="#interactive-service-showcases">Showcases</a> •
    <a href="#features">Features</a> •
    <a href="#project-structure">Structure</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#environment-variables">Environment</a>
  </p>

</div>

---

## Overview

This repository powers the **YOUNIQUE Design Studio** web platform — combining bold editorial typography, tactile neobrutalist visuals, and custom interactive showcases for every creative discipline.

It ships as a full-stack SvelteKit application with:

- A kinetic, animated landing experience (`DEFY THE DEFAULT`)
- Dedicated interactive showcase canvases for all **7 core services**
- A 3D interactive **Logofolio** dome
- An editorial **Blog** with rich formatting and `HOT` highlights
- Private, passcode-protected **Client Review Decks** with live feedback submission
- A session-authenticated **Admin Dashboard** for managing content, reviews, slides, decks, messages, and site settings (including maintenance mode)

---

## Interactive Service Showcases

Each service in `/work/[id]` renders a custom, tactile stage rather than a static image grid:

| Service                     | Component                    | Experience                                                                            |
| --------------------------- | ---------------------------- | ------------------------------------------------------------------------------------- |
| **Brand Identity**          | `ServiceCaseStudyHUD.svelte` | High-contrast identity boards, typography specimens, and brand system highlights      |
| **Digital Experiences**     | `DigitalStage.svelte`        | Interactive zoomable web-system showcase on an edge-to-edge blueprint grid            |
| **Social Media Management** | `CircularGallery.svelte`     | WebGL/OGL circular carousel with click-to-zoom focus and kinetic brand story callouts |
| **Video Editing**           | `VideoReelStudio.svelte`     | Interactive reel deck with YouTube facade players and neobrutalist controls           |
| **Graphics & Print**        | `PaperCrumple.svelte`        | Pannable & zoomable tactile print canvas with drag affordances                        |
| **3D Models**               | `ModelStudioViewport.svelte` | Three.js interactive 3D viewport experience                                           |
| **Packaging Design**        | `DriftWall.svelte`           | Full-bleed drifting perspective wall with click-to-center zoom                        |

---

## Features

- **Kinetic Typography & Custom Fonts** — Self-hosted typography system (`Bricolage Grotesque`, `Rubik Mono One`, `Space Mono`, `Unbounded`, `Nauryz`, `LLPIXEL`, and display fonts) organized per route under `static/fonts/` and `src/lib/styles/fonts/`.
- **Light & Dark Theme Support** — Contrast-tuned styling across sections, HUD elements, and interactive service pages.
- **Editorial Blog** — Articles loaded from `src/lib/data/posts.json`, formatted via `blogFormat.js`, sanitized through `isomorphic-dompurify` and `sanitize-html`, with `HOT` badges on featured posts.
- **Client Voices & Stats** — Draggable, auto-playing testimonial cards (`ReviewsSection.svelte`) paired with animated count-up statistics (`SkillsSection.svelte`).
- **Private Client Decks** (`/deck/[client]`) — Token/auth-protected client review rooms (`deckAuth.js`) supporting star ratings and written feedback via `/api/decks/[slug]/feedback`.
- **Admin CMS** (`/admin`) — Cookie-session authenticated dashboard protecting all mutating API endpoints (`/api/posts`, `/api/projects`, `/api/reviews`, `/api/slides`, `/api/decks`, `/api/messages`, `/api/settings`) via `src/hooks.server.js`.
- **Built-in Safeguards** — Request rate limiting (`src/lib/server/rateLimit.js`), HTML sanitization (`src/lib/sanitize.js`), maintenance mode routing (`/maintenance`), and custom error pages.
- **Zero-Database Architecture** — Structured JSON file storage (`src/lib/server/jsonStore.js`) under `src/lib/data/` for lightweight hosting and straightforward backups.

---

## Tech Stack

| Category    | Technology                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------- |
| Framework   | [SvelteKit 2](https://svelte.dev/docs/kit) + [Svelte 5](https://svelte.dev)                       |
| Build Tool  | [Vite 7](https://vite.dev)                                                                        |
| Styling     | [Tailwind CSS v4](https://tailwindcss.com) + Scoped Component CSS                                 |
| Motion & 3D | [GSAP 3](https://gsap.com), [Three.js](https://threejs.org), [OGL](https://github.com/oframe/ogl) |
| Security    | `isomorphic-dompurify`, `sanitize-html`, HMAC Session Auth, Rate Limiting                         |
| Formatting  | Prettier (`prettier-plugin-svelte`, `prettier-plugin-tailwindcss`)                                |
| Adapter     | `@sveltejs/adapter-auto`                                                                          |

---

## Project Structure

```text
my-app/
├── src/
│   ├── hooks.server.js          # Auth, API protection & maintenance-mode middleware
│   ├── app.html                 # Root HTML shell
│   ├── lib/
│   │   ├── actions/             # Svelte actions (e.g. inView)
│   │   ├── blogFormat.js        # Blog content formatting utilities
│   │   ├── components/          # Hero, work, blog, reviews & 7 interactive service stages
│   │   ├── data/                # JSON stores (posts, projects, reviews, decks, settings, slides)
│   │   ├── sanitize.js          # HTML sanitization helpers
│   │   ├── server/              # auth, deckAuth, jsonStore, rateLimit
│   │   └── styles/fonts/        # Route-scoped font declarations
│   └── routes/
│       ├── +page.svelte         # Home (kinetic hero & showcase sections)
│       ├── work/                # Portfolio index & /work/[id] interactive showcases
│       ├── logofolio/           # 3D interactive logofolio dome
│       ├── blog/                # Blog listing & /blog/[id] article pages
│       ├── deck/[client]/       # Password-protected client review decks
│       ├── admin/               # Authenticated dashboard & login/logout routes
│       ├── api/                 # REST endpoints for posts, projects, reviews, decks, messages, settings
│       ├── about/               # Studio overview
│       ├── contact/             # Contact form & booking links
│       ├── legal/               # Legal, privacy & terms pages
│       └── maintenance/         # Maintenance mode landing page
└── static/
    ├── assets/
    │   ├── brand/               # Logos, grid textures & UI imagery
    │   ├── blog/                # Blog cover artwork
    │   └── reviews/             # Client avatars & placeholders
    └── fonts/                   # Self-hosted WOFF/TTF/OTF font assets
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** (or `pnpm` / `bun`)

### Installation

```bash
git clone git@github.com:ABHiiiCHOUHAN/my-svelte-app.git
cd my-svelte-app
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PUBLIC_CONTACT_EMAIL=hello@younique.studio
PUBLIC_SITE_NAME=YOUNIQUE

# Admin Dashboard Authentication Credentials
ADMIN_PASSWORD=your_strong_admin_password_here

# Generate a random 64-char hex string:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
ADMIN_SESSION_SECRET=your_32_bytes_random_secret_here
```

> **Note:** Never commit your `.env` file or secret keys to version control.

### Development

```bash
npm run dev
```

### Available Scripts

| Command           | Description                             |
| ----------------- | --------------------------------------- |
| `npm run dev`     | Start the local Vite development server |
| `npm run build`   | Build the production bundle             |
| `npm run preview` | Preview the production build locally    |
| `npm run lint`    | Check code formatting with Prettier     |
| `npm run format`  | Auto-format the codebase with Prettier  |

---

## Connect

<p>
  <a href="https://cal.com/youniqueprod">Book a Call</a> •
  <a href="https://www.instagram.com/younique.prod">Instagram</a> •
  <a href="https://www.linkedin.com/company/125604098/">LinkedIn</a> •
  <a href="https://x.com/YOUNIQUEPROD1">X (Twitter)</a> •
  <a href="mailto:theyouniquedesign@gmail.com">Email</a>
</p>

---

<div align="center">
  <sub>Built by <strong>YOUNIQUE Design Studio</strong> — Defy the Default.</sub>
</div>
