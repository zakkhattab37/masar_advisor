import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import './LoginRegister.css'

// Dedicated Axios instance for auth routes (no JWT interceptor interference)
const authApi = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export default function LoginRegister() {
  const [active, setActive] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  // ── Login state ──────────────────────────────
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  // ── Register state ───────────────────────────
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regError, setRegError] = useState('')
  const [regSuccess, setRegSuccess] = useState('')
  const [regLoading, setRegLoading] = useState(false)

  // ── Handlers ─────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      // POST /api/auth/login  →  { token, user }
      const { data } = await authApi.post('/auth/login', {
        email: loginEmail,
        password: loginPassword,
      })
      login(data.token, data.user)
      navigate(data.user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setLoginError(
        err.response?.data?.error || 'Invalid email or password. Please try again.'
      )
    } finally {
      setLoginLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setRegError('')
    setRegSuccess('')
    setRegLoading(true)
    try {
      // POST /api/auth/register  →  { message, user }
      await authApi.post('/auth/register', {
        name: regName,
        email: regEmail,
        password: regPassword,
      })
      setRegSuccess('Account created! Redirecting to login...')
      setRegName('')
      setRegEmail('')
      setRegPassword('')
      // Auto-switch to Login panel after 1.8 s
      setTimeout(() => { setActive(false); setRegSuccess('') }, 1800)
    } catch (err) {
      setRegError(
        err.response?.data?.error || 'Registration failed. Please try again.'
      )
    } finally {
      setRegLoading(false)
    }
  }


  return (
    <div className="lr-body">
      {/* Boxicons CDN */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css"
      />

      <div className={`lr-container${active ? ' active' : ''}`}>

        {/* ── Login Panel ── */}
        <div className="lr-form-box login">
          <form className="lr-form" onSubmit={handleLogin}>
            <h1>Login</h1>

            {loginError && <p className="lr-error">{loginError}</p>}

            <div className="lr-input-box">
              <input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                required
              />
              <i className="bx bxs-envelope" />
            </div>

            <div className="lr-input-box">
              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                required
              />
              <i className="bx bxs-lock-alt" />
            </div>

            <div className="lr-forgot-link">
              <a href="#">Forgot Password?</a>
            </div>

            <button type="submit" className="lr-btn" disabled={loginLoading}>
              {loginLoading ? 'Signing in…' : 'Login'}
            </button>
          </form>
        </div>

        {/* ── Register Panel ── */}
        <div className="lr-form-box register">
          <form className="lr-form" onSubmit={handleRegister}>
            <h1>Registration</h1>

            {regError && <p className="lr-error">{regError}</p>}
            {regSuccess && <p className="lr-success">{regSuccess}</p>}

            <div className="lr-input-box">
              <input
                type="text"
                placeholder="Username"
                value={regName}
                onChange={e => setRegName(e.target.value)}
                required
              />
              <i className="bx bxs-user" />
            </div>

            <div className="lr-input-box">
              <input
                type="email"
                placeholder="Email"
                value={regEmail}
                onChange={e => setRegEmail(e.target.value)}
                required
              />
              <i className="bx bxs-envelope" />
            </div>

            <div className="lr-input-box">
              <input
                type="password"
                placeholder="Password"
                value={regPassword}
                onChange={e => setRegPassword(e.target.value)}
                required
              />
              <i className="bx bxs-lock-alt" />
            </div>

            <button type="submit" className="lr-btn" disabled={regLoading}>
              {regLoading ? 'Creating account…' : 'Register'}
            </button>
          </form>
        </div>

        {/* ── Animated Toggle ── */}
        <div className="lr-toggle-box">
          <div className="lr-toggle-panel toggle-left">
            <h1>Hello, Welcome!</h1>
            <p>Don't have an account?</p>
            <button className="lr-btn" onClick={() => setActive(true)}>Register</button>
          </div>

          <div className="lr-toggle-panel toggle-right">
            <h1>Welcome Back!</h1>
            <p>Already have an account?</p>
            <button className="lr-btn" onClick={() => setActive(false)}>Login</button>
          </div>
        </div>

      </div>
    </div>
  )
}
