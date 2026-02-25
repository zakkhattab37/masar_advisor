import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faShieldAlt, faUser, faLock, faEye, faEyeSlash, faSpinner, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons'
import logo from '../assets/images/logo.png'
import logo_text from '../assets/images/logo_text.png'
import './AdminLogin.css'

function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorKey, setErrorKey] = useState(0)

  const DEMO_USER = 'admin'
  const DEMO_PASS = 'masar2024'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!username.trim()) { setError('Username is required.'); setErrorKey(k => k + 1); return }
    if (!password.trim()) { setError('Password is required.'); setErrorKey(k => k + 1); return }

    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))

    if (username === DEMO_USER && password === DEMO_PASS) {
      navigate('/admin')
    } else {
      setLoading(false)
      setError('Invalid credentials. Try admin / masar2024')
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
            <label htmlFor="adminUsername">Username</label>
            <div className="admin-login__input-wrap">
              <FontAwesomeIcon icon={faUser} className="admin-login__input-icon" />
              <input
                id="adminUsername"
                type="text"
                className="admin-login__input"
                placeholder="Enter admin username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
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

        <div className="admin-login__hint animate__animated animate__fadeIn animate__delay-2s">
          Demo: <code>admin</code> / <code>masar2024</code>
        </div>

        <Link to="/" className="admin-login__back animate__animated animate__fadeIn animate__delay-2s">← Back to MASAR Advisor</Link>
      </div>
    </div>
  )
}

export default AdminLogin
