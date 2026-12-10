# Teiya

> *A gentle personal life companion for everyday productivity, mindful habits, and organized living.*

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
