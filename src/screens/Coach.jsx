import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { db } from '../data.js'
import { Shell } from '../ui.jsx'
import { GROUPS, RENAMED_GROUPS, hasFoodWork, REFLECTIONS, DAY_NOTES, MINDFUL_PROMPTS, BLUEPRINT_QUESTIONS, HABIT_PLAN_FIELDS, BADGES } from '../content.js'
import { today, addDays, diffDays, fmtShort, phaseLabel, toISO } from '../program.js'
import { sectionsFor } from './Reflect.jsx'

function useCoachData() {
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    db.coachData()
      .then((x) => ({ ...x, profiles: x.profiles.map((p) => (RENAMED_GROUPS[p.grp] ? { ...p, grp: RENAMED_GROUPS[p.grp] } : p)) }))
      .then(setD).catch((e) => setErr(e.message || String(e)))
  }, [])
  return { d, err, setD }
}

function lastActive(id, d) {
  let last = ''
  for (const e of d.entries) if (e.user_id === id && e.updated_at > last) last = e.updated_at
  for (const c of d.checks) if (c.user_id === id && (c.created_at || '') > last) last = c.created_at
  return last ? toISO(new Date(last)) : ''
}

export default function Coach() {
  const { d, err, setD } = useCoachData()
  const t = today()
  const [rkey, setRkey] = useState(REFLECTIONS[0].key)
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    if (!d) return []
    const week = addDays(t, -6)
    return d.profiles.filter((p) => p.grp !== 'Coach').map((p) => {
      const last = lastActive(p.id, d)
      const quietDays = last ? diffDays(t, last) : null
      return {
        p,
        last,
        quiet: quietDays === null || quietDays >= 5,
        quietDays,
        checksWeek: d.checks.filter((c) => c.user_id === p.id && c.day >= week && c.day <= t).length,
        p1: d.entries.filter((e) => e.user_id === p.id && e.kind === 'food' && e.data?.done).length,
        refl: d.entries.filter((e) => e.user_id === p.id && e.kind === 'reflection' && e.data?.done).length,
        badges: d.badges.filter((b) => b.user_id === p.id).length,
      }
    })
  }, [d, t])

  if (err) return <Shell wide><div className="error">Could not load the coach view: {err}</div></Shell>
  if (!d) return <Shell wide><p>Loading…</p></Shell>

  const active2 = rows.filter((r) => r.last && diffDays(t, r.last) <= 2).length
  const quiet = rows.filter((r) => r.quiet).length
  const r = REFLECTIONS.find((x) => x.key === rkey)
  const prompts = r.sections.flatMap((s) => s.prompts.map((p) => ({ p, sec: s.title })))
  const prompt = q && prompts.some((x) => x.p === q) ? q : prompts[0]?.p
  const answers = d.entries
    .filter((e) => e.kind === 'reflection' && e.key === rkey && e.data?.answers?.[prompt])
    .map((e) => ({ who: d.profiles.find((p) => p.id === e.user_id), text: e.data.answers[prompt] }))

  const setGroup = async (id, grp) => {
    await db.coachSetGroup(id, grp)
    setD({ ...d, profiles: d.profiles.map((p) => (p.id === id ? { ...p, grp } : p)) })
  }

  return (
    <Shell wide>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">{phaseLabel(t)}</div>
          <h1 style={{ marginTop: 4 }}>Coach view</h1>
        </div>
        <button className="btn ghost" onClick={() => downloadCsv(d)}>
          Download everything (CSV)
        </button>
      </div>
      <div className="stats">
        <div className="card stat"><span className="muted">Members</span><span className="v">{rows.length}</span></div>
        <div className="card stat"><span className="muted">Active in the last 2 days</span><span className="v">{active2}</span></div>
        <div className="card stat"><span className="muted">Quiet 5+ days</span><span className="v" style={{ color: 'var(--warn)' }}>{quiet}</span></div>
      </div>
      <div className="card scroll">
        <table>
          <thead>
            <tr>
              <th>Member</th><th>Group</th><th>Last active</th><th>Habit check-ins (7 days)</th><th>Part 1 days done</th><th>Reflections done</th><th>Badges</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, last, quiet, quietDays, checksWeek, p1, refl, badges }) => (
              <tr key={p.id} className={quiet ? 'quiet' : ''}>
                <td>
                  <Link to={'/coach/' + p.id} style={{ fontWeight: 600 }}>{p.name || p.email}</Link>
                  <div className="muted">{p.email}</div>
                </td>
                <td>
                  <select aria-label={'Group for ' + (p.name || p.email)} value={p.grp} onChange={(e) => setGroup(p.id, e.target.value)} style={{ minWidth: 150, padding: '6px 8px' }}>
                    <option value="">None</option>
                    {GROUPS.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </td>
                <td>{last ? (quietDays === 0 ? 'Today' : quietDays === 1 ? 'Yesterday' : `${quietDays} days ago`) : 'Not yet'}</td>
                <td>{checksWeek}</td>
                <td>{hasFoodWork(p.grp) || p1 ? `${p1} of 10` : '—'}</td>
                <td>{refl}</td>
                <td>{badges}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Feedback d={d} />
      <div className="card">
        <div className="eyebrow">Answers side by side</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select aria-label="Reflection" value={rkey} onChange={(e) => { setRkey(e.target.value); setQ('') }} style={{ flex: '1 1 220px' }}>
            {REFLECTIONS.map((x) => <option key={x.key} value={x.key}>{x.title}</option>)}
          </select>
          <select aria-label="Prompt" value={prompt} onChange={(e) => setQ(e.target.value)} style={{ flex: '3 1 320px' }}>
            {prompts.map((x) => <option key={x.p} value={x.p}>{x.sec}: {x.p}</option>)}
          </select>
        </div>
        <h3>{prompt}</h3>
        {answers.length === 0 && <p className="muted">No answers yet.</p>}
        {answers.map((a, i) => (
          <div key={i} className="answer">
            <strong>{a.who?.name || 'Member'}</strong> <span className="muted">({a.who?.grp})</span>
            <p className="pre" style={{ marginTop: 4 }}>{a.text}</p>
          </div>
        ))}
      </div>
    </Shell>
  )
}

export function CoachMember() {
  const { id } = useParams()
  const { d, err } = useCoachData()
  if (err) return <Shell wide><div className="error">{err}</div></Shell>
  if (!d) return <Shell wide><p>Loading…</p></Shell>
  const p = d.profiles.find((x) => x.id === id)
  if (!p) return <Shell wide><p>Member not found.</p></Shell>
  const mine = d.entries.filter((e) => e.user_id === id)
  const get = (kind, key) => mine.find((e) => e.kind === kind && e.key === key)?.data
  const checks = d.checks.filter((c) => c.user_id === id)
  const badges = d.badges.filter((b) => b.user_id === id).map((b) => BADGES.find((x) => x.id === b.badge)?.name || b.badge)
  return (
    <Shell wide>
      <Link to="/coach">‹ All members</Link>
      <div>
        <div className="eyebrow">{p.grp || 'No group'}</div>
        <h1 style={{ marginTop: 4 }}>{p.name || p.email}</h1>
        <p className="muted">{p.email} · {checks.length} habit check-in{checks.length === 1 ? '' : 's'} · Badges: {badges.join(', ') || 'none yet'}</p>
      </div>

      {mine.some((e) => e.kind === 'habits') && <h2>Habit plans</h2>}
      {[1, 2, 3, 4].map((m) => {
        const h = get('habits', 'm' + m)
        if (!h) return null
        return (
          <div className="card" key={m}>
            <h3>Month {m}: {[h.h1, h.h2].filter(Boolean).join(' and ') || 'No habits named'}</h3>
            {HABIT_PLAN_FIELDS.map(([k, l]) => h[k] && <QA key={k} q={l} a={h[k]} />)}
          </div>
        )
      })}

      {mine.some((e) => e.kind === 'hunger') && (
        <>
          <h2>3 and 7 meal log</h2>
          <div className="card">
            {mine
              .filter((e) => e.kind === 'hunger' && e.data?.meals?.length)
              .sort((a, b) => (a.key < b.key ? -1 : 1))
              .map((e) => (
                <QA
                  key={e.key}
                  q={fmtShort(e.key)}
                  a={e.data.meals.map((x, i) => `Meal ${i + 1}: started at ${x.start}, stopped at ${x.stop}${x.note ? ' (' + x.note + ')' : ''}`).join('\n')}
                />
              ))}
          </div>
        </>
      )}

      {mine.some((e) => e.kind === 'accountability' || e.kind === 'integrity' || e.kind === 'settings') && (
        <>
          <h2>Accountability</h2>
          <div className="card">
            {get('settings', 'food') && <QA q="Food reset" a={['Not doing it', 'Part 1', 'Parts 1 and 2'][get('settings', 'food').parts] || '—'} />}
            {mine
              .filter((e) => (e.kind === 'accountability' && e.data?.posted) || (e.kind === 'integrity' && e.data?.choice))
              .sort((a, b) => (a.key < b.key ? -1 : 1))
              .map((e) => (
                <QA key={e.kind + e.key} q={fmtShort(e.key) + (e.kind === 'accountability' ? ': Accountability Monday' : ': Integrity Tuesday')} a={e.kind === 'accountability' ? 'Posted' : e.data.choice} />
              ))}
          </div>
        </>
      )}

      {mine.some((e) => e.kind === 'reflection') && <h2>Reflections</h2>}
      {REFLECTIONS.map((r) => {
        const e = get('reflection', r.key)
        if (!e) return null
        return (
          <div className="card" key={r.key}>
            <h3>{r.title}{e.done ? '' : ' (in progress)'}</h3>
            {sectionsFor(r, p.grp).flatMap((s) => s.prompts).map((q) => e.answers?.[q] && <QA key={q} q={q} a={e.answers[q]} />)}
          </div>
        )
      })}

      {mine.some((e) => e.kind === 'food') && <h2>Part 1 food journal</h2>}
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const e = get('food', 'day' + n)
        return e ? <FoodCard key={n} title={`Day ${n}`} e={e} /> : null
      })}

      {mine.some((e) => e.kind === 'part2') && <h2>Part 2 foods</h2>}
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const e = get('part2', 'food' + n)
        return e ? <FoodCard key={n} title={`Food ${n}: ${e.food || ''}`} e={e} /> : null
      })}

      {get('blueprint', 'main') && (
        <>
          <h2>Blueprint</h2>
          <div className="card">
            {BLUEPRINT_QUESTIONS.map((q, i) => get('blueprint', 'main').answers?.[i] && <QA key={i} q={q} a={get('blueprint', 'main').answers[i]} />)}
            {['always', 'sometimes', 'rarely'].map((k) => get('blueprint', 'main')[k] && <QA key={k} q={k[0].toUpperCase() + k.slice(1)} a={get('blueprint', 'main')[k]} />)}
          </div>
        </>
      )}
    </Shell>
  )
}

function QA({ q, a }) {
  return (
    <div className="answer">
      <div style={{ fontWeight: 600, fontSize: 14 }}>{q}</div>
      <p className="pre" style={{ marginTop: 4 }}>{a}</p>
    </div>
  )
}

function FoodCard({ title, e }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {e.ate && <QA q="What I ate" a={e.ate} />}
      {(e.noticed?.length > 0 || e.noticeNote) && <QA q="What I noticed" a={[(e.noticed || []).join(', '), e.noticeNote].filter(Boolean).join('\n')} />}
      {e.learning && <QA q="Today’s learning" a={e.learning} />}
      {e.stars?.length > 0 && <QA q="Starred learnings for the Blueprint" a={'Days ' + [...e.stars].sort((a, b) => a - b).join(', ')} />}
      {(e.meals || []).filter((m) => m?.food).map((m, i) => (
        <QA key={i} q={`Meal ${i + 1}: ${m.food}`} a={[m.after && `After: ${m.after}`, m.later && `2–3 hours later: ${m.later}`].filter(Boolean).join('\n') || '—'} />
      ))}
      {e.after && <QA q="After" a={e.after} />}
      {e.later && <QA q="2–3 hours later" a={e.later} />}
      <p className="muted">
        {DAY_NOTES.map((l) => (e.ratings?.[l] || e.notes?.[l] ? `${l}: ${e.ratings?.[l] ?? '–'}/5${e.notes?.[l] ? ' (' + e.notes[l] + ')' : ''}` : null)).filter(Boolean).join(' · ')}
      </p>
      {MINDFUL_PROMPTS.map((q, i) => e.prompts?.[i] && <QA key={i} q={q} a={e.prompts[i]} />)}
    </div>
  )
}

// Beta testers' "Send app feedback" notes, newest first.
function Feedback({ d }) {
  const notes = d.entries.filter((e) => e.kind === 'feedback' && e.data?.text).sort((a, b) => (a.key < b.key ? 1 : -1))
  if (!notes.length) return null
  const who = (id) => d.profiles.find((p) => p.id === id)
  const download = () => {
    const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
    const lines = [['sent', 'tester', 'email', 'viewing as', 'app date', 'screen', 'note'].map(esc).join(',')]
    for (const e of notes) {
      const p = who(e.user_id)
      lines.push([e.key, p?.name, p?.email, e.data.grp, e.data.asOf, e.data.page, e.data.text].map(esc).join(','))
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    a.download = 'refresh-app-feedback.csv'
    a.click()
  }
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div className="eyebrow">App feedback from testers ({notes.length})</div>
        <button className="btn ghost" onClick={download}>
          Download feedback (CSV)
        </button>
      </div>
      {notes.map((e) => (
        <div key={e.user_id + e.key} className="answer">
          <strong>{who(e.user_id)?.name || 'Tester'}</strong>{' '}
          <span className="muted">
            · {new Date(e.key).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · as {e.data.grp} on {fmtShort(e.data.asOf)} · {e.data.page}
          </span>
          <p className="pre" style={{ marginTop: 4 }}>{e.data.text}</p>
        </div>
      ))}
    </div>
  )
}

function downloadCsv(d) {
  const name = (id) => d.profiles.find((p) => p.id === id)?.name || ''
  const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
  const lines = [['member', 'group', 'type', 'page', 'updated', 'content'].map(esc).join(',')]
  for (const e of d.entries) {
    const grp = d.profiles.find((p) => p.id === e.user_id)?.grp
    lines.push([name(e.user_id), grp, e.kind, e.key, e.updated_at, JSON.stringify(e.data)].map(esc).join(','))
  }
  for (const c of d.checks) lines.push([name(c.user_id), '', 'habit check-in', c.habit, c.day, ''].map(esc).join(','))
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `refresh-journal-${fmtShort(today()).replace(' ', '-')}.csv`
  a.click()
}
