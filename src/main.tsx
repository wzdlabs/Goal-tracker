import { useState, useEffect, useRef, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutGrid,
  Map,
  Wallet,
  HeartPulse,
  Trophy,
  CloudCheck,
  CloudOff,
  Settings,
  CalendarDays,
  Plus,
  Zap,
  Check,
  Minus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Pencil,
  SlidersHorizontal,
  ArrowUpRight,
  Wind,
  Pause,
  Play,
  RotateCcw,
  Droplet,
  StickyNote,
  Send,
  CalendarCheck,
  Target,
} from 'lucide-react'
import {
  load,
  KEY,
  dateKey,
  parseDay,
  shiftDay,
  shortDate,
  quarter,
  percent,
  statuses,
  colors,
  money,
  cents,
  id,
  type Data,
  type Step,
  type Habit,
  type Account,
  type Win,
} from './model'
import { Logo, Jar, Ring, Radar, accountSymbols } from './visuals'
import { Dialogs, type Modal } from './dialogs'
import './style.css'

const nav = [
  ['overview', 'Overview', LayoutGrid],
  ['roadmap', 'Roadmap', Map],
  ['savings', 'Savings', Wallet],
  ['wellness', 'Wellness', HeartPulse],
  ['wins', 'Wins jar', Trophy],
] as const
const initial = load()
const tint = (i: number) => ({ '--tone': colors[i] }) as CSSProperties
const longDay = (d: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
function greeting(hour: number) {
  if (hour < 12) return ['Good morning', '☀️']
  if (hour < 18) return ['Good afternoon', '👋']
  return ['Good evening', '🌙']
}
function App() {
  const [data, setData] = useState(initial.data)
  const [error, setError] = useState(initial.error)
  const [blocked, setBlocked] = useState(initial.error)
  const [modal, open] = useState<Modal | null>(null)
  const [toast, notice] = useState('')
  const [active, setActive] = useState('overview')
  const [clock, setClock] = useState(() => new Date())
  const today = dateKey(clock)
  const [salutation, emoji] = greeting(clock.getHours())
  const firstName = data.name.trim().split(/\s+/)[0]
  const [offset, setOffset] = useState(0)
  const [q, setQ] = useState(1)
  const [filter, setFilter] = useState(-1)
  const [draft, setDraft] = useState('')
  const [undo, setUndo] = useState<{ id: string; amount: number } | null>(null)
  const sectionChoice = useRef('roadmap')
  const toastTimer = useRef<number>(0)
  const { steps, goals, accounts, monthly, habits, wins, glasses, water } = data
  const counts = statuses.map((_, s) => steps.filter((x) => x.status === s).length)
  const filtered = steps
    .filter((s) => quarter(s.due) === q && (filter < 0 || s.goal === filter))
    .sort((a, b) => a.due.localeCompare(b.due))
  const saved = cents(accounts.reduce((sum, a) => sum + a.saved, 0))
  const target = cents(accounts.reduce((sum, a) => sum + a.target, 0))
  const left = cents(target - saved)
  const now = parseDay(today)
  const estimate = new Date(now.getFullYear(), now.getMonth() + Math.ceil(left / monthly), 1)
  const monday = shiftDay(now, offset * 7 - ((now.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => dateKey(shiftDay(monday, i)))
  const cups = water[today] || 0
  function change(part: Partial<Data>) {
    setData((prev) => ({ ...prev, ...part }))
  }
  function notify(message: string, revert: typeof undo = null) {
    clearTimeout(toastTimer.current)
    notice(message)
    setUndo(revert)
    toastTimer.current = window.setTimeout(() => {
      notice('')
      setUndo(null)
    }, 4600)
  }
  useEffect(() => {
    if (blocked) return
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
      setError(false)
    } catch {
      setError(true)
    }
    document.title = 'Goal Tracker · ' + data.year
  }, [data, blocked])
  useEffect(() => {
    const check = () => {
      const current = new Date()
      setClock((previous) =>
        previous.getHours() !== current.getHours() || dateKey(previous) !== dateKey(current)
          ? current
          : previous,
      )
    }
    window.addEventListener('focus', check)
    const t = setInterval(check, 15000)
    const scroll = () => {
      if (window.scrollY < 35) {
        setActive('overview')
        return
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        setActive('wins')
        return
      }
      const past = (id: string) => document.getElementById(id)!.getBoundingClientRect().top <= 115
      setActive(
        past('wellness')
          ? 'wellness'
          : past('savings') &&
              (!past('roadmap') || sectionChoice.current === 'savings' || window.innerWidth <= 920)
            ? 'savings'
            : past('roadmap')
              ? 'roadmap'
              : 'overview',
      )
    }
    window.addEventListener('scroll', scroll)
    return () => {
      clearInterval(t)
      window.removeEventListener('focus', check)
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  function go(name: string) {
    sectionChoice.current = name
    setActive(name)
    if (name === 'savings' || name === 'roadmap') {
      document
        .getElementById(name)
        ?.animate([{ borderColor: '#64e7c4aa' }, { borderColor: '#292d35' }], { duration: 1300 })
    }
    if (name === 'overview') window.scrollTo({ top: 0 })
    else document.getElementById(name)?.scrollIntoView({ block: 'start' })
  }
  const editStep = (item?: Step) => open({ kind: 'step', item })
  const editAccount = (item?: Account) => open({ kind: 'account', item })
  const editHabit = (item?: Habit) => open({ kind: 'habit', item })
  const editWin = (item: Win) => open({ kind: 'win', item })
  const settings = () => open({ kind: 'settings' })
  function toggleStep(s: Step) {
    const status = (s.status + 1) % 3
    change({ steps: steps.map((t) => (t.id === s.id ? { ...t, status } : t)) })
    if (status === 2) notify('Step achieved!  +100 XP')
  }
  function toggleHabit(h: Habit, date: string) {
    const days = h.days.includes(date) ? h.days.filter((d) => d !== date) : [...h.days, date]
    change({ habits: habits.map((x) => (x === h ? { ...x, days } : x)) })
  }
  return (
    <>
      <header>
        <div className="wrap topbar">
          <button className="brand" onClick={() => go('overview')}>
            <Logo />
            <span>Goal Tracker</span>
          </button>
          <nav>
            {nav.map(([key, title, Icon]) => (
              <button
                key={key}
                className={active === key ? 'here' : ''}
                aria-current={active === key ? 'page' : undefined}
                onClick={() => go(key)}
              >
                <Icon size={18} />
                {title}
              </button>
            ))}
          </nav>
          <div className="utilities">
            <button
              className={'saved' + (error ? ' error' : '')}
              onClick={settings}
              title="Saved locally · Backup & settings"
            >
              {error ? <CloudOff size={19} /> : <CloudCheck size={19} />}
              {error ? 'Unsaved' : 'Saved'}
            </button>
            <button
              className="icon settings"
              aria-label="Backup & settings"
              title="Backup & settings"
              onClick={settings}
            >
              <Settings size={20} />
            </button>
            <button className="profile" aria-label="Edit profile" onClick={settings}>
              <span>
                {data.name
                  .trim()
                  .split(/\s+/)
                  .map((v) => v[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <button className="warning" onClick={settings}>
            Local save unavailable. Open Backup &amp; settings to export your work.
          </button>
        )}
        <div className="pagehead">
          <div className="welcome">
            <h1>
              {salutation}, {firstName} <span aria-hidden="true">{emoji}</span>
            </h1>
            <div className="date">
              <time dateTime={today}>
                <CalendarDays size={16} />
                {longDay(now)}
              </time>
              <span>{data.year} Goal Planner</span>
            </div>
          </div>
          <button className="primary" aria-label="Add step" onClick={() => editStep()}>
            <Plus size={19} />
            <span>Add step</span>
          </button>
        </div>
        <div className="dashboard">
          <section className="progress">
            <div className="cardhead">
              <h2>Overall progress</h2>
              <span className="xp" title="Each achieved step earns 100 XP">
                <Zap size={16} fill="currentColor" />
                {(counts[2] * 100).toLocaleString('en-US')} XP
              </span>
            </div>
            <div className="progressbody">
              <Ring value={percent(counts[2], steps.length)} />
              <div className="stats">
                {[2, 1, 0].map((s) => (
                  <div className="stat" key={s}>
                    <span className={'statusdot s' + s}>
                      {s === 2 ? <Check size={11} /> : s === 1 ? <Minus size={11} /> : null}
                    </span>
                    {statuses[s]}
                    <b>{counts[s]}</b>
                  </div>
                ))}
                <div className="total">
                  <div className="completion">
                    <div style={{ width: percent(counts[2], steps.length) + '%' }} />
                  </div>
                  <strong>
                    {counts[2]} of {steps.length}
                  </strong>{' '}
                  steps done
                </div>
              </div>
            </div>
          </section>
          <section className="goals">
            <div className="cardhead">
              <h2>Goal jars</h2>
              <button className="textbutton" onClick={() => open({ kind: 'goals' })}>
                <Pencil size={15} />
                Edit goals
              </button>
            </div>
            <div className="jars">
              {goals.map((g, i) => {
                const items = steps.filter((s) => s.goal === i)
                const done = items.filter((s) => s.status === 2).length
                const level = percent(done, items.length)
                return (
                  <button
                    key={i}
                    style={tint(i)}
                    className="jarbutton"
                    title={done + ' of ' + items.length + ' steps achieved · Filter roadmap'}
                    onClick={() => {
                      setFilter(i)
                      if (!items.some((s) => quarter(s.due) === q) && items.length)
                        setQ(quarter(items[0].due))
                      go('roadmap')
                    }}
                  >
                    <Jar tone={i} value={level} icon={g.icon} />
                    <span>{g.title}</span>
                    <b>{level}%</b>
                  </button>
                )
              })}
            </div>
          </section>
          <section id="roadmap">
            <div className="cardhead">
              <h2>Quarterly roadmap</h2>
              <button className="icon add" aria-label="Add roadmap step" onClick={() => editStep()}>
                <Plus size={19} />
              </button>
            </div>
            <div className="filterbar">
              <div className="tabs">
                {[1, 2, 3, 4].map((n) => (
                  <button key={n} aria-pressed={q === n} onClick={() => setQ(n)}>
                    Q{n}
                  </button>
                ))}
              </div>
              <div className="select">
                <SlidersHorizontal size={16} />
                <select
                  aria-label="Filter by goal"
                  value={filter}
                  onChange={(e) => setFilter(+e.target.value)}
                >
                  <option value="-1">All goals</option>
                  {goals.map((g, i) => (
                    <option key={i} value={i}>
                      {g.title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
            </div>
            <div className="row labels">
              <span>Step</span>
              <span>Goal</span>
              <span>Due date</span>
            </div>
            {filtered.map((s) => (
              <div key={s.id} className={'row step state' + s.status}>
                <div className="task">
                  <button
                    className="check"
                    role="checkbox"
                    aria-checked={s.status === 1 ? 'mixed' : !!s.status}
                    aria-label={s.title + ', ' + statuses[s.status]}
                    title={statuses[s.status] + ' → ' + statuses[(s.status + 1) % 3]}
                    onClick={() => toggleStep(s)}
                  >
                    <span>
                      {s.status === 2 ? (
                        <Check size={14} />
                      ) : s.status === 1 ? (
                        <Minus size={14} />
                      ) : null}
                    </span>
                  </button>
                  <button className="tasktitle" onClick={() => editStep(s)}>
                    {s.title}
                  </button>
                </div>
                <span className="tag" style={tint(s.goal)}>
                  <i />
                  {goals[s.goal].title}
                </span>
                <time dateTime={s.due}>{shortDate(s.due)}</time>
                <button
                  className="icon more"
                  aria-label={'Edit or remove ' + s.title}
                  onClick={() => editStep(s)}
                >
                  <Ellipsis size={20} />
                </button>
              </div>
            ))}
            {!filtered.length && (
              <div className="empty">
                <Map size={26} />
                No steps for this selection.
                <button className="secondary" onClick={() => editStep()}>
                  <Plus size={17} />
                  Add step
                </button>
              </div>
            )}
          </section>
          <section id="savings">
            <div className="cardhead">
              <h2>Savings tracker</h2>
              <button className="icon add" aria-label="Add savings target" onClick={() => editAccount()}>
                <Plus size={19} />
              </button>
            </div>
            <div className="sum">
              <strong>{money(saved)}</strong>
              <span> / {money(target)}</span>
            </div>
            <div className="bar">
              <div style={{ width: percent(saved, target) + '%' }} />
            </div>
            <div className="remaining">
              <span>{money(left)} remaining</span>
              <b>{percent(saved, target)}%</b>
            </div>
            <button className="projection" onClick={() => open({ kind: 'monthly' })}>
              <CalendarCheck size={17} />
              {!target
                ? 'Set monthly savings'
                : !left
                  ? 'Targets reached!'
                  : !monthly
                    ? 'Set monthly savings'
                    : !isFinite(+estimate) || estimate.getFullYear() > 9999
                      ? 'Projected beyond 9999'
                      : 'Projected ' +
                        estimate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              <Pencil size={14} />
            </button>
            <div className="accounts">
              {accounts.map((a, i) => {
                const Icon = accountSymbols[a.icon]
                return (
                  <div className="account" key={a.id} style={tint([0, 2, 1, 4, 3][i % 5])}>
                    <button
                      className="info"
                      onClick={() => editAccount(a)}
                      aria-label={'Edit ' + a.title}
                    >
                      <span className="tile">
                        <Icon size={20} />
                      </span>
                      <span className="accountbody">
                        <strong>{a.title}</strong>
                        <span>
                          {money(a.saved)} <small>/ {money(a.target)}</small>
                        </span>
                        <span className="bar">
                          <span style={{ width: percent(a.saved, a.target) + '%' }} />
                        </span>
                      </span>
                    </button>
                    {a.saved < a.target ? (
                      <button
                        className="icon deposit"
                        aria-label={'Add savings to ' + a.title}
                        onClick={() => open({ kind: 'deposit', item: a })}
                      >
                        <Plus size={18} />
                      </button>
                    ) : (
                      <Check color="var(--mint)" />
                    )}
                  </div>
                )
              })}
              {!accounts.length && (
                <div className="empty">
                  <Target />
                  Add a target to start saving.
                  <button className="secondary" onClick={() => editAccount()}>
                    New target
                  </button>
                </div>
              )}
            </div>
          </section>
          <section id="wellness">
            <div className="cardhead">
              <h2>Daily wellness</h2>
              <button className="textbutton" onClick={() => open({ kind: 'water' })}>
                <Pencil size={15} />
                Water goal
              </button>
            </div>
            <div className="waterlabel">
              <h3>Water intake</h3>
              <span>
                {cups} / {glasses} glasses
              </span>
            </div>
            <div className="water">
              {Array.from({ length: Math.max(cups, glasses) }, (_, i) => (
                <button
                  key={i}
                  aria-pressed={cups > i}
                  aria-label={'Water glass ' + (i + 1)}
                  onClick={() => change({ water: { ...water, [today]: i + 1 === cups ? i : i + 1 } })}
                >
                  <Droplet fill={cups > i ? '#5cadff' : 'none'} size={26} />
                </button>
              ))}
            </div>
            <div className="week">
              <h3>Weekly habits</h3>
              <div>
                <button
                  className="icon"
                  aria-label="Previous week"
                  onClick={() => setOffset(offset - 1)}
                >
                  <ChevronLeft size={17} />
                </button>
                <button onClick={() => setOffset(0)} title="Return to this week">
                  {shortDate(week[0])} – {shortDate(week[6])}
                </button>
                <button className="icon" aria-label="Next week" onClick={() => setOffset(offset + 1)}>
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
            <div className="habitwrap">
              <div className="habitgrid">
                <span />
                {week.map((d) => (
                  <span key={d} className={d === today ? 'today' : ''}>
                    {parseDay(d).toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                ))}
              </div>
              {habits.map((h) => (
                <div className="habitgrid" key={h.id}>
                  <button className="habitname" onClick={() => editHabit(h)}>
                    {h.title}
                    <Pencil size={13} />
                  </button>
                  {week.map((d) => (
                    <button
                      className="habitcheck"
                      aria-label={h.title + ' ' + d}
                      key={d}
                      aria-pressed={h.days.includes(d)}
                      onClick={() => toggleHabit(h, d)}
                    >
                      <span>{h.days.includes(d) && <Check size={15} />}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <button className="textbutton mint" onClick={() => editHabit()}>
              <Plus size={17} />
              Add habit
            </button>
          </section>
          <section id="balance">
            <div className="cardhead">
              <h2>Life balance</h2>
              <span className="subtle">Out of 10</span>
            </div>
            <div className="balancebody">
              <Radar goals={goals} />
              <div className="sliders">
                {goals.map((g, i) => (
                  <label key={i} style={tint(i)}>
                    <span>{g.title}</span>
                    <input
                      aria-label={g.title + ' score'}
                      type="range"
                      min="0"
                      max="10"
                      value={g.score}
                      style={{
                        background:
                          'linear-gradient(to right,var(--tone) ' +
                          g.score * 10 +
                          '%, #353a42 ' +
                          g.score * 10 +
                          '%)',
                      }}
                      onChange={(e) =>
                        change({
                          goals: goals.map((v, n) => (i === n ? { ...v, score: +e.target.value } : v)),
                        })
                      }
                    />
                    <b>{g.score}</b>
                  </label>
                ))}
              </div>
            </div>
          </section>
          <Breathing />
          <section className="notes">
            <div className="cardhead">
              <h2>Notes</h2>
              <StickyNote size={19} />
            </div>
            <textarea
              aria-label="Notes"
              placeholder="Weekly reflections, questions for my doctor, reminders…"
              value={data.notes}
              onChange={(e) => change({ notes: e.target.value })}
            />
          </section>
          <section id="wins">
            <div className="cardhead">
              <h2>Wins jar</h2>
              <span className="wincount">
                <Trophy size={16} />
                {wins.length} {wins.length === 1 ? 'win' : 'wins'}
              </span>
            </div>
            <div className="winbody">
              <Jar value={0} tone={5} wins={wins.length} />
              <div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!draft.trim()) return
                    change({ wins: [{ id: id(), title: draft.trim(), date: today }, ...wins] })
                    setDraft('')
                    notify('Win added to your jar!')
                  }}
                >
                  <input
                    placeholder="What went well today?"
                    aria-label="New win"
                    maxLength={200}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button className="primary" aria-label="Add win" disabled={!draft.trim()}>
                    <Send size={17} />
                  </button>
                </form>
                <div className="winlist">
                  {wins.map((w) => (
                    <button key={w.id} onClick={() => editWin(w)}>
                      <span>{w.title}</span>
                      <time>{shortDate(w.date)}</time>
                      <Ellipsis size={17} />
                    </button>
                  ))}
                  {!wins.length && <p>Your first win will appear here.</p>}
                </div>
              </div>
            </div>
          </section>
        </div>
        <footer>
          <button onClick={settings}>
            <Settings size={16} />
            Backup &amp; settings
          </button>
          <button onClick={() => go('overview')}>
            Back to top <ArrowUpRight size={16} />
          </button>
        </footer>
      </main>
      {modal && (
        <Dialogs
          modal={modal}
          close={() => open(null)}
          data={data}
          filter={filter}
          q={q}
          notify={notify}
          save={(next, opts) => {
            change(next)
            if (opts?.q) setQ(opts.q)
            if (opts?.clear) setFilter(-1)
            if (opts?.restore) {
              setBlocked(false)
              setOffset(0)
              setDraft('')
              setQ(1)
              setFilter(-1)
            }
          }}
        />
      )}
      {toast && (
        <div role="status" className="toast">
          <Check size={18} />
          {toast}
          {undo && (
            <button
              onClick={() => {
                change({
                  accounts: accounts.map((a) =>
                    a.id === undo.id ? { ...a, saved: cents(a.saved - undo.amount) } : a,
                  ),
                })
                notify('Deposit undone')
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </>
  )
}

const phases = [
  ['Inhale', 4],
  ['Hold', 4],
  ['Exhale', 6],
] as const
function Breathing() {
  const [running, start] = useState(false)
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!running) return
    const t = performance.now() - seconds * 1000
    const timer = setInterval(() => {
      const s = (performance.now() - t) / 1000
      if (s >= 56) {
        setSeconds(0)
        start(false)
      } else setSeconds(s)
    }, 60)
    return () => clearInterval(timer)
  }, [running])
  const elapsed = seconds % 14
  const phase = elapsed < 4 ? 0 : elapsed < 8 ? 1 : 2
  const k = phase === 0 ? elapsed / 4 : phase === 1 ? 1 : 1 - (elapsed - 8) / 6
  return (
    <section className="breathing">
      <div className="cardhead">
        <h2>Guided breathing</h2>
        <Wind size={20} />
      </div>
      <div className="orb">
        <div style={{ transform: 'scale(' + (1 + k * 0.38) + ')' }} />
        <b>{seconds || running ? phases[phase][0] : 'Breathe'}</b>
        <span>{seconds || running ? Math.ceil([4, 8, 14][phase] - elapsed) + 's' : '4 cycles'}</span>
      </div>
      <div className="breathactions">
        <button className="secondary" onClick={() => start(!running)}>
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'Pause' : seconds ? 'Resume' : 'Start session'}
        </button>
        <button
          className="icon"
          aria-label="Reset breathing"
          onClick={() => {
            setSeconds(0)
            start(false)
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </section>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
