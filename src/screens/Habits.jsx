import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useJournal, useEntryForm } from '../store.jsx'
import { Shell, RowLink, Field, Scale10, habitsFor, dailyHabits } from '../ui.jsx'
import { GRAD_HABIT_OPTIONS, HABIT_PLAN_FIELDS, HABIT_HELP, HUNGER_SCALE, PROGRAM, presetHabits, habitKind, isTeam, isTeamDecision } from '../content.js'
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
  const all = habitsFor(profile, entry, m)
  const habits = dailyHabits(all)
  const worksheets = all.filter((h) => habitKind(h) === 'worksheet')
  const openSlots = presetHabits(profile.grp, m).filter((p) => !p).length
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
  const plan = entry('habits', 'm' + m) || {}
  const decided = (h) => (isTeamDecision(h) ? (plan['d' + h.slice(-1)] || '').trim() : '')
  const monthTotal = (h) => days.filter((d) => d <= last && checks[d + '/' + h]).length

  return (
    <Shell>
      <div>
        <div className="eyebrow">Month {m} habits</div>
        <h1 style={{ marginTop: 4 }}>Today’s check-in</h1>
      </div>
      {all.length === 0 && (
        <RowLink
          to={'/habits/plan/' + m}
          title={`Write in your Month ${m} habits`}
          sub="Then check them in here each day"
          dark
        />
      )}
      {all.length > 0 && openSlots > 0 && all.length < presetHabits(profile.grp, m).length && (
        <RowLink to={'/habits/plan/' + m} title="Add your second habit" sub="You choose this one" />
      )}
      {worksheets.map((h) => (
        <div className="card" key={h}>
          <div className="eyebrow">Month {m} habit</div>
          <h3>{h}</h3>
          <p className="muted">{HABIT_HELP[h]}</p>
          <p className="muted">Your worksheet for this habit will appear here.</p>
        </div>
      ))}
      {habits.map((h) => {
          if (habitKind(h) === 'hunger') return <HungerRow key={h} h={h} t={t} streak={streak(h)} total={monthTotal(h)} />
          const on = !!checks[t + '/' + h]
          const s = streak(h)
          return (
            <button key={h} className={'habit' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggleCheck(t, h)}>
              <span className="check" aria-hidden="true">
                {on ? '✓' : ''}
              </span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>
                  {h}
                  {decided(h) ? ': ' + decided(h) : ''}
                </span>
                <span style={{ fontSize: 13 }}>
                  {s ? `${s}-day streak · ` : ''}
                  {monthTotal(h)} {monthTotal(h) === 1 ? 'day' : 'days'} this month
                </span>
              </span>
            </button>
          )
        })}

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
          <Backfill habits={habits.filter((h) => habitKind(h) === 'daily')} t={t} start={start} checks={checks} toggle={toggleCheck} />
        </div>
      )}
      <RowLink to={'/habits/plan/' + m} title={`My Month ${m} habit plan`} sub="Plan, obstacles, backup plan and supports" done={entry('habits', 'm' + m)?.saved} />
    </Shell>
  )
}

// Catch up on the last 3 days, for when life got in the way of checking in.
function Backfill({ habits, t, start, checks, toggle }) {
  const ds = [1, 2, 3].map((n) => addDays(t, -n)).filter((d) => d >= start)
  if (!ds.length || !habits.length) return null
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

// "3 and 7" on the habits list: opens the meal log.
function HungerRow({ h, t, streak, total }) {
  const { entry } = useJournal()
  const meals = entry('hunger', t)?.meals || []
  const onTarget = meals.filter(isOnTarget).length
  return (
    <Link to="/habits/hunger" className={'habit' + (meals.length ? ' on' : '')} style={{ textDecoration: 'none' }}>
      <span className="check" aria-hidden="true">
        {meals.length ? '✓' : ''}
      </span>
      <span style={{ flex: 1 }}>
        <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{h}: log a meal</span>
        <span style={{ fontSize: 13 }}>
          {meals.length ? `${meals.length} meal${meals.length > 1 ? 's' : ''} today, ${onTarget} on target` : 'Nothing logged yet today'}
          {streak ? ` · ${streak}-day streak` : ''} · {total} {total === 1 ? 'day' : 'days'} this month
        </span>
      </span>
      <span className="chev" aria-hidden="true">
        ›
      </span>
    </Link>
  )
}

// Close to the goal: started eating around 3, stopped around 7.
const isOnTarget = (x) => x.start >= 2 && x.start <= 4 && x.stop >= 6 && x.stop <= 8

// The "3 and 7" meal log: hunger before, fullness after, for each meal.
export function HungerLog() {
  const t = today()
  const params = useParams()
  const day = params.day && params.day <= t && params.day >= PROGRAM.part1 ? params.day : t
  const { entry, saveEntry, checks, setCheck } = useJournal()
  const meals = entry('hunger', day)?.meals || []
  const [start, setStart] = useState(null)
  const [stop, setStop] = useState(null)
  const [note, setNote] = useState('')
  const [status, setStatus] = useState('')
  const habit = '3 and 7'

  const write = async (next) => {
    setStatus('Saving…')
    try {
      await saveEntry('hunger', day, { meals: next })
      const on = next.length > 0
      if (on !== !!checks[day + '/' + habit]) await setCheck(day, habit, on)
      setStatus('Saved')
    } catch (err) {
      setStatus('Not saved: ' + (err.message || 'check your connection'))
    }
  }
  const add = async () => {
    await write([...meals, { start, stop, note: note.trim() }])
    setStart(null)
    setStop(null)
    setNote('')
  }
  const recent = [0, 1, 2, 3].map((n) => addDays(t, -n)).filter((d) => d >= PROGRAM.part1)

  return (
    <Shell back="/habits" title="3 AND 7">
      <div>
        <div className="eyebrow">{day === t ? 'Today' : fmtDow(day) + ' ' + fmtShort(day)}</div>
        <h1 style={{ marginTop: 4 }}>3 and 7 meal log</h1>
        <p className="muted" style={{ marginTop: 6 }}>{HABIT_HELP[habit]}</p>
      </div>
      {recent.length > 1 && (
        <div className="chips" aria-label="Choose a day">
          {recent.map((d) => (
            <Link key={d} className="chip" aria-pressed={d === day} to={d === t ? '/habits/hunger' : '/habits/hunger/' + d} style={{ textDecoration: 'none' }}>
              {d === t ? 'Today' : fmtDow(d) + ' ' + fromISO(d).getDate()}
            </Link>
          ))}
        </div>
      )}
      <div className="card">
        <h3>Log a meal</h3>
        <Scale10 label="How hungry were you when you started eating?" value={start} onChange={setStart} words={HUNGER_SCALE} />
        <Scale10 label="How full were you when you stopped?" value={stop} onChange={setStop} words={HUNGER_SCALE} />
        <Field id="hnote" label="Note (optional)" value={note} placeholder="What you ate, or what was going on" onChange={setNote} />
        <div className="savebar" style={{ position: 'static', padding: 0, background: 'none' }}>
          <button className="btn" disabled={!start || !stop} onClick={add}>
            Add this meal
          </button>
          <span className="status" role="status">
            {status}
          </span>
        </div>
      </div>
      <div className="card">
        <h3>{day === t ? 'Today’s meals' : 'Meals that day'}</h3>
        {meals.length === 0 && <p className="muted">No meals logged yet.</p>}
        {meals.map((x, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', borderTop: i ? '1px solid var(--line)' : 0, paddingTop: i ? 10 : 0 }}>
            <span style={{ fontWeight: 700 }}>Meal {i + 1}</span>
            <span>
              Started at {x.start}, stopped at {x.stop}
            </span>
            {isOnTarget(x) && <span className="tag good">On target</span>}
            {x.note && <span className="muted" style={{ flexBasis: '100%' }}>{x.note}</span>}
            <button className="chip" style={{ marginLeft: 'auto' }} onClick={() => write(meals.filter((_, k) => k !== i))} aria-label={`Remove meal ${i + 1}`}>
              Remove
            </button>
          </div>
        ))}
      </div>
    </Shell>
  )
}

export function HabitPlan() {
  const { m } = useParams()
  const month = Number(m)
  const { profile } = useJournal()
  const nav = useNavigate()
  const preset = presetHabits(profile.grp, month)
  const team = isTeam(profile.grp)
  const { data, set, save, status } = useEntryForm('habits', 'm' + month, { h1: '', h2: '' })
  const slots = preset.map((p, i) => ({ key: 'h' + (i + 1), preset: p, n: i + 1 }))
  const open = slots.filter((x) => !x.preset)
  const picks = open.map((x) => data[x.key]).filter(Boolean)
  const togglePick = (opt) => {
    const has = open.find((x) => data[x.key] === opt)
    if (has) return set({ [has.key]: '' })
    const free = open.find((x) => !data[x.key])
    if (free) set({ [free.key]: opt })
  }
  return (
    <Shell back="/habits" title="HABITS">
      <div>
        <div className="eyebrow">Habit worksheet · Month {month}</div>
        <h1 style={{ marginTop: 4 }}>My habit plan</h1>
      </div>
      {slots.some((x) => x.preset) && (
        <div className="card">
          <div className="eyebrow">{team ? 'Your team’s habits' : 'Set by your track'}</div>
          {team && slots.some((x) => isTeamDecision(x.preset)) && (
            <p className="muted">Your team votes on two habits this month. Write down what you decided so you remember it (optional).</p>
          )}
          {slots
            .filter((x) => x.preset)
            .map((x) => (
              <div key={x.key}>
                <h3>{x.preset}</h3>
                {HABIT_HELP[x.preset] && <p className="muted">{HABIT_HELP[x.preset]}</p>}
                {isTeamDecision(x.preset) && (
                  <Field
                    id={'d' + x.n}
                    label="What did your team decide?"
                    placeholder="e.g. No phones at dinner"
                    value={data['d' + x.n]}
                    onChange={(v) => set({ ['d' + x.n]: v })}
                  />
                )}
              </div>
            ))}
        </div>
      )}
      {open.length > 0 && (
        <div className="card">
          {open.length === slots.length && <p className="muted">Write in your own habits for Month {month}. You’ll check them in each day.</p>}
          {month === 4 && <p className="muted">Month 4: review any habits from Months 1–3, or choose new ones.</p>}
          {profile.grp !== 'Indie' && (
            <>
              <div style={{ fontWeight: 600 }}>Need ideas? Tap to choose</div>
              <div className="chips">
                {GRAD_HABIT_OPTIONS.map((o) => (
                  <button key={o} className="chip" aria-pressed={picks.includes(o)} onClick={() => togglePick(o)}>
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}
          {open.map((x) => (
            <Field
              key={x.key}
              id={x.key}
              label={'My habit #' + x.n}
              placeholder={x.n === 1 ? 'e.g. Go to the gym 3 times a week' : 'e.g. In bed by 10pm'}
              value={data[x.key]}
              onChange={(v) => set({ [x.key]: v })}
            />
          ))}
        </div>
      )}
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
