import { useParams, useNavigate } from 'react-router-dom'
import { useJournal, useEntryForm } from '../store.jsx'
import { Shell, RowLink, Field, Rating, SaveBar } from '../ui.jsx'
import { PART1_INTRO, PART2_INTRO, DAY_NOTES, MINDFUL_PROMPTS, BLUEPRINT_QUESTIONS, PROGRAM } from '../content.js'
import { today, part1Date, fmtLong, fmtShort, part1Open, part2Open, blueprintOpen } from '../program.js'

export default function Journal() {
  const { entry } = useJournal()
  const t = today()
  const days = Array.from({ length: 10 }, (_, i) => i + 1)
  return (
    <Shell>
      <h1>Journal</h1>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2>Part 1 Blueprint journal</h2>
        {!part1Open(t) && <p className="muted">Opens {fmtLong(PROGRAM.part1)}.</p>}
        {days
          .filter((n) => part1Date(n) <= t)
          .reverse()
          .map((n) => {
            const e = entry('food', 'day' + n)
            const meals = (e?.meals || []).filter((x) => x?.food).length
            return (
              <RowLink
                key={n}
                to={'/journal/day/' + n}
                title={`Day ${n} · ${fmtShort(part1Date(n))}`}
                sub={meals ? `${meals} meal${meals > 1 ? 's' : ''} logged` : 'Not started'}
                done={e?.done}
              />
            )
          })}
      </section>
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
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2>My Blueprint</h2>
        {blueprintOpen(t) || part2Open(t) ? (
          <RowLink to="/journal/blueprint" title="You have been REFRESHED!" sub="Turn Parts 1 and 2 into your personal Blueprint for Part 3" done={entry('blueprint', 'main')?.done} />
        ) : (
          <p className="muted">Opens during Part 2.</p>
        )}
      </section>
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

export function FoodDay() {
  const n = Number(useParams().n)
  const nav = useNavigate()
  const { data, set, save, status } = useEntryForm('food', 'day' + n, { meals: [{}, {}, {}], ratings: {}, notes: {}, prompts: {} })
  const meals = data.meals || []
  const setMeal = (i, k, v) =>
    set((d) => {
      const ms = [...(d.meals || [])]
      ms[i] = { ...ms[i], [k]: v }
      return { ...d, meals: ms }
    })
  return (
    <Shell back="/journal" title="JOURNAL">
      <div>
        <div className="eyebrow">Part 1 Blueprint journal</div>
        <h1 style={{ marginTop: 4 }}>
          Day {n} of 10 <span style={{ fontSize: 15, fontWeight: 600 }}>· {fmtShort(part1Date(n))}</span>
        </h1>
      </div>
      {n === 1 && <p className="muted">{PART1_INTRO}</p>}
      <div className="card">
        {meals.map((meal, i) => (
          <div className="meal" key={i}>
            <Field id={`m${i}`} label={`Meal ${i + 1}: food and beverages`} multiline rows={2} value={meal?.food} onChange={(v) => setMeal(i, 'food', v)} />
            <Field id={`m${i}a`} label="How do you feel after eating?" value={meal?.after} onChange={(v) => setMeal(i, 'after', v)} />
            <Field id={`m${i}b`} label="2–3 hours later?" value={meal?.later} placeholder="Come back and fill this in later" onChange={(v) => setMeal(i, 'later', v)} />
          </div>
        ))}
        {meals.length < 8 && (
          <button className="btn ghost" onClick={() => set((d) => ({ ...d, meals: [...(d.meals || []), {}] }))}>
            Add meal {meals.length + 1}
          </button>
        )}
      </div>
      <DayNotes data={data} set={set} />
      <Mindful data={data} set={set} />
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
