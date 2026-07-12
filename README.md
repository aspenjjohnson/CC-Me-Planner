# CCMe Planner

> **Under Construction**

CCMe Planner is a student-centered academic planning platform designed to help community college students understand degree requirements, organize courses by semester, monitor academic progress, and prepare for transfer.

The first MVP is being developed for **Palm Beach State College**, beginning with a clean Associate in Arts pathway. The long-term goal is to create a scalable platform that can support community colleges throughout Florida and beyond.

## Current Project Status

CCMe Planner is currently in active development.

The Phase 1 MVP focuses on:

* Palm Beach State College
* One Associate in Arts pathway
* Semester-by-semester course planning
* Degree requirement visualization
* Dynamic academic start terms
* Saved student plans
* Mobile usability
* Accessibility improvements
* Clear save and error notifications
* Institution-aware database architecture

The application should not yet be treated as an official degree audit or advising system.

## Technology

CCMe Planner currently uses:

* React
* TypeScript
* Vite
* Tailwind CSS
* Supabase
* Clerk
* React Router
* Atlassian Pragmatic Drag and Drop

## Local Development

### Requirements

Install the following before running the project:

* Node.js
* pnpm 9.15.4
* Git

Confirm that pnpm is installed:

```bash
pnpm --version
```

The expected version is:

```text
9.15.4
```

### Clone the Repositorypnpm --version

````

The expected version is:

```text
9.15.4
````

### Clone the Repository

```bash
git clone https://github.com/aspenjjohnson/CC-Me-Planner.git
cd CC-Me-Planner
```

### Install Dependencies

```bash
pnpm install
```

### Configure Environment Variables

Create a file named `.env.local` in the root of the project.

Add the following variables:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Do not commit `.env.local` or any private credentials to GitHub.

A future `.env.example` file will document the required variables without containing real credentials.

### Start the Development Server

```bash
pnpm run dev
```

Open the local address displayed by Vite, normally:

```text
http://localhost:5173
```

Vite supports hot module replacement, so saved code changes should appear in the browser automatically.

### Open the Server on Your Local Network

To review the app from another device connected to the same network:

```bash
pnpm run dev -- --host
```

Use the network address printed in the terminal.

## Production Build

Create a production build:

```bash
pnpm run build
```

Preview the production build locally:

```bash
pnpm run preview
```

The preview server normally runs at:

```text
http://localhost:4173
```

## Available Commands

```bash
pnpm run dev
```

Starts the Vite development server.

```bash
pnpm run build
```

Runs TypeScript validation and creates a production build.

```bash
pnpm run lint
```

Runs ESLint and reports code-quality issues.

```bash
pnpm run preview
```

Serves the compiled production build locally.

## Phase 1 Roadmap

The current Phase 1 roadmap includes:

1. Replace the remaining IlliniPlan branding with CCMe Planner branding.
2. Rewrite and maintain project documentation.
3. Add an `.env.example` file.
4. Add automated testing.
5. Replace hardcoded Fall 2024 and Spring 2025 terms.
6. Add an institution table and institution-aware queries.
7. Build one verified Palm Beach State College Associate in Arts pathway.
8. Improve the planner for mobile devices.
9. Improve keyboard and screen-reader accessibility.
10. Add visible save, loading, retry, and error states.
11. Add version-controlled Supabase migrations.
12. Confirm database security and Row Level Security policies.

## Project Scope

The Phase 1 MVP is intentionally limited to one institution and one degree pathway.

This allows the project to establish:

* Reliable academic planning logic
* Consistent course and requirement data
* A reusable institution architecture
* A clean onboarding process
* Accessible planner interactions
* Secure student data storage
* A foundation for additional Florida institutions

Additional colleges and programs should only be added after the Palm Beach State College MVP is stable and validated.

## Academic Information Disclaimer

CCMe Planner is an independent academic planning project and is not currently an official product of Palm Beach State College.

Degree requirements, course availability, prerequisites, transfer rules, and catalog information can change.

Students should verify all academic decisions using:

* The official Palm Beach State College catalog
* Their official degree audit
* An academic advisor
* The intended transfer institution

CCMe Planner should support advising, not replace it.

## Data and Security

The application uses Clerk for authentication and Supabase for application data.

Before public deployment, the project must verify that:

* Students can only access their own plans.
* Personal records are protected by database policies.
* Anonymous users cannot access private student information.
* Environment credentials are not stored in the repository.
* Supabase Row Level Security policies are enabled and tested.
* Database schema changes are stored as version-controlled migrations.

## Accessibility Goals

CCMe Planner aims to support students using:

* Keyboard navigation
* Screen readers
* Touchscreen devices
* Mobile devices
* Reduced-motion preferences
* High-contrast interfaces

Every drag-and-drop planner action should eventually include a non-drag alternative.

## Attribution

CCMe Planner began as an adaptation of the IlliniPlan project created by Aidan Andrews.

The original project provided the starting foundation for course exploration, semester planning, and degree visualization. CCMe Planner is being redesigned and expanded for community college academic planning, beginning with Palm Beach State College.

## Contributing

The project is still in its early MVP stage.

Before contributing:

1. Create a separate branch.
2. Keep changes focused.
3. Run the build and lint checks.
4. Do not commit private credentials.
5. Document database changes.
6. Verify that changes do not break mobile or keyboard interactions.

Example:

```bash
git checkout -b feature/short-description
pnpm run build
pnpm run lint
```

## License

Licensing and reuse terms should be confirmed against the original IlliniPlan repository and any written permission provided by its creator before CCMe Planner is publicly distributed.
