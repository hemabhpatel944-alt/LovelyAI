import { lazy, Suspense, useEffect, useRef } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  GalleryHorizontalEnd,
  Map,
  CalendarCheck,
  NotebookPen,
  ChartNoAxesColumn,
  CalendarRange,
  Rocket,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Menu,
  X,
  Flame,
  Star,
  Sparkles,
} from 'lucide-react'
import { usePreferences } from './store/preferences'
import { Dashboard } from './pages/Dashboard'
import { Roadmap } from './pages/Roadmap'
import { ChapterPage } from './pages/Chapter'
import { Capstone } from './pages/Capstone'
import { Progress, Notebook } from './pages/Progress'
import { useStudy } from './store/study'
import { Planner, TimerListener, useToday } from './pages/Planner'
import { streak } from './store/records'
import { rewards } from './store/rewards'
import { Celebration } from './components/Rewards'
import { Lumi } from './components/Lumi'
import { Backup } from './pages/Backup'
import { Review } from './pages/Review'
import './styles/visuals.css'

const VisualExplanation = lazy(() => import('./pages/VisualExplanation'))
const MySessions = lazy(() => import('./pages/MySessions'))
const KeySettings = lazy(() => import('./visuals/KeySettings'))

const pages = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/roadmap', 'Roadmap', Map],
  ['/planner', 'Daily planner', CalendarCheck],
  ['/notebook', 'Notebook', NotebookPen],
  ['/sessions', 'My Sessions', GalleryHorizontalEnd],
  ['/progress', 'My progress', ChartNoAxesColumn],
  ['/review', 'Weekly review', CalendarRange],
  ['/capstone', 'Capstone', Rocket],
  ['/settings', 'Settings', Settings],
] as const

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="LovelyAI home">
      <img src="/lumi.svg" alt="" />
      <span>
        Lovely<b>AI</b>
      </span>
    </Link>
  )
}

function Navigation({ mobile = false }) {
  const { compact, toggleSidebar } = usePreferences()
  const Collapse = compact ? PanelLeftOpen : PanelLeftClose
  return (
    <>
      <Brand />
      <nav aria-label="Main">
        {pages.map(([path, name, Icon], i) => (
          <div key={path} className={path === '/settings' ? 'mt-auto' : ''}>
            {path === '/settings' && <Lumi />}
            {i === 4 && <div className="nav-line" />}
            <NavLink to={path} title={name} aria-label={name}>
              <Icon size={21} />
              <span>{name}</span>
            </NavLink>
          </div>
        ))}
        {!mobile && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Collapse size={21} />
            <span>Collapse</span>
          </button>
        )}
      </nav>
    </>
  )
}

function HeaderStats() {
  useToday()
  const days = useStudy((s) => streak(s))
  const xp = useStudy((s) => rewards(s).xp)
  return (
    <div className="stats">
      <Link to="/progress" aria-label="Streak and XP">
        <Flame size={21} fill="#ffb251" color="#fa8634" />
        {days} {days === 1 ? 'day' : 'days'}
        <Star size={20} fill="#ffd557" color="#edab24" />
        {xp} XP
      </Link>
    </div>
  )
}

function Appearance() {
  const { theme, changeTheme } = usePreferences()
  return (
    <section className="card">
      <h2>Appearance</h2>
      <div className="row wrap mt-4">
        {(['light', 'dark'] as const).map((mode) => (
          <button
            key={mode}
            className={theme === mode ? 'primary' : 'secondary'}
            aria-pressed={theme === mode}
            onClick={() => changeTheme(mode)}
          >
            {mode === 'light' ? <Sun /> : <Moon />}
            {mode === 'light' ? 'Light' : 'Dark'}
          </button>
        ))}
      </div>
      <p className="muted mt-4">Lumi follows your device’s reduced motion setting.</p>
    </section>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const storageError = useStudy((s) => s.storageError)
  const drawer = useRef<HTMLDialogElement>(null)
  const { compact, theme, changeTheme } = usePreferences()
  const title =
    pages.find(([path]) => (path === '/' ? pathname === '/' : pathname.startsWith(path)))?.[1] ??
    (pathname.startsWith('/visual/') ? 'Visual Explanation' : 'LovelyAI')
  const next = theme === 'light' ? 'dark' : 'light'
  useEffect(() => {
    drawer.current?.close()
    document.title = title + ' · LovelyAI'
    window.scrollTo(0, 0)
    document.getElementById('content')?.focus({ preventScroll: true })
  }, [pathname, title])
  return (
    <div className={'shell' + (compact ? ' compact' : '')}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip to content
      </a>
      <aside>
        <Navigation />
      </aside>
      <dialog
        ref={drawer}
        className="drawer"
        aria-label="Navigation"
        onClick={(e) => {
          if (e.target === drawer.current || (e.target as Element).closest('a'))
            drawer.current?.close()
        }}
      >
        <div className="drawer-inside">
          <button
            aria-label="Close navigation"
            className="icon-btn absolute top-4 right-4"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          <Navigation mobile />
        </div>
      </dialog>
      <main>
        <TimerListener />
        <Celebration />
        <header>
          <button
            className="icon-btn mobile"
            aria-label="Open navigation"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
          <h1>
            {title} <Sparkles className="twinkle" size={24} fill="currentColor" />
          </h1>
          <HeaderStats />
          <button
            className="icon-btn"
            aria-label={'Switch to ' + next + ' mode'}
            onClick={() => changeTheme(next)}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
        </header>
        <div id="content" tabIndex={-1} key={pathname} className="stack enter">
          {storageError && (
            <p className="card" role="alert">
              Browser storage is unavailable or full. Export your progress before closing this tab.
            </p>
          )}
          <Suspense fallback={<p role="status">Loading…</p>}>
            <Routes>
              <Route path="/sessions" element={<MySessions />} />
              <Route path="/visual/:key" element={<VisualExplanation />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/notebook" element={<Notebook />} />
              <Route path="/" element={<Dashboard />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/roadmap/month/:month" element={<Roadmap single />} />
              <Route path="/roadmap/chapter/:id" element={<ChapterPage />} />
              <Route
                path="/settings"
                element={
                  <>
                    <Appearance />
                    <Backup />
                    <KeySettings />
                  </>
                }
              />
              <Route path="/review/:week?" element={<Review />} />
              <Route path="/capstone" element={<Capstone />} />
              <Route
                path="*"
                element={
                  <section className="card stack">
                    <h2>Page not found</h2>
                    <Link to="/" className="link">
                      Return to dashboard
                    </Link>
                  </section>
                }
              />
            </Routes>
          </Suspense>
        </div>
      </main>
      <nav className="mobile bottom" aria-label="Quick navigation">
        {pages.slice(0, 4).map(([path, name, Icon], i) => (
          <NavLink key={path} to={path}>
            <Icon size={21} />
            {i === 2 ? 'Planner' : name}
          </NavLink>
        ))}
        <button onClick={() => drawer.current?.showModal()}>
          <Menu size={21} />
          More
        </button>
      </nav>
    </div>
  )
}
