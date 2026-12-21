import { createClient } from '@supabase/supabase-js'

// With Supabase settings the app uses the real database. Without them it runs
// in demo mode, saving to this browser only, so it can be tried before setup.
// Trim stray spaces, and treat a value with non-ASCII characters (like a pasted
// placeholder "…") as missing so the setup error shows instead of a cryptic one.
const clean = (v) => {
  const x = (v || '').trim()
  return /^[\x21-\x7e]+$/.test(x) ? x : ''
}
const URL = clean(import.meta.env.VITE_SUPABASE_URL)
const KEY = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)
const LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname)
// The live site must never fall back to demo mode silently: show an error instead.
export const MISCONFIGURED = (!URL || !KEY) && !LOCAL
export const DEMO = (!URL || !KEY) && LOCAL
export const supabase = URL && KEY ? createClient(URL, KEY) : null

// ---------------------------------------------------------------------------
// Demo backend: localStorage
const LS = 'refresh-journal-demo'
const load = () => JSON.parse(localStorage.getItem(LS) || '{"profile":null,"entries":{},"checks":{},"badges":{}}')
const store = (s) => localStorage.setItem(LS, JSON.stringify(s))
const DEMO_ID = 'demo-member'

const demo = {
  async session() {
    return load().profile ? { user: { id: DEMO_ID, email: load().profile.email } } : null
  },
  async sendCode(email) {
    sessionStorage.setItem('refresh-demo-email', email)
  },
  async verifyCode() {
    const s = load()
    s.profile = s.profile || { id: DEMO_ID, email: sessionStorage.getItem('refresh-demo-email'), name: '', grp: '' }
    store(s)
  },
  async signOut() {
    localStorage.removeItem(LS)
  },
  async isCoach() {
    return true
  },
  async getProfile() {
    return load().profile
  },
  async saveProfile(p) {
    const s = load()
    s.profile = { ...s.profile, ...p }
    store(s)
  },
  async getEntries(kind) {
    return Object.values(load().entries).filter((e) => !kind || e.kind === kind)
  },
  async saveEntry(kind, key, data) {
    const s = load()
    s.entries[kind + '/' + key] = { user_id: DEMO_ID, kind, key, data, updated_at: new Date().toISOString() }
    store(s)
  },
  async getChecks() {
    return Object.values(load().checks)
  },
  async setCheck(day, habit, on) {
    const s = load()
    const k = day + '/' + habit
    if (on) s.checks[k] = { user_id: DEMO_ID, day, habit, created_at: new Date().toISOString() }
    else delete s.checks[k]
    store(s)
  },
  async getBadges() {
    return Object.values(load().badges)
  },
  async setBadge(badge, on, month) {
    const s = load()
    if (on) s.badges[badge] = { user_id: DEMO_ID, badge, month, created_at: new Date().toISOString() }
    else delete s.badges[badge]
    store(s)
  },
  async coachData() {
    const s = load()
    return {
      profiles: s.profile ? [s.profile] : [],
      entries: Object.values(s.entries),
      checks: Object.values(s.checks),
      badges: Object.values(s.badges),
    }
  },
  async coachSetGroup(id, grp) {
    if (id === DEMO_ID) await demo.saveProfile({ grp })
  },
}

// ---------------------------------------------------------------------------
// Supabase backend. Row-level security (see supabase/setup.sql) makes sure
// members only ever read and write their own rows, and coaches can read all.
const must = ({ data, error }) => {
  if (error) throw error
  return data
}
const uid = async () => (await supabase.auth.getUser()).data.user?.id

const live = {
  async session() {
    return (await supabase.auth.getSession()).data.session
  },
  async sendCode(email) {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } })
    if (error) throw error
  },
  async verifyCode(email, token) {
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
    if (error) throw error
  },
  async signOut() {
    await supabase.auth.signOut()
  },
  async isCoach() {
    return must(await supabase.rpc('is_coach')) === true
  },
  async getProfile() {
    return must(await supabase.from('profiles').select('*').eq('id', await uid()).maybeSingle())
  },
  async saveProfile(p) {
    const id = await uid()
    const email = (await supabase.auth.getUser()).data.user.email
    must(await supabase.from('profiles').upsert({ id, email, ...p }))
  },
  async getEntries(kind) {
    let q = supabase.from('entries').select('*').eq('user_id', await uid())
    if (kind) q = q.eq('kind', kind)
    return must(await q)
  },
  async saveEntry(kind, key, data) {
    must(
      await supabase
        .from('entries')
        .upsert({ user_id: await uid(), kind, key, data, updated_at: new Date().toISOString() }),
    )
  },
  async getChecks() {
    return must(await supabase.from('habit_checks').select('*').eq('user_id', await uid()))
  },
  async setCheck(day, habit, on) {
    const user_id = await uid()
    if (on) must(await supabase.from('habit_checks').upsert({ user_id, day, habit }))
    else must(await supabase.from('habit_checks').delete().match({ user_id, day, habit }))
  },
  async getBadges() {
    return must(await supabase.from('badges').select('*').eq('user_id', await uid()))
  },
  async setBadge(badge, on, month) {
    const user_id = await uid()
    if (on) must(await supabase.from('badges').upsert({ user_id, badge, month }))
    else must(await supabase.from('badges').delete().match({ user_id, badge }))
  },
  async coachData() {
    // Supabase returns at most 1,000 rows per request, so page through.
    const all = async (table) => {
      const rows = []
      for (let from = 0; ; from += 1000) {
        const page = must(await supabase.from(table).select('*').range(from, from + 999))
        rows.push(...page)
        if (page.length < 1000) return rows
      }
    }
    const [profiles, entries, checks, badges] = await Promise.all(
      ['profiles', 'entries', 'habit_checks', 'badges'].map(all),
    )
    return { profiles, entries, checks, badges }
  },
  async coachSetGroup(id, grp) {
    must(await supabase.from('profiles').update({ grp }).eq('id', id))
  },
}

export const db = DEMO ? demo : live
