# Quant CEO Intelligence Dashboard

> A precision intelligence cockpit designed for quantitative fund CEOs — delivering actionable signals through 8 specialized views powered by a modular AI Skill routing system.

## Overview

This project consists of two integrated layers:

### A. Web Dashboard (`website/`)

A single-page dark-mode intelligence dashboard with 8 views:

| View | Description |
|------|-------------|
| **Brief** | Weekly action priorities & P0 items |
| **Intent Model** | CEO's current strategic focus modeling |
| **Competitors** | Quant peer landscape + AI capability matrix |
| **Regulatory** | Compliance radar & regulatory updates |
| **AI Radar** | AI industry dynamics tracking |
| **VC Radar** | Venture portfolio monitoring |
| **Research** | Academic paper tracking & alerts |

**Tech Stack**: Pure HTML/CSS/JS, zero build tools, Chart.js (CDN), dark theme with quant green (`#22C55E`)

**Features**:
- 6-workstream filtering (L1-L6)
- Light/dark theme toggle
- Card read-status persistence (localStorage)
- NEW badge system for unread items
- Responsive layout

### B. AI Skill System (`quant-ceo-assistant/`)

A Codeflicker Skill routing system with a master router and 6 specialized sub-skills:

- `dashboard-steward` — Data update orchestration
- `lp-comms` — LP communication intelligence
- `meeting-brief` — Meeting intelligence preparation
- `quant-intel` — Quantitative strategy intelligence
- `research-radar` — Academic paper monitoring
- `vc-fast-eval` — Venture deal fast evaluation

## Project Structure

```
CEO dashboard/
├── quant-ceo-assistant/
│   ├── SKILL.md              # Master router skill
│   ├── references/           # Background knowledge (excluded from public repo)
│   ├── dashboard-steward/    # Data steward sub-skill
│   ├── lp-comms/             # LP communications sub-skill
│   ├── meeting-brief/        # Meeting brief sub-skill
│   ├── quant-intel/          # Quant intelligence sub-skill
│   ├── research-radar/       # Research radar sub-skill
│   ├── vc-fast-eval/         # VC evaluation sub-skill
│   └── website/              # Web dashboard application
│       ├── index.html
│       ├── app/              # JavaScript application
│       ├── data/             # JSON data files
│       └── styles/           # CSS stylesheets
```

## Running Locally

No build step required. Simply open `website/index.html` in a browser, or serve with:

```bash
cd quant-ceo-assistant/website
python3 -m http.server 8080
# Open http://localhost:8080
```

## Data Updates

The `data/` directory contains JSON files that drive all dashboard views. Updates are managed by the `dashboard-steward` AI Skill which reads the `references/` directory context and outputs updated JSON files.

> **Note**: The `references/` directory contains proprietary firm context data and is excluded from this repository via `.gitignore`.

## Skills Installation Package

A complete AI skills installation package is included in the `skills-pack/` directory. This allows you to replicate the full AI assistant capability set in a new Codeflicker environment.

See [`skills-pack/README.md`](skills-pack/README.md) for installation instructions.
