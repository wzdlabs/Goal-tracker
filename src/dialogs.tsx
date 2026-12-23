import { useEffect, useState, useRef, type FormEvent, type ReactNode } from 'react'
import { X, Trash2, Download, Upload, AlertTriangle, HardDrive } from 'lucide-react'
import {
  changeYear,
  decode,
  colors,
  statuses,
  quarter,
  cents,
  id,
  money,
  pad,
  type Data,
  type Step,
  type Account,
  type Habit,
  type Win,
} from './model'
import { symbols, symbolNames, accountNames, accountSymbols } from './visuals'
export type Modal =
  | { kind: 'step'; item?: Step }
  | { kind: 'account'; item?: Account }
  | { kind: 'deposit'; item: Account }
  | { kind: 'goals' | 'settings' | 'water' | 'monthly' }
  | { kind: 'habit'; item?: Habit }
  | { kind: 'win'; item: Win }
type Props = {
  modal: Modal
  close: () => void
  data: Data
  filter: number
  q: number
  notify: (message: string, undo?: { id: string; amount: number }) => void
  save: (part: Partial<Data>, options?: { q?: number; clear?: boolean; restore?: boolean }) => void
}

function download(data: Data) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'Goal-Planner-' + data.year + '-backup.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
function Currency({
  label,
  name,
  amount,
  max = 999999999,
  min = 0,
}: {
  label: string
  name: string
  amount?: number
  max?: number
  min?: number
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        required
        type="number"
        step="0.01"
        min={min}
        max={max}
        inputMode="decimal"
        defaultValue={amount}
        placeholder="0.00"
      />
    </label>
  )
}
export function Dialogs({ modal, close, data, filter, q, notify, save }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const [error, fail] = useState('')
  const [confirm, ask] = useState<'remove' | 'import' | 'clear' | null>(null)
  const [incoming, preview] = useState<Data>()
  const [goals, setGoals] = useState(data.goals)
  const [icon, setIcon] = useState(
    modal.kind === 'account' ? (modal.item?.icon ?? data.accounts.length % 8) : 0,
  )
  const [due, setDue] = useState(
    modal.kind === 'step' && modal.item
      ? modal.item.due
      : data.year + '-' + pad(q * 3) + '-' + (q === 1 || q === 4 ? '31' : '30'),
  )
  const [year, setYear] = useState(String(data.year))
  const [deposit, setDeposit] = useState('')
  const item = 'item' in modal ? modal.item : undefined
  const editing = !!item
  const remaining = modal.kind === 'deposit' ? cents(modal.item.target - modal.item.saved) : 0
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      el.close()
    }
  }, [])
  function finish(message: string, revert?: { id: string; amount: number }) {
    notify(message, revert)
    close()
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const read = (k: string) => String(f.get(k) ?? '').trim()
    const title = read('title')
    if (f.has('title') && !title) return fail('Please enter a name.')
    const key = item?.id ?? id()
    switch (modal.kind) {
      case 'step': {
        const goal = +read('goal')
        const step = { id: key, title, goal, due, status: +read('status') }
        save(
          { steps: editing ? data.steps.map((s) => (s.id === key ? step : s)) : [...data.steps, step] },
          { q: quarter(due), clear: filter !== goal },
        )
        finish((editing ? 'Step saved' : 'Step added') + ' in Q' + quarter(due))
        return
      }
      case 'goals': {
        const clean = goals.map((g) => ({ ...g, title: g.title.trim() }))
        if (clean.some((g) => !g.title) || new Set(clean.map((g) => g.title.toLowerCase())).size < 5)
          return fail('Give each goal a different name.')
        save({ goals: clean })
        break
      }
      case 'account': {
        const saved = +read('saved'),
          target = +read('target')
        if (saved > target) return fail('The amount saved exceeds your target.')
        const account = { id: key, title, saved, target, icon }
        save({
          accounts: editing
            ? data.accounts.map((a) => (a.id === key ? account : a))
            : [...data.accounts, account],
        })
        break
      }
      case 'deposit': {
        const amount = +deposit
        if (!Number.isFinite(amount) || amount <= 0 || amount > remaining)
          return fail('Enter an amount up to ' + money(remaining) + '.')
        save({
          accounts: data.accounts.map((a) =>
            a.id === key ? { ...a, saved: cents(a.saved + amount) } : a,
          ),
        })
        finish(money(amount) + ' added to ' + item!.title, { id: key, amount })
        return
      }
      case 'monthly':
        save({ monthly: +read('monthly') })
        break
      case 'water':
        save({ glasses: +read('glasses') })
        break
      case 'habit':
        save({
          habits: editing
            ? data.habits.map((h) => (h.id === key ? { ...h, title } : h))
            : [...data.habits, { id: key, title, days: [] }],
        })
        break
      case 'win':
        save({ wins: data.wins.map((w) => (w.id === key ? { ...w, title, date: read('date') } : w)) })
        break
      case 'settings': {
        const name = read('name')
        if (!name) return fail('Please enter a display name.')
        save({ ...changeYear(data, +year), name })
        break
      }
    }
    finish('Changes saved')
  }
  function confirmAction() {
    if (confirm === 'import' && incoming) {
      save(incoming, { restore: true })
      finish('Backup restored')
    }
    if (confirm === 'clear') {
      save(
        {
          steps: [],
          accounts: [],
          habits: [],
          water: {},
          wins: [],
          notes: '',
          goals: data.goals.map((g) => ({ ...g, score: 0 })),
          monthly: 0,
        },
        { restore: true },
      )
      finish('Planner cleared')
    }
    if (confirm === 'remove' && item) {
      const fields = { step: 'steps', account: 'accounts', habit: 'habits', win: 'wins' } as const
      const field = fields[modal.kind as keyof typeof fields]
      save({ [field]: data[field].filter((x) => x.id !== item.id) })
      finish('Removed ' + item.title)
    }
  }
  const titleInput = (label: string, placeholder: string) => (
    <label>
      {label}
      <input
        name="title"
        required
        maxLength={200}
        defaultValue={item?.title}
        placeholder={placeholder}
      />
    </label>
  )
  const action = editing ? 'Edit ' : 'Add '
  let title = '',
    button = 'Save changes',
    content: ReactNode
  switch (modal.kind) {
    case 'step':
      title = action + 'step'
      if (!editing) button = 'Add step'
      content = (
        <>
          {titleInput('Step name', 'What do you want to achieve?')}
          <label>
            Goal
            <select name="goal" defaultValue={modal.item?.goal ?? Math.max(filter, 0)}>
              {data.goals.map((g, i) => (
                <option key={i} value={i}>
                  {g.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Due date · Q{quarter(due) || q}
            <input
              type="date"
              required
              min={data.year + '-01-01'}
              max={data.year + '-12-31'}
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
          <label>
            Status
            <select name="status" defaultValue={modal.item?.status ?? 0}>
              {statuses.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </>
      )
      break
    case 'goals':
      title = 'Edit goals'
      content = (
        <>
          <p>Names and icons update across the jars, roadmap and life balance chart.</p>
          {goals.map((g, i) => {
            const Icon = symbols[g.icon]
            return (
              <div className="goaledit" key={i}>
                <Icon size={22} color={colors[i]} />
                <input
                  aria-label={'Goal ' + (i + 1)}
                  required
                  maxLength={24}
                  value={g.title}
                  onChange={(e) =>
                    setGoals(goals.map((v, n) => (n === i ? { ...v, title: e.target.value } : v)))
                  }
                />
                <select
                  aria-label={'Icon ' + (i + 1)}
                  value={g.icon}
                  onChange={(e) =>
                    setGoals(goals.map((v, n) => (n === i ? { ...v, icon: +e.target.value } : v)))
                  }
                >
                  {symbolNames.map((name, j) => (
                    <option key={j} value={j}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )
          })}
        </>
      )
      break
    case 'account':
      title = action + 'savings target'
      if (!editing) button = 'Add target'
      content = (
        <>
          {titleInput('Target name', 'Travel fund')}
          <div className="choices">
            {accountSymbols.map((Icon, i) => (
              <button
                aria-label={accountNames[i]}
                type="button"
                key={i}
                aria-pressed={i === icon}
                onClick={() => setIcon(i)}
              >
                <Icon size={20} />
              </button>
            ))}
          </div>
          <Currency label="Target ($)" name="target" min={0.01} amount={modal.item?.target} />
          <Currency label="Already saved ($)" name="saved" amount={modal.item?.saved ?? 0} />
        </>
      )
      break
    case 'deposit':
      title = 'Add savings'
      button = 'Log deposit'
      content = (
        <>
          <p>
            {modal.item.title} · {money(remaining)} remaining
          </p>
          <div className="quick">
            {[100, 250, 500].map((n) => (
              <button
                type="button"
                disabled={remaining < n}
                className="secondary"
                aria-pressed={n === Number(deposit)}
                key={n}
                onClick={() => setDeposit(String(n))}
              >
                +${n}
              </button>
            ))}
          </div>
          <label>
            Amount ($)
            <input
              type="number"
              min=".01"
              max={remaining}
              step=".01"
              required
              inputMode="decimal"
              placeholder="Custom amount"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="textbutton mint"
            onClick={() => setDeposit(String(remaining))}
          >
            Add remaining {money(remaining)}
          </button>
        </>
      )
      break
    case 'monthly':
      title = 'Savings projection'
      content = (
        <>
          <p>
            The planner divides the total remaining by your monthly savings and rounds up to the next full
            month. The estimate starts today and excludes interest.
          </p>
          <Currency label="Monthly savings ($)" name="monthly" amount={data.monthly} />
        </>
      )
      break
    case 'water':
      title = 'Water goal'
      content = (
        <label>
          Glasses per day
          <input type="number" name="glasses" min="1" max="20" required defaultValue={data.glasses} />
        </label>
      )
      break
    case 'habit':
      title = action + 'habit'
      if (!editing) button = 'Add habit'
      content = titleInput('Habit name', 'Morning walk')
      break
    case 'win':
      title = 'Edit win'
      content = (
        <>
          {titleInput('Win', 'What went well?')}
          <label>
            Date
            <input
              type="date"
              min="0001-01-01"
              max="9999-12-31"
              required
              name="date"
              defaultValue={modal.item.date}
            />
          </label>
        </>
      )
      break
    case 'settings':
      title = 'Backup & settings'
      content = (
        <>
          <label>
            Display name
            <input name="name" defaultValue={data.name} maxLength={50} required />
          </label>
          <label>
            Planner year
            <input
              type="number"
              min="1900"
              max="9999"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </label>
          {+year !== data.year && (
            <p>
              Changing the year moves all roadmap dates to that year. February 29 moves to February 28 in
              non-leap years. Wellness and win history stay on their original dates.
            </p>
          )}
          <div className="backups">
            <h3>
              <HardDrive size={17} />
              Local backup
            </h3>
            <p>
              Saved in this browser only. Export your saved planner to a JSON file, then import it on
              another device. Backups include your notes.
            </p>
            <div className="quick">
              <button type="button" className="secondary" onClick={() => download(data)}>
                <Download size={16} />
                Export JSON
              </button>
              <button type="button" className="secondary" onClick={() => file.current?.click()}>
                <Upload size={16} />
                Import JSON
              </button>
            </div>
            <input
              hidden
              ref={file}
              type="file"
              accept=".json,application/json"
              aria-label="Import file"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                try {
                  const next = decode(await f.text())
                  preview(next)
                  ask('import')
                  fail('')
                } catch {
                  fail('Invalid planner backup. Your planner has not been changed.')
                }
              }}
            />
            <button type="button" className="textbutton red" onClick={() => ask('clear')}>
              <Trash2 size={16} />
              Clear planner data
            </button>
          </div>
        </>
      )
      break
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        if (confirm) ask(null)
        else close()
      }}
      aria-labelledby="dialogtitle"
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="sheet">
        <div className="cardhead">
          <h2 id="dialogtitle">
            {confirm
              ? confirm === 'import'
                ? 'Restore backup?'
                : confirm === 'clear'
                  ? 'Clear planner?'
                  : 'Remove item?'
              : title}
          </h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {confirm && (
          <div className="confirm">
            <AlertTriangle color="#ffb374" />
            <p>
              {confirm === 'remove'
                ? 'Remove “' + item?.title + '” and its history? This cannot be undone.'
                : confirm === 'clear'
                  ? 'Remove all steps, targets, habits, water entries, notes and wins, and reset your scores and monthly savings. Goal names and profile settings will stay.'
                  : 'Replace this planner with ' +
                    incoming?.name +
                    '’s ' +
                    incoming?.year +
                    ' backup containing ' +
                    incoming?.steps.length +
                    ' steps, ' +
                    incoming?.accounts.length +
                    ' savings targets, ' +
                    incoming?.habits.length +
                    ' habits and ' +
                    incoming?.wins.length +
                    ' wins?'}
            </p>
            {confirm !== 'remove' && (
              <button className="textbutton mint" onClick={() => download(data)}>
                Export current planner first
              </button>
            )}
            <div className="modalactions">
              <button className="secondary" onClick={() => ask(null)}>
                Cancel
              </button>
              <button className="danger" onClick={confirmAction}>
                {confirm === 'remove' ? 'Remove' : confirm === 'clear' ? 'Clear data' : 'Restore backup'}
              </button>
            </div>
          </div>
        )}
        <form hidden={!!confirm} onSubmit={submit}>
          {content}
          {error && (
            <p role="alert" className="red">
              {error}
            </p>
          )}
          <div className="modalactions">
            {editing && modal.kind !== 'deposit' && (
              <button type="button" className="textbutton red" onClick={() => ask('remove')}>
                <Trash2 size={16} />
                Remove
              </button>
            )}
            <button type="button" className="secondary" onClick={close}>
              Cancel
            </button>
            <button className="primary">{button}</button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
