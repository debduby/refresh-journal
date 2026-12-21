import { useParams, useNavigate, Link } from 'react-router-dom'
import { useJournal, useEntryForm } from '../store.jsx'
import { Shell, RowLink, Field, SaveBar } from '../ui.jsx'
import { REFLECTIONS, STOPS, BADGES, GRAD_HABIT_OPTIONS, isF1, stopFor } from '../content.js'
import { today, openReflections, reflectionOpensOn, fmtShort, currentStop, currentMonth } from '../program.js'
import { Icon } from '../ui.jsx'

export const sectionsFor = (r, grp) =>
  r.sections.filter((s) => s.for === 'all' || (s.for === 'f1' ? isF1(grp) : !isF1(grp)))

export default function Reflect() {
  const { entry } = useJournal()
  const t = today()
  const open = openReflections(t).reverse()
  const upcoming = REFLECTIONS.find((r) => t < reflectionOpensOn(r))
  return (
    <Shell>
      <div>
        <div className="eyebrow">Pause, reflect, evolve</div>
        <h1 style={{ marginTop: 4 }}>Monthly reflections</h1>
      </div>
      <p className="muted">
        Approach these questions with radical honesty, curiosity, and compassion. There are no right or wrong answers, only valuable information.
      </p>
      {open.map((r) => {
        const e = entry('reflection', r.key)
        return <RowLink key={r.key} to={'/reflect/' + r.key} title={r.title} sub={e?.done ? 'Complete' : e ? 'In progress' : 'Ready for you'} done={e?.done} />
      })}
      {upcoming && <p className="muted">Next: “{upcoming.title}” opens {fmtShort(reflectionOpensOn(upcoming))}.</p>}
    </Shell>
  )
}

export function Reflection() {
  const { key } = useParams()
  const nav = useNavigate()
  const { profile } = useJournal()
  const r = REFLECTIONS.find((x) => x.key === key)
  const { data, set, save, status } = useEntryForm('reflection', key, { answers: {} })
  if (!r) return <Shell back="/reflect">Not found.</Shell>
  const secs = sectionsFor(r, profile.grp)
  return (
    <Shell back="/reflect" title="REFLECT">
      <div>
        <div className="eyebrow">Month {r.month}</div>
        <h1 style={{ marginTop: 4 }}>{r.title}</h1>
      </div>
      {r.intro && <p className="pre">{r.intro}</p>}
      {secs.map((s, si) => (
        <div className="card" key={si}>
          <div className="eyebrow">{s.title}</div>
          {s.intro && <p className="pre">{s.intro}</p>}
          {s.prompts.map((q, qi) => {
            const id = `${si}.${qi}`
            return (
              <Field
                key={id}
                id={'q' + id}
                label={`${qi + 1}. ${q}`}
                multiline
                rows={4}
                value={data.answers?.[q]}
                onChange={(v) => set((d) => ({ ...d, answers: { ...d.answers, [q]: v } }))}
              />
            )
          })}
          {s.badges && (
            <Link className="btn ghost" to="/badges">
              Go to my badges and certificate
            </Link>
          )}
          {s.outro && <p className="muted pre">{s.outro}</p>}
        </div>
      ))}
      <SaveBar
        label={data.done ? 'Saved' : 'Save as complete'}
        status={status}
        save={async () => {
          await save({ ...data, done: true })
          nav('/reflect')
        }}
      />
    </Shell>
  )
}

export function RoadMap() {
  const { profile } = useJournal()
  const t = today()
  const now = currentStop(t)
  return (
    <Shell back="/" title="ROAD MAP">
      <div>
        <div className="eyebrow">Spring 2027 road map</div>
        <h1 style={{ marginTop: 4 }}>Your 15-week journey</h1>
      </div>
      <ol style={{ listStyle: 'none', padding: 0, margin: 0, position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: 29, top: 10, bottom: 10, width: 14, borderRadius: 7, background: '#8fd3cf' }} />
        {STOPS.map((s0, i) => {
          const s = stopFor(s0, profile.grp)
          const past = i < now
          const isNow = i === now
          return (
            <li key={s.date} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 18, position: 'relative' }}>
              <div
                style={{
                  width: 72, height: 72, flexShrink: 0, borderRadius: '50%', boxSizing: 'border-box',
                  border: `5px solid ${isNow ? 'var(--clay)' : 'var(--teal-dark)'}`,
                  background: past ? 'var(--teal-dark)' : '#fff', color: past ? '#fff' : 'var(--teal-dark)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
                  fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 12, lineHeight: 1.15, padding: 4,
                }}
              >
                {past ? '✓' : s.label}
              </div>
              <div className="card" style={{ flex: 1, border: isNow ? '2px solid var(--clay)' : 0 }}>
                {isNow && (
                  <span style={{ alignSelf: 'flex-start', background: 'var(--clay)', color: '#3d2417', fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: '3px 8px', borderRadius: 99 }}>
                    YOU ARE HERE
                  </span>
                )}
                <div className="muted" style={{ fontWeight: 600 }}>
                  {s.label}
                </div>
                <h3>{s.title}</h3>
                <p className="muted pre">{s.detail}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="card">
        <div className="eyebrow">Graduate and Solo habit options</div>
        <p className="muted">{GRAD_HABIT_OPTIONS.join(' · ')}</p>
      </div>
    </Shell>
  )
}

export function Badges() {
  const { badges, toggleBadge, profile } = useJournal()
  const t = today()
  const m = currentMonth(t)
  const earned = BADGES.filter((b) => badges[b.id])
  return (
    <Shell back="/" title="BADGES">
      <div>
        <div className="eyebrow">Competency check</div>
        <h1 style={{ marginTop: 4 }}>Habit Mastery Certificate</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          {isF1(profile.grp)
            ? 'Claim a badge for each habit you feel competent practicing. It goes on your certificate.'
            : 'Claim the badges for habits you’ve developed. You can also design your own badge and share it with your team.'}
        </p>
      </div>
      <div className="cert">
        <div style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, letterSpacing: 3, fontSize: 13, color: '#00808a', textAlign: 'center' }}>
          {(profile.name || '').toUpperCase()}’S CERTIFICATE · {earned.length} EARNED
        </div>
        <div className="cert-grid">
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} className={earned[i] ? 'got' : ''} title={earned[i]?.name}>
              {earned[i] && <Icon name={earned[i].icon} size={24} />}
            </div>
          ))}
        </div>
      </div>
      <h2>Your badges</h2>
      <div className="badges">
        {BADGES.map((b) => {
          const got = !!badges[b.id]
          const can = m > 0
          return (
            <button key={b.id} className={'badge' + (got ? ' got' : can ? ' can' : '')} aria-pressed={got} disabled={!can} onClick={() => toggleBadge(b.id, m)}>
              <span className="medal">
                <Icon name={b.icon} />
              </span>
              <span className="n">{b.name}</span>
              <span className="st">{got ? 'Earned' : can ? 'Tap to claim' : 'Opens in Month 1'}</span>
            </button>
          )
        })}
      </div>
    </Shell>
  )
}
