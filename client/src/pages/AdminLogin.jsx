import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faShieldAlt, faEnvelope, faLock, faEye, faEyeSlash, faSpinner, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons'
import logo from '../assets/images/logo.png'
import logo_text from '../assets/images/logo_text.png'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import './AdminLogin.css'

function AdminLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorKey, setErrorKey] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) { setError('Email is required.'); setErrorKey(k => k + 1); return }
    if (!password.trim()) { setError('Password is required.'); setErrorKey(k => k + 1); return }

    setLoading(true)
    try {
      const res = await api.post('/auth/login', { email, password })
      const { token, user } = res.data

      if (user.role !== 'admin') {
        setError('Access denied. Admin accounts only.')
        setErrorKey(k => k + 1)
        setLoading(false)
        return
      }

      login(token, user)
      navigate('/admin')
    } catch (err) {
      setLoading(false)
      const msg = err.response?.data?.error || 'Login failed. Please try again.'
      setError(msg)
      setErrorKey(k => k + 1)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login__bg" />

      <div className="admin-login__card animate__animated animate__zoomIn">
        {/* Logo */}
        <div className="admin-login__logo animate__animated animate__fadeInDown">
          <img src={logo} alt="MASAR" className="admin-login__logo-img" />
          <img src={logo_text} alt="MASAR Advisor" className="admin-login__logo-text" />
        </div>

        <div className="admin-login__shield animate__animated animate__bounceIn animate__delay-1s">
          <FontAwesomeIcon icon={faShieldAlt} />
        </div>

        <h1 className="admin-login__title animate__animated animate__fadeIn animate__delay-1s">Admin Portal</h1>
        <p className="admin-login__subtitle animate__animated animate__fadeIn animate__delay-1s">Authorized personnel only</p>

        {error && (
          <div key={errorKey} className="admin-login__error animate__animated animate__headShake">
            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-login__form animate__animated animate__fadeInUp animate__delay-1s" noValidate>
          <div className="admin-login__field">
            <label htmlFor="adminEmail">Email</label>
            <div className="admin-login__input-wrap">
              <FontAwesomeIcon icon={faEnvelope} className="admin-login__input-icon" />
              <input
                id="adminEmail"
                type="email"
                className="admin-login__input"
                placeholder="Enter admin email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />
            </div>
          </div>

          <div className="admin-login__field">
            <label htmlFor="adminPassword">Password</label>
            <div className="admin-login__input-wrap">
              <FontAwesomeIcon icon={faLock} className="admin-login__input-icon" />
              <input
                id="adminPassword"
                type={showPassword ? 'text' : 'password'}
                className="admin-login__input"
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
              />
              <button type="button" className="admin-login__eye" onClick={() => setShowPassword(!showPassword)} title={showPassword ? 'Hide' : 'Show'}>
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          <button type="submit" className="admin-login__btn" disabled={loading}>
            {loading && <FontAwesomeIcon icon={faSpinner} spin className="me-2" />}
            {loading ? 'Signing In…' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <Link to="/" className="admin-login__back animate__animated animate__fadeIn animate__delay-2s">← Back to MASAR Advisor</Link>
      </div>
    </div>
  )
}

export default AdminLogin
