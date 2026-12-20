import { useParams, useNavigate } from 'react-router-dom'
import { useJournal, useEntryForm } from '../store.jsx'
import { Shell, RowLink, Field, habitsFor } from '../ui.jsx'
import { F1_HABITS, GRAD_HABIT_OPTIONS, HABIT_PLAN_FIELDS, PROGRAM, isF1 } from '../content.js'
import { today, currentMonth, monthRange, addDays, fromISO, fmtShort, weekOf, fmtDow } from '../program.js'

export default function Habits() {
  const { profile, entry, checks, toggleCheck } = useJournal()
  const t = today()
  const m = currentMonth(t)
  if (!m) {
    return (
      <Shell>
        <h1>Habits</h1>
        <div className="card">
          <p>Your Month 1 habits begin on {fmtShort(PROGRAM.part1)}. You’ll check them in here each day.</p>
        </div>
      </Shell>
    )
  }
  const habits = habitsFor(profile, entry, m)
  const [start, end] = monthRange(m)
  const last = t < end ? t : end
  const days = []
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d)
  const lead = (fromISO(start).getDay() + 6) % 7
  const countFor = (d) => habits.filter((h) => checks[d + '/' + h]).length
  const streak = (h) => {
    let n = 0
    for (let d = checks[t + '/' + h] ? t : addDays(t, -1); checks[d + '/' + h]; d = addDays(d, -1)) n++
    return n
  }
  const monthTotal = (h) => days.filter((d) => d <= last && checks[d + '/' + h]).length

  return (
    <Shell>
      <div>
        <div className="eyebrow">Month {m} habits</div>
        <h1 style={{ marginTop: 4 }}>Today’s check-in</h1>
      </div>
      {habits.length === 0 ? (
        <RowLink to={'/habits/plan/' + m} title={`Choose your Month ${m} habits`} sub="Then check them in here each day" dark />
      ) : (
        habits.map((h) => {
          const on = !!checks[t + '/' + h]
          const s = streak(h)
          return (
            <button key={h} className={'habit' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggleCheck(t, h)}>
              <span className="check" aria-hidden="true">
                {on ? '✓' : ''}
              </span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{h}</span>
                <span style={{ fontSize: 13 }}>
                  {s ? `${s}-day streak · ` : ''}
                  {monthTotal(h)} {monthTotal(h) === 1 ? 'day' : 'days'} this month
                </span>
              </span>
            </button>
          )
        })
      )}

      {habits.length > 0 && (
        <div className="card">
          <div className="eyebrow">This week</div>
          <div className="grid7">
            {weekOf(t).map((d) => (
              <div
                key={d}
                className="daycell"
                style={{ flexDirection: 'column', height: 52, background: countFor(d) === habits.length ? 'var(--teal)' : countFor(d) ? '#8fd3cf' : 'var(--aqua-2)', color: countFor(d) === habits.length ? '#fff' : 'var(--ink)', outline: d === t ? '2px solid var(--clay)' : 'none' }}
                aria-label={`${fmtShort(d)}: ${countFor(d)} of ${habits.length} habits`}
              >
                <span style={{ fontSize: 10 }}>{fmtDow(d)}</span>
                <span>{fromISO(d).getDate()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {habits.length > 0 && (
        <div className="card">
          <div className="eyebrow">Month {m} tracker</div>
          <div className="grid7">
            {Array.from({ length: lead }, (_, i) => (
              <div key={'x' + i} className="daycell out" />
            ))}
            {days.map((d) => {
              const c = countFor(d)
              return (
                <div
                  key={d}
                  className={'daycell' + (c === habits.length ? ' full' : c ? ' part' : '') + (d === t ? ' today' : '')}
                  aria-label={`${fmtShort(d)}: ${c} of ${habits.length}`}
                >
                  {fromISO(d).getDate()}
                </div>
              )
            })}
          </div>
          <Backfill habits={habits} t={t} start={start} checks={checks} toggle={toggleCheck} />
        </div>
      )}
      <RowLink to={'/habits/plan/' + m} title={`My Month ${m} habit plan`} sub="Plan, obstacles, backup plan and supports" done={entry('habits', 'm' + m)?.saved} />
    </Shell>
  )
}

// Catch up on the last 3 days, for when life got in the way of checking in.
function Backfill({ habits, t, start, checks, toggle }) {
  const ds = [1, 2, 3].map((n) => addDays(t, -n)).filter((d) => d >= start)
  if (!ds.length) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
      <div style={{ fontWeight: 600, fontSize: 14 }}>Catch up on recent days</div>
      {ds.map((d) => (
        <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ width: 64, fontSize: 13 }}>{fmtDow(d) + ' ' + fromISO(d).getDate()}</span>
          {habits.map((h) => (
            <button key={h} className="chip" aria-pressed={!!checks[d + '/' + h]} onClick={() => toggle(d, h)}>
              {h}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export function HabitPlan() {
  const { m } = useParams()
  const month = Number(m)
  const { profile } = useJournal()
  const nav = useNavigate()
  const f1 = isF1(profile.grp)
  const def = f1 ? F1_HABITS[month] : ['', '']
  const { data, set, save, status } = useEntryForm('habits', 'm' + month, { h1: def[0], h2: def[1] })
  const picks = [data.h1, data.h2].filter(Boolean)
  const togglePick = (opt) => {
    if (data.h1 === opt) set({ h1: '' })
    else if (data.h2 === opt) set({ h2: '' })
    else if (!data.h1) set({ h1: opt })
    else set({ h2: opt })
  }
  return (
    <Shell back="/habits" title="HABITS">
      <div>
        <div className="eyebrow">Habit worksheet · Month {month}</div>
        <h1 style={{ marginTop: 4 }}>My habit plan</h1>
      </div>
      {(!f1 || month === 4) && (
        <div className="card">
          <div style={{ fontWeight: 600 }}>Need ideas? Tap up to two</div>
          <div className="chips">
            {GRAD_HABIT_OPTIONS.map((o) => (
              <button key={o} className="chip" aria-pressed={picks.includes(o)} onClick={() => togglePick(o)}>
                {o}
              </button>
            ))}
          </div>
          {month === 4 && f1 && <p className="muted">Month 4: review any habits from Months 1–3, or choose 2 new ones.</p>}
        </div>
      )}
      <div className="card">
        <Field id="h1" label="Monthly habit #1" value={data.h1} onChange={(v) => set({ h1: v })} />
        <Field id="h2" label="Monthly habit #2" value={data.h2} onChange={(v) => set({ h2: v })} />
      </div>
      <div className="card">
        {HABIT_PLAN_FIELDS.map(([k, l]) => (
          <Field key={k} id={k} label={l} multiline value={data[k]} onChange={(v) => set({ [k]: v })} />
        ))}
      </div>
      <div className="savebar">
        <button
          className="btn"
          onClick={async () => {
            await save({ ...data, saved: true })
            nav('/habits')
          }}
        >
          Save my plan
        </button>
        <span className="status" role="status">
          {status}
        </span>
      </div>
    </Shell>
  )
}
