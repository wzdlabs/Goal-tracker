export const KEY = 'orbit.planner.v1'
const defaultName = import.meta.env.VITE_DISPLAY_NAME?.trim().slice(0, 50) || 'Guest'
export const colors = ['#5aebbe', '#b698ff', '#68acff', '#ff8d91', '#ffc265']
export const statuses = ['Not started', 'Working on it', 'Achieved']
export const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2)
export const pad = (v: number) => String(v).padStart(2, '0')
export const dateKey = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
export const shiftDay = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12)
export const parseDay = (s: string) => new Date(s + 'T12:00:00')
export const shortDate = (s: string) =>
  parseDay(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const quarter = (date: string) => Math.ceil(Number(date.slice(5, 7)) / 3)
export const percent = (part: number, total: number) => (total ? Math.round((100 * part) / total) : 0)
export const money = (v: number) =>
  v.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: v % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  })
export const cents = (v: number) => Math.round(v * 100) / 100
export type Step = { id: string; title: string; goal: number; due: string; status: number }
export type Account = { id: string; title: string; saved: number; target: number; icon: number }
export type Habit = { id: string; title: string; days: string[] }
export type Win = { id: string; title: string; date: string }
export type Goal = { title: string; score: number; icon: number }
export type Data = {
  version: 1
  profileVersion?: number
  name: string
  year: number
  goals: Goal[]
  steps: Step[]
  accounts: Account[]
  monthly: number
  habits: Habit[]
  water: Record<string, number>
  glasses: number
  wins: Win[]
  notes: string
}
export function example(): Data {
  const steps: [string, number, string, number][] = [
    ['Update resume and portfolio', 0, '01-15', 2],
    ['Build an emergency fund', 1, '01-31', 1],
    ['Launch a personal website', 2, '02-10', 1],
    ['Run my first 5K', 3, '02-28', 0],
    ['Read 3 books', 4, '03-10', 2],
    ['Complete a certification', 0, '03-20', 0],
    ['Set up automatic savings', 1, '03-31', 2],
    ['Create a monthly budget', 1, '04-03', 2],
    ['Develop a business plan', 2, '04-12', 2],
    ['Start strength training', 3, '04-25', 2],
    ['Attend an industry event', 0, '05-10', 2],
    ['Plan a weekend getaway', 4, '05-15', 1],
    ['Pitch a new service', 2, '06-10', 0],
    ['Review subscription costs', 1, '06-30', 2],
    ['Organize a group hike', 3, '07-12', 2],
    ['Join a book club', 4, '07-31', 2],
    ['Interview five customers', 2, '08-12', 2],
    ['Lead a team workshop', 0, '08-20', 2],
    ['Save for a vacation', 1, '09-01', 1],
    ['Create a product demo', 2, '09-20', 0],
    ['Improve sleep routine', 3, '09-30', 1],
    ['Start a newsletter', 2, '10-12', 1],
    ['Try a painting class', 4, '10-25', 0],
    ['Review savings plan', 1, '11-10', 0],
    ['Complete a fitness challenge', 3, '11-30', 2],
    ['Send holiday cards', 4, '12-15', 0],
    ['Plan next year’s launch', 2, '12-20', 0],
  ]
  const today = new Date()
  return {
    version: 1,
    name: defaultName,
    profileVersion: 2,
    year: 2027,
    goals: ['Career', 'Finances', 'Business', 'Health', 'Personal'].map((title, icon) => ({
      title,
      icon,
      score: [8, 6, 5, 8, 7][icon],
    })),
    steps: steps.map(([title, goal, date, status]) => ({
      id: id(),
      title,
      goal,
      due: '2027-' + date,
      status,
    })),
    monthly: 1000,
    accounts: [
      ['Emergency fund', 4500, 10000],
      ['Travel fund', 2450, 5000],
      ['New laptop', 1500, 3000],
    ].map(([title, saved, target], icon) => ({
      id: id(),
      title: String(title),
      saved: +saved,
      target: +target,
      icon,
    })),
    glasses: 8,
    water: { [dateKey(today)]: 4 },
    habits: ['Morning walk', 'Read 20 minutes', 'Meditate', 'Sleep 8 hours'].map((title, index) => ({
      id: id(),
      title,
      days: Array.from({ length: 7 }, (_, i) => dateKey(shiftDay(today, -i))).filter(
        (_, i) => (i + index) % 3 !== 0,
      ),
    })),
    wins: ['Made time for a long walk', 'Finished a book', 'Tried a new recipe'].map((title, i) => ({
      title,
      id: id(),
      date: dateKey(shiftDay(today, -i)),
    })),
    notes: '',
  }
}

export function changeYear(data: Data, year: number): Data {
  return {
    ...data,
    year,
    steps: data.steps.map((step) => {
      const due = year + step.due.slice(4)
      return { ...step, due: dateKey(parseDay(due)) === due ? due : year + '-02-28' }
    }),
  }
}

const integer = (x: number, a: number, b: number) => Number.isInteger(x) && x >= a && x <= b
const label = (x: string, max = 100) => typeof x === 'string' && !!x.trim() && x.length <= max
const day = (x: string) =>
  typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && dateKey(parseDay(x)) === x
const amount = (x: number) => Number.isFinite(x) && x >= 0 && x <= 999999999 && cents(x) === x
function entries<T extends { id: string; title: string }>(a: T[], test: (x: T) => boolean) {
  return (
    Array.isArray(a) &&
    a.every((x) => label(x.id) && label(x.title, 200) && test(x)) &&
    new Set(a.map((x) => x.id)).size === a.length
  )
}
export function decode(raw: string): Data {
  const x: Data = JSON.parse(raw)
  if (
    x.version === 1 &&
    integer(x.year, 1900, 9999) &&
    label(x.name, 50) &&
    Array.isArray(x.goals) &&
    x.goals.length === 5 &&
    x.goals.every((g) => label(g.title, 24) && integer(g.score, 0, 10) && integer(g.icon, 0, 9)) &&
    entries(
      x.steps,
      (s) =>
        integer(s.goal, 0, 4) &&
        integer(s.status, 0, 2) &&
        day(s.due) &&
        s.due.startsWith(String(x.year)),
    ) &&
    entries(
      x.accounts,
      (a) =>
        amount(a.target) &&
        a.target > 0 &&
        amount(a.saved) &&
        a.saved <= a.target &&
        integer(a.icon, 0, 7),
    ) &&
    amount(x.monthly) &&
    entries(x.wins, (w) => day(w.date)) &&
    entries(x.habits, (h) => Array.isArray(h.days) && h.days.every(day)) &&
    integer(x.glasses, 1, 20) &&
    x.water &&
    typeof x.water === 'object' &&
    !Array.isArray(x.water) &&
    Object.entries(x.water).every(([k, v]) => day(k) && integer(v, 0, 20)) &&
    typeof x.notes === 'string'
  )
    // Replace the previous sample profile only once, preserving personalized profiles.
    return x.profileVersion === 2
      ? x
      : {
          ...x,
          profileVersion: 2,
          name: ['Alex', 'Alex Morgan'].includes(x.name.trim()) ? defaultName : x.name,
        }
  throw Error('Invalid planner data')
}
export function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return { data: raw ? decode(raw) : example(), error: false }
  } catch {
    return { data: example(), error: true }
  }
}
