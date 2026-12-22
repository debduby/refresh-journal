import { useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useJournal } from './store.jsx'
import { DEMO, db } from './data.js'
import { presetHabits, habitKind, GROUPS, STOPS, stopFor } from './content.js'
import { today, addDays, fmtShort, fmtDow, part1Date, inBeta } from './program.js'

export function Shell({ children, back, wide, title }) {
  const { isCoach } = useJournal()
  const nav = useNavigate()
  return (
    <div className={'app' + (wide ? ' wide' : '')}>
      {DEMO && <div className="demo">Demo mode: entries are saved in this browser only.</div>}
      {sessionStorage.getItem('refresh-today') && <TestPanel />}
      <header className="topbar">
        {back ? (
          <button onClick={() => (window.history.length > 1 ? nav(-1) : nav(back))}>‹ Back</button>
        ) : (
          <span className="wordmark">REFRESH</span>
        )}
        {back && <span className="wordmark">{title || 'REFRESH'}</span>}
        <span style={{ display: 'flex', gap: 16 }}>
          {isCoach && !wide && <Link to="/coach">Coach view</Link>}
          {wide && <Link to="/">Member view</Link>}
          {!back && !wide && (
            <button
              onClick={async () => {
                await db.signOut()
                window.location.href = '/'
              }}
            >
              Sign out
            </button>
          )}
        </span>
      </header>
      <main className="main">{children}</main>
      {!wide && (
        <nav className="tabs" aria-label="Main">
          <NavLink to="/" end>
            Today
          </NavLink>
          <NavLink to="/habits">Habits</NavLink>
          <NavLink to="/journal">Journal</NavLink>
          <NavLink to="/reflect">Reflect</NavLink>
        </nav>
      )}
    </div>
  )
}

// Tester mode (turn on with ?test, or ?today=YYYY-MM-DD): move through the
// semester day by day and switch groups, to try every part of the app.
// Only changes what this tester sees; members are unaffected.
function TestPanel() {
  const { profile, isCoach, saveProfile, foodParts, saveEntry } = useJournal()
  const t = today()
  const loc = useLocation()
  const [note, setNote] = useState(null)
  const [sent, setSent] = useState('')
  const sendNote = async () => {
    const text = (note || '').trim()
    if (!text) return
    setSent('Sending…')
    try {
      await saveEntry('feedback', new Date().toISOString(), { text, page: loc.pathname, asOf: t, grp: profile.grp })
      setNote(null)
      setSent('Thanks! Your note was sent.')
    } catch (err) {
      setSent('Not sent: ' + (err.message || 'check your connection'))
    }
  }
  const go = (d) => {
    sessionStorage.setItem('refresh-today', d)
    window.location.href = window.location.pathname
  }
  const jumps = [
    ...STOPS.map((x) => ({ d: x.date, label: `${fmtShort(x.date)}: ${stopFor(x, profile.grp).title}` })),
    ...(foodParts ? [2, 5, 10] : []).map((n) => ({ d: part1Date(n), label: `${fmtShort(part1Date(n))}: Part 1, Day ${n}` })),
  ].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0))
  const groups = isCoach || profile.grp === 'Coach' ? [...GROUPS, 'Coach'] : GROUPS
  const sel = { fontSize: 13, padding: '4px 6px', borderRadius: 8, border: '1px solid #b98a6e', background: '#fff', color: 'inherit', maxWidth: '100%' }
  const btn = { ...sel, padding: '4px 10px', fontWeight: 700 }
  return (
    <div className="demo testpanel" role="region" aria-label="Tester controls">
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
        <strong>Tester</strong>
        <button style={btn} aria-label="Previous day" onClick={() => go(addDays(t, -1))}>‹</button>
        <span style={{ fontWeight: 700, minWidth: 82, textAlign: 'center' }}>{fmtDow(t)} {fmtShort(t)}</span>
        <button style={btn} aria-label="Next day" onClick={() => go(addDays(t, 1))}>›</button>
        <button style={btn} aria-label="Next week" onClick={() => go(addDays(t, 7))}>+1 wk</button>
        {!inBeta() && <button
          style={{ ...btn, background: 'none', border: 0, textDecoration: 'underline', fontWeight: 400 }}
          onClick={() => {
            sessionStorage.removeItem('refresh-today')
            window.location.href = '/'
          }}
        >
          Exit
        </button>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
        <select aria-label="Jump to a date" style={sel} value="" onChange={(e) => e.target.value && go(e.target.value)}>
          <option value="">Jump to…</option>
          {jumps.map((j) => (
            <option key={j.d + j.label} value={j.d}>
              {j.label}
            </option>
          ))}
        </select>
        <select
          aria-label="View as group"
          style={sel}
          value={profile.grp}
          onChange={async (e) => {
            await saveProfile({ grp: e.target.value })
            window.location.href = window.location.pathname
          }}
        >
          {groups.map((g) => (
            <option key={g} value={g}>
              As {g}
            </option>
          ))}
        </select>
        <button style={btn} onClick={() => { setNote(note === null ? '' : null); setSent('') }}>
          Send app feedback
        </button>
      </div>
      {sent && <div style={{ marginTop: 6, fontWeight: 600 }} role="status">{sent}</div>}
      {note !== null && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8, textAlign: 'left' }}>
          <label htmlFor="fb" style={{ fontWeight: 600 }}>
            What did you notice on this screen? Anything confusing, broken or missing?
          </label>
          <textarea id="fb" rows={3} value={note} onChange={(e) => setNote(e.target.value)} style={{ fontSize: 15, borderRadius: 8, padding: 8 }} autoFocus />
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ ...btn, background: 'var(--teal)', color: '#fff', border: 0 }} onClick={sendNote} disabled={!note.trim()}>
              Send
            </button>
            <button style={btn} onClick={() => setNote(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function RowLink({ to, title, sub, dark, done }) {
  return (
    <Link to={to} className={'row-link' + (dark ? ' dark' : '')}>
      <span style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {done && (
          <span className="done-dot" aria-label="Done">
            ✓
          </span>
        )}
        <span>
          <span className="t">{title}</span>
          {sub && <span className="s">{sub}</span>}
        </span>
      </span>
      <span className="chev" aria-hidden="true">
        ›
      </span>
    </Link>
  )
}

export function SaveBar({ save, status, label = 'Save' }) {
  return (
    <div className="savebar">
      <button className="btn" onClick={() => save()}>
        {label}
      </button>
      <span className="status" role="status">
        {status}
      </span>
    </div>
  )
}

export function Field({ id, label, value, onChange, multiline, placeholder, rows }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={id} className={multiline ? '' : 'sublabel'}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value || ''}
          rows={rows || 3}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input id={id} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  )
}

export function Rating({ label, value, onChange }) {
  return (
    <div className="rating" role="group" aria-label={label + ', 1 to 5'}>
      <span style={{ fontSize: 14 }}>{label}</span>
      <span className="opts">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} aria-pressed={value === n} aria-label={`${label} ${n} of 5`} onClick={() => onChange(value === n ? null : n)}>
            {n}
          </button>
        ))}
      </span>
    </div>
  )
}

// The habits a member works on during month m: the ones their track sets,
// plus the ones they chose in their habit plan.
export function habitsFor(profile, entry, m) {
  if (!m) return []
  const plan = entry('habits', 'm' + m) || {}
  return presetHabits(profile.grp, m)
    .map((p, i) => p || plan['h' + (i + 1)] || '')
    .map((h) => h.trim())
    .filter(Boolean)
}
// Habits that get a check-in each day (worksheets don't).
export const dailyHabits = (habits) => habits.filter((h) => habitKind(h) !== 'worksheet')

// A 1–10 scale of round buttons, with words under a few of the numbers.
export function Scale10({ label, value, onChange, words = {} }) {
  return (
    <div role="group" aria-label={label + ', 1 to 10'} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontWeight: 600, fontSize: 14 }}>{label}</span>
      <span className="scale10">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-pressed={value === n} aria-label={`${n}${words[n] ? ', ' + words[n] : ''}`} onClick={() => onChange(value === n ? null : n)}>
            {n}
            <small aria-hidden="true">{words[n] || ''}</small>
          </button>
        ))}
      </span>
    </div>
  )
}
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ICONS = {
  moon: <path {...P} d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  walk: (
    <g {...P}>
      <circle cx="13" cy="4.5" r="1.8" />
      <path d="M10 21l2.5-6 3 3V22M12.5 15l1-6-4 2-1.5 3.5M13.5 9l2 3 3 1" />
    </g>
  ),
  note: (
    <g {...P}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </g>
  ),
  dumbbell: <path {...P} d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" />,
  drop: <path {...P} d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" />,
  heart: <path {...P} d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  phone: (
    <g {...P}>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M4 4l16 16" />
    </g>
  ),
  stretch: (
    <g {...P}>
      <circle cx="15" cy="4.5" r="1.8" />
      <path d="M5 21l5-6 3 1 2-6 4-3M13 16l3 5" />
    </g>
  ),
  leaf: <path {...P} d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l8-8" />,
  clock: (
    <g {...P}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </g>
  ),
  star: <path {...P} d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />,
}
export function Icon({ name, size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name] || ICONS.star}
    </svg>
  )
}
