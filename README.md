<div align="center">
  <img src="public/assets/images/teiya_hero_lockup.png" alt="Teiya" width="320" />
</div>

<p align="center">
  <em>A gentle personal life companion for everyday productivity, mindful habits, and organized living.</em>
</p>

<p align="center">
  <img src="src/assets/images/teiya_calm_morning_banner_1793369354732.jpg" alt="Teiya Calm Morning Banner" width="720" />
</p>

Teiya brings tasks, habits, personal finances, notes, and daily reflections together in a calm, distraction-free workspace built for both web and Android.

---

## Features

- **Today** — A focused daily overview of your tasks, routines, and priorities at a glance.
- **Planner** — Organize upcoming tasks, due dates, priorities, and recurring schedules.
- **Habit Tracker** — Create and track daily habits with gentle progress visibility.
- **Money** — Manage your starting balance, income, expenses, budgets, savings goals, and shopping lists in one place.
- **Quick Vault** — Keep quick notes, personal checklists, and saved links close at hand.
- **Life Inbox & Reminders** — Capture fleeting thoughts and manage reminders without cluttering your day.
- **Daily Review & Insights** — Wind down with daily reflections and review your momentum over time.
- **Customizable Themes & Mobile Ready** — Supports light, dark, lavender, and midnight themes, swipe navigation between sections, and native Android packaging via Capacitor.

### Screenshots

| Today | Planner | Habits |
| :---: | :---: | :---: |
| <img src="docs/screenshots/today.png" alt="Teiya Today" width="220" /> | <img src="docs/screenshots/planner.png" alt="Teiya Planner" width="220" /> | <img src="docs/screenshots/habits.png" alt="Teiya Habits" width="220" /> |

| Money | Quick Vault | Insights |
| :---: | :---: | :---: |
| <img src="docs/screenshots/money.png" alt="Teiya Money" width="220" /> | <img src="docs/screenshots/vault.png" alt="Teiya Quick Vault" width="220" /> | <img src="docs/screenshots/insights.png" alt="Teiya Insights" width="220" /> |

### Themes & App Icons

| Light | Dark | Lavender | Midnight |
| :---: | :---: | :---: | :---: |
| <img src="public/assets/images/teiya_app_icon_light.png" alt="Light Theme Icon" width="72" /> | <img src="public/assets/images/teiya_app_icon_dark.png" alt="Dark Theme Icon" width="72" /> | <img src="public/assets/images/teiya_app_icon_lavender.png" alt="Lavender Theme Icon" width="72" /> | <img src="public/assets/images/teiya_app_icon_midnight.png" alt="Midnight Theme Icon" width="72" /> |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **UI & Motion:** Lucide React, Motion
- **Mobile:** Capacitor (Android)

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. *(Optional)* Copy `.env.example` to `.env.local` and configure any environment variables if needed:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Build & Android Sync

```bash
npm run build
npx cap sync android
```
