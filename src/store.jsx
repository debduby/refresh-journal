import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { db } from './data.js'
import { foodPartsFor } from './content.js'

// Holds the signed-in member's whole journal in memory. 4 months of one
// person's entries is small, and it keeps every screen instant.
const Ctx = createContext(null)
export const useJournal = () => useContext(Ctx)

export function JournalProvider({ profile, isCoach, children }) {
  const [entries, setEntries] = useState({})
  const [checks, setChecks] = useState({})
  const [badges, setBadges] = useState({})
  const [prof, setProf] = useState(profile)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    Promise.all([db.getEntries(), db.getChecks(), db.getBadges()])
      .then(([e, c, b]) => {
        if (!live) return
        setEntries(Object.fromEntries(e.map((x) => [x.kind + '/' + x.key, x])))
        setChecks(Object.fromEntries(c.map((x) => [x.day + '/' + x.habit, true])))
        setBadges(Object.fromEntries(b.map((x) => [x.badge, x])))
        setReady(true)
      })
      .catch((err) => setError(err.message || String(err)))
    return () => {
      live = false
    }
  }, [])

  const entry = useCallback((kind, key) => entries[kind + '/' + key]?.data, [entries])

  const saveEntry = useCallback(async (kind, key, data) => {
    setEntries((s) => ({ ...s, [kind + '/' + key]: { kind, key, data, updated_at: new Date().toISOString() } }))
    await db.saveEntry(kind, key, data)
  }, [])

  const setCheck = useCallback(async (day, habit, on) => {
    const k = day + '/' + habit
    setChecks((s) => {
      const n = { ...s }
      if (on) n[k] = true
      else delete n[k]
      return n
    })
    try {
      await db.setCheck(day, habit, on)
    } catch (err) {
      setError('Could not save that check-in. ' + (err.message || ''))
    }
  }, [])
  const toggleCheck = useCallback((day, habit) => setCheck(day, habit, !checks[day + '/' + habit]), [checks, setCheck])

  const toggleBadge = useCallback(
    async (badge, month) => {
      const on = !badges[badge]
      setBadges((s) => {
        const n = { ...s }
        if (on) n[badge] = { badge, month }
        else delete n[badge]
        return n
      })
      await db.setBadge(badge, on, month)
    },
    [badges],
  )

  const saveProfile = useCallback(async (p) => {
    setProf((s) => ({ ...s, ...p }))
    await db.saveProfile(p)
  }, [])

  const value = {
    foodParts: foodPartsFor(prof.grp, entries['settings/food']?.data?.parts),
    profile: prof,
    isCoach,
    entries,
    checks,
    badges,
    entry,
    saveEntry,
    toggleCheck,
    setCheck,
    toggleBadge,
    saveProfile,
    ready,
    error,
    setError,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Form state for one journal page, autosaved a moment after typing stops.
export function useEntryForm(kind, key, initial) {
  const { entry, saveEntry } = useJournal()
  const [data, setData] = useState(() => ({ ...initial, ...(entry(kind, key) || {}) }))
  const [status, setStatus] = useState('')
  const timer = useRef(null)
  const pending = useRef(false)
  const latest = useRef(data)

  const save = useCallback(
    async (d = latest.current) => {
      clearTimeout(timer.current)
      pending.current = false
      setStatus('Saving…')
      try {
        await saveEntry(kind, key, d)
        setStatus('Saved')
      } catch (err) {
        setStatus('Not saved: ' + (err.message || 'check your connection'))
      }
    },
    [kind, key, saveEntry],
  )

  const set = useCallback(
    (patch) => {
      setData((d) => {
        const n = typeof patch === 'function' ? patch(d) : { ...d, ...patch }
        latest.current = n
        return n
      })
      setStatus('')
      pending.current = true
      clearTimeout(timer.current)
      timer.current = setTimeout(() => save(), 1200)
    },
    [save],
  )

  // Leaving the page with unsaved typing saves it right away.
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      if (pending.current) saveEntry(kind, key, latest.current).catch(() => {})
    },
    [kind, key, saveEntry],
  )
  return { data, set, save, status }
}
