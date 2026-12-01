# ELORA — A Space to Become 🌿

<p align="center">
  <em>Your personal space for growth, balance, wellness and becoming the person you aspire to be.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-Framework-black?logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Language-blue?logo=typescript" />
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase" />
  <img src="https://img.shields.io/badge/Status-Active%20Development-brightgreen" />
</p>

---

## ✦ About ELORA

**ELORA** is a personal growth and self-companion platform designed to bring different aspects of everyday life into one intentional space.

From organizing daily tasks and building healthy habits to nurturing mental well-being, tracking academic progress and planning career goals, ELORA helps make personal growth more structured, mindful and sustainable.

Rather than treating productivity, wellness and self-development as separate pursuits, ELORA brings them together into a unified experience — helping you make progress at your own pace.

> *You don't have to become everything today. You just have to keep becoming.*

---

## ✦ Features

### ◈ Your Space — Personal Dashboard
A central overview of your daily activities, progress and personal growth journey.

- Daily planner overview
- Task completion tracking
- Streak tracking
- Weekly activity visualization
- Personal progress overview

### ◈ My Day
Organize your day with a dedicated task-planning space.

- Create and manage daily tasks
- Track task completion
- Structure daily priorities
- Maintain daily planning progress

### ◈ Habits
Build consistency through intentional habit tracking.

- Create personal habits
- Track daily completions
- Monitor consistency
- Maintain habit progress

### ◈ Body & Wellness
A dedicated space to focus on physical well-being and healthy routines.

### ◈ Mind & Wellbeing
Support mental wellness through mindful personal tracking and reflection.

### ◈ Library
A personal learning space for books and courses.

- Organize learning resources
- Track learning progress
- Access resource links
- Maintain a personal learning collection

### ◈ Academics
Keep academic goals, progress and tasks organized in one place.

### ◈ Career
Plan and track professional development, career goals and growth activities.

### ◈ Digital Balance
Become more intentional about digital habits and screen-time usage.

### ◈ My Journey
Record personal milestones and reflect on the progress made over time.

---

## ✦ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and UI design |
| Lucide React | Icons |
| Supabase | Backend infrastructure |
| Supabase Auth | Authentication |
| PostgreSQL | Database |
| Row Level Security (RLS) | Data access protection |

---

## ✦ Architecture & Data

ELORA uses a cloud-backed architecture to support authenticated users and persistent personal data.

- **Authentication:** User authentication powered by Supabase.
- **Cloud persistence:** Application modules store their data in Supabase.
- **Data isolation:** Row Level Security policies help ensure users can access only their own records.
- **Module-based data:** Each feature maintains its own data module.
- **Persistence:** User data is retrieved from the cloud and synchronized as changes are made.

---

## ✦ Getting Started

Follow these steps to run ELORA locally.

### Prerequisites

- Node.js
- npm
- A Supabase account

### 1. Clone the repository

```bash
git clone https://github.com/deepalakshmi-ssr/ELORA.git
cd ELORA
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a `.env.local` file in the project root and configure the Supabase credentials required by the application.

Refer to `lib/supabase.ts` for the environment variable names expected by the project.

### 4. Run the development server

```bash
npm run dev
```

### 5. Open ELORA

Navigate to:

```text
http://localhost:3000
```

---

## ✦ Project Structure

```text
ELORA/
├── app/
│   ├── academics/
│   ├── body/
│   ├── career/
│   ├── habits/
│   ├── journey/
│   ├── library/
│   ├── mind/
│   ├── my-day/
│   ├── screen-time/
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── auth.ts
│   ├── elora-data.ts
│   └── supabase.ts
├── public/
├── .env.local
└── package.json
```

---

## ✦ Vision

ELORA is built around the idea that personal growth shouldn't feel overwhelming.

It should be possible to take care of your physical health, mental well-being, education, career, habits and daily responsibilities without losing sight of yourself in the process.

ELORA aims to evolve into a personal companion that makes self-development more intentional, connected and meaningful.

---

## ✦ Development Status

ELORA is currently under active development.

The core application modules, authentication, cloud database integration and data persistence infrastructure have been implemented.

Further development focuses on refinement, testing, reminders, personalization and expanding the overall experience.

---

<p align="center">
  <strong>ELORA</strong><br/>
  <em>A space to grow. A space to balance. A space to become.</em>
</p>

<p align="center">
  Built with intention 🌿
</p>
