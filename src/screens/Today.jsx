import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useJournal } from '../store.jsx'
import { Shell, RowLink, habitsFor } from '../ui.jsx'
import { PROGRAM, STOPS, stopFor, habitKind, INTEGRITY_OPTIONS, INTEGRITY_WHERE } from '../content.js'
import { FoodChoice } from './Journal.jsx'
import {
  today, fmtLong, fmtShort, phaseLabel, programDay, currentMonth, part1Day, part2Open, blueprintOpen,
  openReflections, currentStop, diffDays, fromISO, addDays,
} from '../program.js'

const SEEN = 'refresh-seen-stop'

export default function Today() {
  const j = useJournal()
  const { profile, entry, checks, foodParts } = j
  const food = foodParts === 3
  const t = today()
  const m = currentMonth(t)
  const stopIdx = currentStop(t)
  const [seen, setSeen] = useState(() => Number(localStorage.getItem(SEEN + profile.id) ?? -1))
  const showTakeover = t >= PROGRAM.welcomeWeek && stopIdx > seen
  const closeTakeover = () => {
    localStorage.setItem(SEEN + profile.id, String(stopIdx))
    setSeen(stopIdx)
  }

  // Progress strip: where they are and what's next.
  const total = diffDays(PROGRAM.end, PROGRAM.welcomeWeek)
  const pct = Math.max(0, Math.min(100, Math.round((diffDays(t, PROGRAM.welcomeWeek) / total) * 100)))
  const next = STOPS[stopIdx + 1] && stopFor(STOPS[stopIdx + 1], profile.grp)
  const day = programDay(t)

  const all = habitsFor(profile, entry, m)
  const habits = all.filter((h) => habitKind(h) === 'daily')
  const hunger = all.find((h) => habitKind(h) === 'hunger')
  const hungerMeals = hunger ? entry('hunger', t)?.meals?.length || 0 : 0
  const doneToday = habits.filter((h) => checks[t + '/' + h]).length
  const p1 = foodParts >= 1 ? part1Day(t) : null
  const p1Entry = p1 ? entry('food', 'day' + p1) : null
  const plan = m ? entry('habits', 'm' + m) : null
  const reflections = openReflections(t).filter((r) => !entry('reflection', r.key)?.done)
  const part2Count = Array.from({ length: 10 }, (_, i) => entry('part2', 'food' + (i + 1))).filter((x) => x?.food).length
  const inPart2 = foodParts >= 2 && part2Open(t) && t < PROGRAM.month2

  return (
    <Shell>
      {showTakeover && <Takeover stop={stopFor(STOPS[stopIdx], profile.grp)} first={seen < 0} onClose={closeTakeover} name={profile.name} />}
      <div>
        <div className="muted" style={{ fontWeight: 600 }}>
          {fmtLong(t)}
        </div>
        <h1 style={{ marginTop: 4 }}>Hi, {profile.name}</h1>
      </div>

      <Link to="/map" className="strip" aria-label="Open the road map">
        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, fontWeight: 600 }}>
          <span>{day >= 1 && t < PROGRAM.end ? `Week ${Math.floor((day - 1) / 7) + 1} · ${phaseLabel(t, food)}` : phaseLabel(t, food)}</span>
          <span style={{ color: 'var(--teal)' }}>Road map ›</span>
        </span>
        <span className="bar" aria-hidden="true">
          <span style={{ width: pct + '%' }} />
        </span>
        {next && (
          <span className="muted">
            Next stop: {next.title} on {fmtShort(next.date)}
          </span>
        )}
      </Link>

      {t < PROGRAM.part1 && (
        <div className="card">
          <div className="eyebrow">Getting started</div>
          <p>
            {food
              ? `Your journal opens fully on ${fmtLong(PROGRAM.part1)}, when Part 1 and your Month 1 habits begin.`
              : `Your Month 1 habits begin on ${fmtLong(PROGRAM.part1)}.`}{' '}
            For now, explore the road map and meet your team.
          </p>
        </div>
      )}

      {!food && !entry('settings', 'food') && t < PROGRAM.part1 && <FoodChoice />}
      <Accountability t={t} />
      {p1 && (
        <RowLink
          to={'/journal/day/' + p1}
          title={`Part 1 food journal: Day ${p1} of 10`}
          sub={p1Entry?.learning ? 'Today’s learning saved' : 'Two minutes: what you ate, what you noticed, one learning'}
          done={p1Entry?.done}
        />
      )}
      {inPart2 && (
        <RowLink to="/journal" title="Part 2: adding foods back" sub={`${part2Count} of 10 foods journaled`} />
      )}
      {food && blueprintOpen(t) && t < PROGRAM.month3 && (
        <RowLink to="/journal/blueprint" title="My Blueprint" sub="Sort what worked into Always, Sometimes and Rarely" done={entry('blueprint', 'main')?.done} />
      )}
      {m > 0 && !plan?.saved && (
        <RowLink
          to={'/habits/plan/' + m}
          title={`Plan your Month ${m} habits`}
          sub="Your habits, your plan, and your backup plan"
          dark
        />
      )}
      {hunger && (
        <RowLink
          to="/habits/hunger"
          title="3 and 7: log a meal"
          sub={hungerMeals ? `${hungerMeals} meal${hungerMeals > 1 ? 's' : ''} logged today` : 'Rate your hunger before and after each meal'}
          done={hungerMeals > 0}
        />
      )}
      {m > 0 && habits.length > 0 && (
        <RowLink to="/habits" title="Check in your habits" sub={`${doneToday} of ${habits.length} done today`} done={doneToday === habits.length} />
      )}
      {reflections.map((r) => (
        <RowLink key={r.key} to={'/reflect/' + r.key} title={'New: ' + r.title} sub="A few prompts from Deb" dark />
      ))}
      {m > 0 && <RowLink to="/badges" title="Badges and certificate" sub={`${Object.keys(j.badges).length} earned`} />}
      <p className="muted">Your entries are private to you and Deb.</p>
    </Shell>
  )
}

// Accountability Monday, and Integrity Tuesday for anyone who missed it.
function Accountability({ t }) {
  const { entry, saveEntry } = useJournal()
  if (t < PROGRAM.part2 || t > PROGRAM.end) return null
  const dow = fromISO(t).getDay()
  if (dow === 1) {
    const posted = entry('accountability', t)?.posted
    return (
      <div className="card">
        <div className="eyebrow">Today</div>
        <h3>Accountability Monday</h3>
        <p className="muted">Post your check-in with your team today.</p>
        <button className={'habit' + (posted ? ' on' : '')} aria-pressed={!!posted} onClick={() => saveEntry('accountability', t, { posted: !posted })}>
          <span className="check" aria-hidden="true">
            {posted ? '✓' : ''}
          </span>
          <span style={{ fontWeight: 600, fontSize: 15 }}>I posted my check-in</span>
        </button>
      </div>
    )
  }
  if (dow !== 2) return null
  const monday = addDays(t, -1)
  if (monday < PROGRAM.part2 || entry('accountability', monday)?.posted) return null
  const done = entry('integrity', t)?.choice
  return (
    <div className="card" style={{ borderLeft: '4px solid var(--clay)' }}>
      <div className="eyebrow">Today</div>
      <h3>Integrity Tuesday</h3>
      <p className="muted">Missed yesterday’s Accountability Monday post? Do one of these today. {INTEGRITY_WHERE}</p>
      {INTEGRITY_OPTIONS.map((o) => (
        <button key={o} className={'habit' + (done === o ? ' on' : '')} aria-pressed={done === o} onClick={() => saveEntry('integrity', t, { choice: done === o ? '' : o })}>
          <span className="check" aria-hidden="true">
            {done === o ? '✓' : ''}
          </span>
          <span style={{ fontWeight: 600, fontSize: 15, textAlign: 'left' }}>{o}</span>
        </button>
      ))}
      <button className="btn ghost" onClick={() => saveEntry('accountability', monday, { posted: true })}>
        I did post yesterday
      </button>
    </div>
  )
}

function Takeover({ stop, first, onClose, name }) {
  return (
    <div className="takeover" role="dialog" aria-modal="true" aria-labelledby="tk-title">
      <div className="inner">
        <div className="eyebrow">{first ? `Welcome to REFRESH, ${name}` : 'You’ve reached a new stop'}</div>
        <h1 id="tk-title" style={{ fontSize: 30 }}>
          {stop.title}
        </h1>
        <p className="pre">{stop.detail}</p>
        {first && <p>Your road map shows the whole 15-week journey. Each day, this app shows you just what’s due today.</p>}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn" onClick={onClose} autoFocus>
            Let’s go
          </button>
          <Link className="btn" to="/map" onClick={onClose} style={{ background: 'transparent', color: '#fff', border: '1px solid #fff' }}>
            See the road map
          </Link>
        </div>
      </div>
    </div>
  )
}
