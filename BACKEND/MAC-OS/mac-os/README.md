# mac-os — OS-Inspired Portfolio

An interactive portfolio built to feel less like a traditional portfolio website and more like a small desktop operating system. The interface takes inspiration from **macOS and Windows**, combining an operating-system-style lock screen with desktop-like application windows that present portfolio content.

The idea is simple: instead of presenting every section as a normal webpage, the visitor explores the portfolio through a desktop-inspired interface. Different windows can represent different parts of the portfolio, such as GitHub projects, notes, a résumé, and a YouTube playlist.

---

## Table of Contents

- [Project Idea](#project-idea)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [How the Application Works](#how-the-application-works)
- [State Management](#state-management)
- [Project Structure](#project-structure)
- [File-by-File Overview](#file-by-file-overview)
- [Styling Approach](#styling-approach)
- [Getting Started](#getting-started)
- [Possible Improvements](#possible-improvements)

---

## Project Idea

Most portfolios follow a familiar structure: a landing page, an About section, a Projects section, and a Contact section. This project experiments with a different presentation.

It uses a **desktop / operating-system-inspired interface** as the portfolio's main navigation experience. The visual language is a mixture of macOS and Windows ideas rather than a strict recreation of either operating system.

The application is organised around these ideas:

1. **Lock screen first:** the visitor is welcomed by a lock screen instead of being taken directly to a conventional portfolio homepage.
2. **Live date and time:** the lock screen displays a clock that is updated using JavaScript's `Date` API and React state.
3. **Click to unlock:** clicking the lock screen changes the application's lock state. The interface then responds to the updated state.
4. **Desktop-style portfolio windows:** portfolio information is separated into individual window components.
5. **Shared application state:** state that needs to be accessed by different parts of the application is managed centrally through React Context.
6. **Organised styling:** SCSS files are separated from the JSX components so the UI and its styles are easier to maintain.

The goal is not to build a complete operating system. It is to use familiar desktop interactions to make exploring a portfolio more engaging.

## Main Features

### 1. Operating-system-inspired interface

The design combines visual ideas from macOS and Windows. The application uses a desktop-style presentation and individual windows to organise portfolio content.

### 2. Lock screen and live clock

`LockScreen.jsx` is responsible for the lock-screen interface. The clock is handled by `DateTime.jsx`.

The clock uses JavaScript's date/time functionality to obtain the current time and date. React state is used to refresh the displayed value so that the clock stays current while the application is open.

### 3. Click-to-unlock interaction

The lock screen is controlled by a boolean application state. A click triggers a state update, changing the application between its locked and unlocked views. Because the state is shared through the context layer, the application can use one central source of truth instead of independently maintaining duplicate lock-screen state in multiple components.

### 4. Separate portfolio windows

The `Windows` component directory contains separate components for different types of content:

- **GitHub window:** presents GitHub-related portfolio information.
- **Notes window:** provides a notes-style area.
- **Resume window:** presents résumé information.
- **YouTube window:** displays a YouTube playlist through an embedded iframe.
- **Reusable window component:** `UseWindow.jsx` provides a shared window wrapper that can be reused by individual window components.

### 5. Centralised state with React Context

The application uses React Context to make shared application state available to components that need it. This avoids passing the same data through several layers of components (commonly called *prop drilling*).

This does not mean that every component must avoid local state. A component can still use its own state for a local interaction. Context is intended for state that needs to be shared across different parts of the application.

### 6. SCSS-based styling

The project uses SCSS files for component and interface styling. SCSS provides useful CSS authoring features, such as nesting and variables, which can help keep styles structured as the project grows.

---

## Technology Stack

| Technology | Purpose in this project |
|---|---|
| **React** | Builds the interface from reusable components. |
| **JavaScript (JSX)** | Implements component behaviour and application interactions. |
| **React Context API** | Shares application-level state between components. |
| **SCSS** | Organises and maintains the application's stylesheets. |
| **Vite** | Provides the development server and frontend build tooling. |
| **HTML iframe** | Embeds the YouTube playlist inside the YouTube window. |
| **JSON** | Stores structured GitHub repository information in `githubRepo.json`. |

---

## How the Application Works

The following is the high-level flow of the application, based on its folder organisation and the behaviour described for the project.

```mermaid
flowchart TD
    A[main.jsx] --> B[React application]
    B --> C[App context]
    C --> D[App.jsx]
    D --> E{Application locked?}
    E -->|Yes| F[LockScreen.jsx]
    F --> G[DateTime.jsx]
    F --> H[Visitor clicks to unlock]
    H --> I[Shared lock state is updated]
    I --> D
    E -->|No| J[Desktop / portfolio interface]
    J --> K[Nav.jsx]
    J --> L[Portfolio windows]
    L --> M[GitHub window]
    L --> N[Notes window]
    L --> O[Resume window]
    L --> P[YouTube window]
    P --> Q[UseWindow.jsx]
```

> **Note:** This diagram describes the intended component and state flow. The exact provider placement and the precise list of components rendered by the unlocked desktop should be checked against the implementation in `main.jsx` and `App.jsx`.

### Lock-screen flow

1. The React application starts from `main.jsx`.
2. The root application uses the shared context layer for application-level state.
3. `App.jsx` determines which main interface should be shown based on the current application state.
4. While the application is locked, `LockScreen.jsx` displays the lock screen.
5. `DateTime.jsx` displays the current date and time.
6. When the visitor clicks the lock screen, the lock state is updated from locked to unlocked.
7. React re-renders the parts of the interface that depend on that state.

The important point is that the click does not manually replace HTML. It updates React state, and React updates the UI to match the new state.

### Window-component flow

The portfolio content is divided into individual components instead of putting every section into one large component. This makes each window easier to understand and maintain.

`UseWindow.jsx` acts as a shared wrapper for window-style content. Individual components, such as `YoutubeWindow.jsx`, can place their content inside that reusable structure. This keeps common window presentation separate from the content displayed inside a particular window.

---

## State Management

### Why Context API?

As an application grows, multiple components may need access to the same state. Passing that state manually through every intermediate component can create unnecessary prop drilling.

This project uses `App.context.jsx` as the central location for shared application state.

Conceptually, the flow looks like this:

```text
App.context.jsx
      |
      | exposes shared state and its update function
      v
   App.jsx
      |
      +---- LockScreen.jsx
      |          |
      |          +---- visitor interaction
      |          |
      +----------+---- updates shared lock state
                 |
                 v
          React re-renders
          the relevant interface
```

### Lock state

The lock/unlock behaviour can be understood as a boolean state:

| State | Meaning | Expected interface |
|---|---|---|
| `true` | The application is locked. | Show the lock screen. |
| `false` | The application is unlocked. | Show the desktop / portfolio interface. |

The actual variable and setter names may differ in the source code. The table explains the behaviour, not a claim about the exact identifiers used in the implementation.

### Clock state

The clock obtains the current date and time using JavaScript's `Date` functionality. React state is used to trigger UI updates as the time changes. Keeping the clock in `DateTime.jsx` also separates time-display logic from the main application layout.

---

## Project Structure

The following tree represents the project structure visible in the supplied folder screenshot. The descriptions below explain the apparent responsibility of each file based on its name and the project behaviour described above.

```text
mac-os/
│
├── public/
│
├── src/
│   ├── assets/
│   │   ├── githubRepo.json
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   │
│   ├── components/
│   │   ├── Windows/
│   │   │   ├── GithubWindow.jsx
│   │   │   ├── NotesWindow.jsx
│   │   │   ├── ResumeWindow.jsx
│   │   │   ├── UseWindow.jsx
│   │   │   └── YoutubeWindow.jsx
│   │   │
│   │   ├── DateTime.jsx
│   │   ├── Doc.jsx
│   │   ├── LockScreen.jsx
│   │   └── Nav.jsx
│   │
│   ├── context/
│   │   └── App.context.jsx
│   │
│   ├── shared/
│   │   ├── Doc.scss
│   │   ├── GitCard.scss
│   │   ├── Lockscreen.scss
│   │   ├── Nav.scss
│   │   ├── ReaumeWindow.scss
│   │   ├── StickyNote.scss
│   │   └── UseWindow.scss
│   │
│   ├── App.jsx
│   ├── App.scss
│   └── main.jsx
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

---

## File-by-File Overview

### Root directory

| File / folder | Responsibility |
|---|---|
| `public/` | Holds static files that can be served directly. Its contents are not visible in the supplied screenshot. |
| `src/` | Contains the main React application source code. |
| `.gitignore` | Lists files and folders that Git should leave out of version control. |
| `eslint.config.js` | Contains the ESLint configuration used for code-quality checks. |
| `index.html` | The HTML entry document used by Vite to load the frontend application. |
| `package.json` | Defines project metadata, dependencies, and available npm scripts. |
| `package-lock.json` | Records the resolved dependency versions for more consistent installs. |
| `vite.config.js` | Contains Vite-specific configuration. |
| `README.md` | Project documentation. |

### `src/assets/`

This directory contains assets and structured data used by the interface.

| File | Responsibility |
|---|---|
| `githubRepo.json` | Structured GitHub repository data, likely used to populate GitHub-related cards or content. |
| `hero.png` | Image asset intended for use in the portfolio interface. |
| `react.svg` | React SVG asset. |
| `vite.svg` | Vite SVG asset. |

The React and Vite SVG files are commonly included in starter projects. Keep them only if the application still uses them.

### `src/components/Windows/`

This directory groups the individual desktop-style windows.

| File | Responsibility |
|---|---|
| `GithubWindow.jsx` | GitHub-focused window for presenting repository or project information. The `githubRepo.json` asset appears related to this feature. |
| `NotesWindow.jsx` | Notes-focused window. The shared styles also include `StickyNote.scss`, suggesting a sticky-note presentation. |
| `ResumeWindow.jsx` | Window for displaying résumé or professional-profile information. |
| `UseWindow.jsx` | Reusable window wrapper intended to provide a shared structure for window components. |
| `YoutubeWindow.jsx` | YouTube-focused window. The project implementation described for this component uses an iframe to embed a playlist. |

### Other files in `src/components/`

| File | Responsibility |
|---|---|
| `DateTime.jsx` | Displays the current date and time. It uses JavaScript date/time functionality and React state to keep the displayed clock current. |
| `Doc.jsx` | Document-related component. Its detailed behaviour should be confirmed from the component implementation. |
| `LockScreen.jsx` | Renders the lock-screen interface and provides the click interaction that changes the application's lock state. |
| `Nav.jsx` | Renders the navigation UI for the desktop or portfolio interface. |

### `src/context/`

| File | Responsibility |
|---|---|
| `App.context.jsx` | Central context module for application-level state. It allows components to access shared state without passing it through every component level as props. |

### `src/shared/`

This directory keeps SCSS stylesheets separate from the JSX component files.

| File | Responsibility |
|---|---|
| `Doc.scss` | Styles the document-related UI. |
| `GitCard.scss` | Styles GitHub repository or project cards. |
| `Lockscreen.scss` | Styles the lock-screen interface. |
| `Nav.scss` | Styles the navigation component. |
| `ReaumeWindow.scss` | Appears to contain résumé-window styles. The screenshot spells this filename `ReaumeWindow.scss`; check whether that spelling is intentional or should be renamed to `ResumeWindow.scss`. |
| `StickyNote.scss` | Styles sticky-note UI used by the notes feature. |
| `UseWindow.scss` | Styles the reusable window wrapper. |

### Main source files

| File | Responsibility |
|---|---|
| `App.jsx` | Main application component. It brings together the primary interface and responds to application-level state. |
| `App.scss` | Application-level styles, such as overall layout and shared visual rules. |
| `main.jsx` | React entry point. It mounts the application into the HTML document and is the natural place to initialise any top-level providers. |

---

## Styling Approach

The project uses **SCSS** rather than writing all styles in plain CSS files.

SCSS is a stylesheet language that compiles to CSS. It supports regular CSS syntax as well as features that make larger stylesheets easier to organise, including:

- **Nesting:** groups related selectors together.
- **Variables:** stores reusable values such as colours, spacing, and dimensions.
- **Mixins:** allows reusable groups of style declarations.
- **Partials and imports/modules:** helps split styles into smaller files.

In this project, the `shared/` directory contains stylesheets associated with particular interface areas, while `App.scss` contains application-level styling. This separation makes it easier to locate and update styles without putting the entire design into one stylesheet.

SCSS is a common option for structured styling, but it is not the only industry approach. The important design decision here is keeping the styles organised and maintainable.

---

## Getting Started

### 1. Requirements

Install the following before running the project:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)

### 2. Install dependencies

Open a terminal in the `mac-os` project directory and run:

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Vite will print a local development URL in the terminal. Open that URL in your browser.

### 4. Create a production build

```bash
npm run build
```

### 5. Preview the production build

```bash
npm run preview
```

The commands above are the usual Vite workflow. The exact available commands are determined by the `scripts` section in `package.json`.

---

## Possible Improvements

These are potential next steps, not features that this README claims are already implemented:

- Add a clear window-management system for opening, closing, minimising, and focusing windows.
- Add keyboard interactions, such as an Escape key action where appropriate.
- Improve responsive behaviour for smaller screens and touch devices.
- Add accessible labels, focus handling, and keyboard navigation for interactive controls.
- Move repeated design values into shared SCSS variables or design tokens.
- Add a short explanation or loading state for embedded content in case an external service is unavailable.
- Remove unused starter assets and dependencies once the project no longer needs them.

---

## Final Note

This portfolio is an experiment in presenting personal and project information through a familiar desktop metaphor. Its main architectural ideas are **reusable React components**, **centralised shared state with Context**, and **separated SCSS styling**.

Rather than treating the portfolio as a collection of static sections, the project turns it into an interface that visitors can explore like a small operating-system desktop.
