import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { db, MISCONFIGURED } from './data.js'
import { RENAMED_GROUPS } from './content.js'
import { JournalProvider, useJournal } from './store.jsx'
import { SignIn, Onboard } from './screens/Auth.jsx'
import Today from './screens/Today.jsx'
import Habits, { HabitPlan, HungerLog } from './screens/Habits.jsx'
import Journal, { FoodDay, Part2Food, Blueprint } from './screens/Journal.jsx'
import Reflect, { Reflection, RoadMap, Badges } from './screens/Reflect.jsx'
import Coach, { CoachMember } from './screens/Coach.jsx'

export default function App() {
  const [state, setState] = useState({ loading: true })

  const refresh = useCallback(async () => {
    try {
      const session = await db.session()
      if (!session) return setState({ signedIn: false })
      const [profile, isCoach] = await Promise.all([db.getProfile(), db.isCoach().catch(() => false)])
      if (profile && RENAMED_GROUPS[profile.grp]) {
        profile.grp = RENAMED_GROUPS[profile.grp]
        await db.saveProfile({ grp: profile.grp })
      }
      setState({ signedIn: true, profile, isCoach })
    } catch (e) {
      setState({ error: e.message || String(e) })
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (MISCONFIGURED)
    return (
      <p className="error" style={{ margin: 24 }}>
        The journal isn’t connected to its database. In Netlify, add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY under
        Environment variables, then redeploy.
      </p>
    )
  if (state.loading) return <p style={{ padding: 24 }}>Loading…</p>
  if (state.error) return <p className="error" style={{ margin: 24 }}>Something went wrong: {state.error}</p>
  if (!state.signedIn) return <SignIn onDone={refresh} />
  if (!state.profile?.name || !state.profile?.grp) return <Onboard profile={state.profile} isCoach={state.isCoach} onDone={refresh} />

  return (
    <JournalProvider profile={state.profile} isCoach={state.isCoach}>
      <BrowserRouter>
        <Ready>
          <Routes>
            <Route path="/" element={<Today />} />
            <Route path="/habits" element={<Habits />} />
            <Route path="/habits/plan/:m" element={<HabitPlan />} />
            <Route path="/habits/hunger" element={<HungerLog />} />
            <Route path="/habits/hunger/:day" element={<HungerLog />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/journal/day/:n" element={<FoodDay />} />
            <Route path="/journal/food/:n" element={<Part2Food />} />
            <Route path="/journal/blueprint" element={<Blueprint />} />
            <Route path="/reflect" element={<Reflect />} />
            <Route path="/reflect/:key" element={<Reflection />} />
            <Route path="/map" element={<RoadMap />} />
            <Route path="/badges" element={<Badges />} />
            {state.isCoach && <Route path="/coach" element={<Coach />} />}
            {state.isCoach && <Route path="/coach/:id" element={<CoachMember />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Ready>
      </BrowserRouter>
    </JournalProvider>
  )
}

// Waits for the member's journal to load before showing any screen.
function Ready({ children }) {
  const { ready, error, setError } = useJournal()
  return (
    <>
      {error && (
        <div className="error" role="alert" style={{ margin: 12 }}>
          {error} <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}
      {ready ? children : !error && <p style={{ padding: 24 }}>Loading your journal…</p>}
    </>
  )
}
