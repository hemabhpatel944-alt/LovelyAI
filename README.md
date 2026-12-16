# LovelyAI

A January–April AI engineering study guide with 16 weekly chapters, 51 topics, 16 mini projects and 80 quiz questions. All study history stays in this browser.

## Run the website

Install Node.js 24 LTS with npm. In PowerShell, open the project folder and run these commands.

```powershell
Set-Location D:\LovelyAI
npm.cmd ci
npm.cmd run dev
```

Open [LovelyAI](http://localhost:5174/) and keep the terminal running. To stop, press Ctrl+C. After the first install you can skip npm.cmd ci unless dependencies changed. On macOS or Linux use npm in place of npm.cmd.

The development server uses port 5174 to keep your browser storage address consistent. If Vite says that port is in use, check whether LovelyAI is already running before starting another copy.

## Start learning

1. Open **Dashboard** and choose **Start learning**. In a chapter, expand a topic, select one of the two video resources and try the task. Long courses cover multiple topics. Use the relevant section of a video.
2. Type your notes, then choose **Mark as done**. Complete the practice task and mini project and score at least 4 out of 5 on the quiz. You can retry. A lower score later will not erase a pass.
3. Use **Roadmap** to explore another month or chapter. January to April describes the order. The first unfinished chapter determines the current week, so you can start on any date. Each chapter budgets eight hours. Adjust the pace to suit your experience.
4. In **Daily planner**, add one to three goals. The dashboard shows up to three suggested tasks. Select their titles to open the material. Select their checkboxes to record completion. The quiz must be taken in its chapter.
5. A focus session starts at 25 minutes. Change the number before starting and press Enter. You can pause, resume or reset. Completed focus sessions count toward study time. A five-minute break is available after each session.
6. Use **My progress** to see rewards and **Weekly review** to write reflections for any learning week. The streak uses your local date and counts days with a first completion, daily goal or completed focus session. XP rewards stay earned when you revisit tasks.
7. **Capstone** guides you through building RepoGuide in your own project. It includes a self-assessment for launch. The guide cannot inspect or deploy your app. The exercises can start with saved model responses. A real deployment may need a model provider and hosting.

## Visual Explanation

Open **Visual Explanation** beside a chapter title, or expand a topic to choose the topic or its subtopic. On the first visit, select a difficulty and enter your own API key. You can also set a key and model in **Settings**. The next new concept opens with the default difficulty for its month. **Regenerate** uses the selected difficulty and keeps previous versions.

The browser calls [OpenAI](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create), [Google Gemini](https://aistudio.google.com/docs/openai) or [OpenRouter](https://openrouter.ai/docs/api/api-reference/chat/send-chat-completion-request) directly with the selected model, lesson context and difficulty. Use a model that supports JSON chat responses. Your provider may charge for each request, including one automatic retry for an invalid diagram. Check the diagrams against the course materials.

For OpenRouter, use your OpenRouter key and a model ID in `provider/model` format. The default is [openai/gpt-5.4-mini](https://openrouter.ai/openai/gpt-5.4-mini). OpenRouter forwards lesson context to a [provider that supports the requested parameters](https://openrouter.ai/docs/guides/routing/provider-selection).

Use a limited key on a trusted device. Code running in your browser can access keys during use. LovelyAI keeps your key in this tab's memory and excludes it from backups. Choose **Forget key** in Settings or reload to clear it. No API key is required to view saved diagrams.

**My Sessions** groups versions by chapter, with search, favorites, recent activity and estimated storage use. Each version resumes at its own last step. Viewing a diagram marks its topic viewed and leaves completion, XP and quizzes unchanged. Use **Export session** or **Export all** to keep a separate JSON backup. Importing a visual backup adds versions and skips existing IDs. Clearing site data or ending private browsing can erase sessions.

For offline use, open the production build online once over HTTPS or localhost and allow the service worker to finish caching the app. Use the same browser and address when offline. The Vite development server skips offline caching. New diagrams require internet access.

## Keep your progress

LovelyAI runs without a login or database server. Your progress, quiz scores, notes, goals, reflections, timer and theme stay in localStorage on this browser and address. Use the same localhost port each time. Private mode, a new address or clearing site data can give you a fresh course.

Under **Settings**, choose **Export JSON**. Keep the file private because it includes your notes. On another device or after a reset, use **Import JSON**. Check the preview, then select **Replace progress**. Make a separate export first if you want to keep both histories. The site validates the backup before replacement. It does not merge files.

## Check your changes

- `npm.cmd run build` checks TypeScript and makes the deployable dist folder.
- `npm.cmd run preview` serves the built site.
- `npm.cmd test` checks the course, rewards and backup rules.
- `npm.cmd run test:e2e` tests the built site using installed Chrome. Set $env:BROWSER_CHANNEL to msedge for Edge.
- `npm.cmd run format` formats the source code for consistent reading.

To host the learning guide, build it and serve the contents of `dist` from the root of a static website. Chapter links use a hash so a refreshed lesson works without a route rewrite. Export progress first if you move from localhost to a hosted address.

## Where to look

- index.html and src/main.tsx load the fonts, router and React app.
- src/App.tsx contains navigation and connects URLs to pages.
- public/lumi.svg is the cloud logo. public/study.svg shows Lumi with a laptop.
- package.json lists commands and libraries. package-lock.json pins their versions.
- tsconfig.json checks types. vite.config.ts connects React and Tailwind to Vite.
- .prettierrc.json controls formatting. .gitignore keeps dependencies, generated files and secrets out of version control.

### Learning materials in src/data

| File | What to change here |
| --- | --- |
| course.ts | Month outcomes, chapter names, goals and project names |
| model.ts | The shape of a topic and a lesson |
| january.ts, february.ts, march.ts, april.ts | Each month’s lessons, practice, projects, quizzes and explanations |
| lessons.ts | The combined course and the checklist for each chapter |
| examples.ts | A worked example for every chapter |
| videos.ts | Verified YouTube video IDs, titles and channel names |
| release.ts | The RepoGuide production checklist |

Keep existing chapter numbers and topic order stable when editing an active course. The saved topic key `1.0` means the first topic in Chapter 1. Changes to these keys need a migration for older backups.

### Screens and components

All page files are in `src/pages`. A component is a reusable part of the interface.

| File | Purpose |
| --- | --- |
| Dashboard.tsx | Shows the current lesson, suggestions and course summary |
| Roadmap.tsx | Connects the four months and opens each week |
| Chapter.tsx | Renders the lesson, video searches, tasks, notes and quiz |
| Planner.tsx | Runs the timer and shows daily goals and tasks |
| Progress.tsx | Shows the notebook and course progress |
| Review.tsx | Summarizes one learning week and saves reflections |
| Capstone.tsx | Links the four April deliverables and tracks readiness |
| Backup.tsx | Downloads a backup and asks before restoring |
| ../components/Progress.tsx | Draws the progress bars and rings |
| ../components/Lumi.tsx | Shows the sidebar companion and level |
| ../components/Rewards.tsx | Shows badges and reacts to completions |

### Stored data and styling

- src/store/preferences.ts remembers your theme and controls the sidebar.
- src/visuals contains the concept catalog, direct provider requests, diagram validation, animation and IndexedDB storage. VisualExplanation.tsx and MySessions.tsx are in src/pages.
- src/offline-worker.js caches production app files listed by vite.config.ts.
- src/store/study.ts saves your work. src/store/records.ts defines what is saved and calculates progress, dates and streaks.
- src/store/backup.ts checks incoming JSON. src/store/rewards.ts calculates levels, badges and XP.
- src/styles/base.css sets the theme, layout and reduced motion behavior. dashboard.css, lesson.css and roadmap.css style the corresponding pages.

### Tests

- playwright.config.ts starts the built site on a local test port.
- In tests, course.test.ts checks chapter hours, questions and resources. rewards.test.ts checks streaks and XP. backup.test.ts checks valid and damaged data.
- navigation.e2e.ts checks the menus and layouts. routes.e2e.ts opens the course and completes a quiz. study.e2e.ts checks notes after a reload. planner.e2e.ts tests goals and timed study. backup.e2e.ts downloads and restores a real JSON file.
