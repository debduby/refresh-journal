import { useParams, useNavigate } from 'react-router-dom'
import { useJournal, useEntryForm } from '../store.jsx'
import { Shell, RowLink, Field, Rating, SaveBar } from '../ui.jsx'
import { PART1_INTRO, PART1_PROMPTS, NOTICE_CHIPS, PART2_INTRO, DAY_NOTES, MINDFUL_PROMPTS, BLUEPRINT_QUESTIONS, PROGRAM, FOOD_CHOICES } from '../content.js'
import { today, part1Date, fmtLong, fmtShort, part1Open, part2Open, blueprintOpen, addDays } from '../program.js'

// Foundations 2, Grad Team and Indie members can opt in to Part 1, or
// Parts 1 and 2. Foundations 1 always does all of it.
export function FoodChoice() {
  const { entry, saveEntry, profile } = useJournal()
  const chosen = entry('settings', 'food')
  const parts = Number(chosen?.parts) || 0
  // Members commit to a path: the choice locks when Part 1 starts.
  const locked = today() >= PROGRAM.part1
  if (locked) {
    const label = FOOD_CHOICES.find(([n]) => n === parts)?.[1]
    return (
      <div className="card">
        <div className="eyebrow">Your path</div>
        <h3>{parts ? label : 'Habits only'}</h3>
        <p className="muted">Paths were chosen by {fmtLong(addDays(PROGRAM.part1, -1))}. Talk to Deb if you need to change yours.</p>
      </div>
    )
  }
  return (
    <div className="card">
      <div className="eyebrow">Optional for {profile.grp}</div>
      <h3>Choose your own path</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {FOOD_CHOICES.map(([n, label, sub]) => (
          <button
            key={n}
            className={'habit' + (chosen && parts === n ? ' on' : '')}
            aria-pressed={!!chosen && parts === n}
            onClick={() => saveEntry('settings', 'food', { parts: n })}
          >
            <span className="check" aria-hidden="true">
              {chosen && parts === n ? '✓' : ''}
            </span>
            <span style={{ flex: 1, textAlign: 'left' }}>
              <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{label}</span>
              {sub && <span style={{ fontSize: 13 }}>{sub}</span>}
            </span>
          </button>
        ))}
      </div>
      <p className="muted">Choose by {fmtLong(addDays(PROGRAM.part1, -1))}. Your path is set once Part 1 begins.</p>
    </div>
  )
}

export default function Journal() {
  const { entry, foodParts } = useJournal()
  const t = today()
  const days = Array.from({ length: 10 }, (_, i) => i + 1)
  return (
    <Shell>
      <h1>Journal</h1>
      {foodParts < 3 && <FoodChoice />}
      {foodParts === 0 && <p className="muted">On your track, your work lives in Habits and Reflect.</p>}
      {foodParts >= 1 && (
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2>{foodParts === 3 ? 'Part 1 Blueprint journal' : 'Part 1 journal'}</h2>
        {!part1Open(t) && <p className="muted">Opens {fmtLong(PROGRAM.part1)}.</p>}
        {days
          .filter((n) => part1Date(n) <= t)
          .map((n) => {
            const e = entry('food', 'day' + n)
            const learning = (e?.learning || '').trim()
            return (
              <RowLink
                key={n}
                to={'/journal/day/' + n}
                title={`Day ${n} · ${fmtShort(part1Date(n))}`}
                sub={learning ? '“' + (learning.length > 70 ? learning.slice(0, 70) + '…' : learning) + '”' : e?.ate ? 'In progress' : 'Not started'}
                done={e?.done}
              />
            )
          })}
      </section>
      )}
      {foodParts >= 2 && (
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2>Part 2: adding foods back</h2>
        {!part2Open(t) ? (
          <p className="muted">Opens {fmtLong(PROGRAM.part2)}.</p>
        ) : (
          days.map((n) => {
            const e = entry('part2', 'food' + n)
            return (
              <RowLink key={n} to={'/journal/food/' + n} title={e?.food ? `Food ${n}: ${e.food}` : `Food ${n}`} sub={e?.food ? 'Tap to review or add notes' : 'Not started'} done={e?.done} />
            )
          })
        )}
      </section>
      )}
      {foodParts === 3 && (
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2>My Blueprint</h2>
        {blueprintOpen(t) || part2Open(t) ? (
          <RowLink to="/journal/blueprint" title="You have been REFRESHED!" sub="Turn Parts 1 and 2 into your personal Blueprint for Part 3" done={entry('blueprint', 'main')?.done} />
        ) : (
          <p className="muted">Opens during Part 2.</p>
        )}
      </section>
      )}
    </Shell>
  )
}

function DayNotes({ data, set }) {
  return (
    <div className="card">
      <h3>Notes from the day</h3>
      <p className="muted">Rate each from 1 (rough) to 5 (great), and add a note if you like.</p>
      {DAY_NOTES.map((label) => (
        <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Rating label={label} value={data.ratings?.[label]} onChange={(v) => set((d) => ({ ...d, ratings: { ...d.ratings, [label]: v } }))} />
          <input
            aria-label={label + ' note'}
            placeholder="Note (optional)"
            value={data.notes?.[label] || ''}
            onChange={(e) => {
              const v = e.target.value
              set((d) => ({ ...d, notes: { ...d.notes, [label]: v } }))
            }}
          />
        </div>
      ))}
    </div>
  )
}

function Mindful({ data, set }) {
  return (
    <div className="card">
      <h3>Mindful prompts</h3>
      {MINDFUL_PROMPTS.map((q, i) => (
        <Field
          key={i}
          id={'mp' + i}
          label={q}
          multiline
          rows={2}
          value={data.prompts?.[i]}
          onChange={(v) => set((d) => ({ ...d, prompts: { ...d.prompts, [i]: v } }))}
        />
      ))}
    </div>
  )
}

// Part 1: a two-minute day. What I ate, what I noticed, and one learning.
// Each day opens with yesterday's learning; Day 10 stars the best ones.
export function FoodDay() {
  const n = Number(useParams().n)
  const nav = useNavigate()
  const { entry, foodParts } = useJournal()
  const old = entry('food', 'day' + n)
  // Entries saved before the redesign had meal slots; carry their food over.
  const oldAte = (old?.meals || []).map((x) => x?.food).filter(Boolean).join('\n')
  const { data, set, save, status } = useEntryForm('food', 'day' + n, { ate: oldAte, noticed: [], noticeNote: '', learning: '', stars: [] })
  const prev = n > 1 ? (entry('food', 'day' + (n - 1))?.learning || '').trim() : ''
  const noticed = data.noticed || []
  const toggle = (c) => set((d) => ({ ...d, noticed: (d.noticed || []).includes(c) ? d.noticed.filter((x) => x !== c) : [...(d.noticed || []), c] }))
  const learnings = Array.from({ length: 10 }, (_, i) => i + 1)
    .map((k) => ({ k, text: ((k === n ? data : entry('food', 'day' + k))?.learning || '').trim() }))
    .filter((x) => x.text)
  const stars = data.stars || []
  const toggleStar = (k) => set((d) => ({ ...d, stars: (d.stars || []).includes(k) ? d.stars.filter((x) => x !== k) : [...(d.stars || []), k] }))
  return (
    <Shell back="/journal" title="JOURNAL">
      <div>
        <div className="eyebrow">Part 1 Blueprint journal</div>
        <h1 style={{ marginTop: 4 }}>
          Day {n} of 10 <span style={{ fontSize: 15, fontWeight: 600 }}>· {fmtShort(part1Date(n))}</span>
        </h1>
      </div>
      {n === 1 && <p className="muted">{PART1_INTRO}</p>}
      {prev && (
        <div className="card recall">
          <div className="eyebrow">Yesterday you learned</div>
          <p className="pre">“{prev}”</p>
          <p className="muted">Did it show up again today?</p>
        </div>
      )}
      <div className="card">
        <Field id="ate" label="What I ate today" multiline rows={4} placeholder="A list or a sentence is fine. No amounts needed." value={data.ate} onChange={(v) => set({ ate: v })} />
      </div>
      <div className="card">
        <div style={{ fontWeight: 600 }}>What I noticed</div>
        <div className="chips">
          {NOTICE_CHIPS.map((c) => (
            <button key={c} className="chip" aria-pressed={noticed.includes(c)} onClick={() => toggle(c)}>
              {c}
            </button>
          ))}
        </div>
        <Field id="nn" label="Anything to add? (optional)" multiline rows={2} value={data.noticeNote} onChange={(v) => set({ noticeNote: v })} />
      </div>
      <div className="card">
        <div className="eyebrow">Today’s learning</div>
        <Field id="learning" label={PART1_PROMPTS[n - 1]} multiline rows={3} placeholder="One or two sentences" value={data.learning} onChange={(v) => set({ learning: v })} />
      </div>
      {n === 10 && learnings.length > 0 && (
        <div className="card">
          <h3>Your 10 days of learnings</h3>
          <p className="muted">
            Star the ones that matter most. {foodParts === 3 ? 'They go into your Blueprint.' : 'They’ll be on your Key Insights page at graduation.'}
          </p>
          {learnings.map(({ k, text }) => (
            <button
              key={k}
              className={'habit' + (stars.includes(k) ? ' on' : '')}
              aria-pressed={stars.includes(k)}
              onClick={() => toggleStar(k)}
            >
              <span className="check" aria-hidden="true">
                {stars.includes(k) ? '★' : '☆'}
              </span>
              <span style={{ flex: 1, textAlign: 'left' }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 13 }}>Day {k}</span>
                <span style={{ fontSize: 14 }}>{text}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      <SaveBar
        label={data.done ? 'Saved as complete' : `Finish Day ${n}`}
        status={status}
        save={async () => {
          await save({ ...data, done: true })
          nav('/')
        }}
      />
    </Shell>
  )
}

export function Part2Food() {
  const n = Number(useParams().n)
  const nav = useNavigate()
  const { data, set, save, status } = useEntryForm('part2', 'food' + n, { ratings: {}, notes: {}, prompts: {} })
  return (
    <Shell back="/journal" title="JOURNAL">
      <div>
        <div className="eyebrow">Part 2 Blueprint journal</div>
        <h1 style={{ marginTop: 4 }}>Food or beverage {n}</h1>
      </div>
      {n === 1 && <p className="muted">{PART2_INTRO}</p>}
      <div className="card">
        <Field id="food" label="What did you add back?" value={data.food} onChange={(v) => set({ food: v })} />
        <Field id="date" label="When" value={data.when} placeholder="e.g. Tuesday lunch" onChange={(v) => set({ when: v })} />
        <Field id="after" label="How do I feel after eating or drinking it?" multiline rows={2} value={data.after} onChange={(v) => set({ after: v })} />
        <Field id="later" label="How do I feel 2–3 hours later?" multiline rows={2} value={data.later} onChange={(v) => set({ later: v })} />
      </div>
      <DayNotes data={data} set={set} />
      <Mindful data={data} set={set} />
      <SaveBar
        label="Done with this food"
        status={status}
        save={async () => {
          await save({ ...data, done: true })
          nav('/journal')
        }}
      />
    </Shell>
  )
}

const COLS = [
  ['always', 'Always'],
  ['sometimes', 'Sometimes'],
  ['rarely', 'Rarely / never'],
]

export function Blueprint() {
  const { entry } = useJournal()
  const nav = useNavigate()
  const { data, set, save, status } = useEntryForm('blueprint', 'main', { answers: {}, always: '', sometimes: '', rarely: '' })
  const part2Foods = Array.from({ length: 10 }, (_, i) => entry('part2', 'food' + (i + 1))?.food).filter(Boolean)
  const addTo = (col, food) =>
    set((d) => ({ ...d, [col]: d[col] ? d[col].replace(/\s*$/, '') + '\n' + food : food }))
  return (
    <Shell back="/journal" title="JOURNAL">
      <div>
        <div className="eyebrow">REFRESH Blueprint</div>
        <h1 style={{ marginTop: 4 }}>You have been REFRESHED!</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          Consolidate your experiences in Parts 1 and 2. This becomes your personal Blueprint for Part 3.
        </p>
      </div>
      <div className="card">
        {BLUEPRINT_QUESTIONS.map((q, i) => (
          <Field key={i} id={'bq' + i} label={q} multiline value={data.answers?.[i]} onChange={(v) => set((d) => ({ ...d, answers: { ...d.answers, [i]: v } }))} />
        ))}
      </div>
      {part2Foods.length > 0 && (
        <div className="card">
          <h3>Your Part 2 foods</h3>
          <p className="muted">Tap a column to add a food to it.</p>
          {part2Foods.map((f) => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ flex: '1 1 120px', fontWeight: 600, fontSize: 14 }}>{f}</span>
              {COLS.map(([k, l]) => (
                <button key={k} className="chip" onClick={() => addTo(k, f)}>
                  + {l}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="card">
        {COLS.map(([k, l]) => (
          <Field key={k} id={k} label={l} multiline rows={4} placeholder="One food per line" value={data[k]} onChange={(v) => set({ [k]: v })} />
        ))}
      </div>
      <SaveBar
        label="Save my Blueprint"
        status={status}
        save={async () => {
          await save({ ...data, done: true })
          nav('/journal')
        }}
      />
    </Shell>
  )
}
