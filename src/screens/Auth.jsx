import { useState } from 'react'
import { db, DEMO } from '../data.js'
import { GROUPS } from '../content.js'

function Frame({ children }) {
  return (
    <div className="app">
      {DEMO && <div className="demo">Demo mode: entries are saved in this browser only.</div>}
      <header className="topbar">
        <span className="wordmark">REFRESH</span>
      </header>
      <main className="main" style={{ paddingTop: 40 }}>
        {children}
      </main>
    </div>
  )
}

export function SignIn({ onDone }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const send = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await db.sendCode(email.trim())
      setSent(true)
    } catch (x) {
      setErr(x.message || 'Could not send the code. Try again in a minute.')
    }
    setBusy(false)
  }
  const verify = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await db.verifyCode(email.trim(), code.trim())
      onDone()
    } catch (x) {
      setErr(x.message || 'That code did not work. Check it and try again.')
    }
    setBusy(false)
  }

  return (
    <Frame>
      <div>
        <div className="eyebrow">Your REFRESH Journal</div>
        <h1 style={{ marginTop: 6 }}>Welcome. You will be known here.</h1>
      </div>
      {!sent ? (
        <form className="card" onSubmit={send}>
          <label htmlFor="email">Your email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <p className="muted">We’ll email you a 6-digit code. No password to remember.</p>
          <button className="btn" disabled={busy}>
            {busy ? 'Sending…' : 'Email me a code'}
          </button>
        </form>
      ) : (
        <form className="card" onSubmit={verify}>
          <label htmlFor="code">Check your email at {email}</label>
          <p className="muted">Tap the sign-in link in the email, or type the 6-digit code here. Don’t see it within a minute? Check your junk or spam folder for an email from journal@debduby.com.</p>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required={!DEMO}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={DEMO ? 'Demo mode: any code works' : ''}
          />
          <button className="btn" disabled={busy}>
            {busy ? 'Checking…' : 'Sign in'}
          </button>
          <button type="button" className="btn ghost" onClick={() => setSent(false)}>
            Use a different email
          </button>
        </form>
      )}
      {err && <div className="error">{err}</div>}
      <p className="muted">Your journal is private to you and Deb.</p>
      <p className="muted" style={{ opacity: 0.8 }}>REFRESH Journal · Spring 2027</p>
    </Frame>
  )
}

export function Onboard({ profile, isCoach, onDone }) {
  const [name, setName] = useState(profile?.name || '')
  const [grp, setGrp] = useState(profile?.grp || '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await db.saveProfile({ name: name.trim(), grp })
      onDone()
    } catch (x) {
      setErr(x.message || 'Could not save. Try again.')
      setBusy(false)
    }
  }
  return (
    <Frame>
      <h1>Let’s set up your journal</h1>
      <form className="card" onSubmit={save}>
        <label htmlFor="name">Your first name</label>
        <input id="name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <legend style={{ fontWeight: 600, marginBottom: 8 }}>Your group this semester</legend>
          <div className="chips">
            {(isCoach ? [...GROUPS, 'Coach'] : GROUPS).map((g) => (
              <button type="button" key={g} className="chip" aria-pressed={grp === g} onClick={() => setGrp(g)}>
                {g}
              </button>
            ))}
          </div>
          <p className="muted">Not sure? Choose Foundations 1 if this is your first semester. Deb can change it later.</p>
        </fieldset>
        <button className="btn" disabled={busy || !name.trim() || !grp}>
          Start my journal
        </button>
        <p className="muted">Deb reads journal entries so she can coach you. Write as honestly as you like.</p>
      </form>
      {err && <div className="error">{err}</div>}
    </Frame>
  )
}
