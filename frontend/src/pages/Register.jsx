import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authService } from '../services/api'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authService.register(form)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex">
      {/* Panel izquierdo */}
      <div className="hidden lg:flex w-1/2 bg-[#111318] flex-col justify-between p-12 border-r border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-500 rounded-md flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span className="text-white font-semibold text-lg">TaskFlow</span>
        </div>

        <div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Empezá gratis.<br />
            <span className="text-blue-400">Crecé sin límites.</span>
          </h2>
          <p className="text-gray-500 text-lg">Creá tu cuenta y empezá a organizar tus proyectos hoy mismo.</p>
        </div>

        <div className="space-y-3">
          {[
            { icon: '✓', text: 'Proyectos ilimitados' },
            { icon: '✓', text: 'Invitá a tu equipo con un código' },
            { icon: '✓', text: 'Tablero Kanban en tiempo real' },
            { icon: '✓', text: 'Estadísticas de progreso' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-blue-400 font-bold">{item.icon}</span>
              <span className="text-gray-400">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Panel derecho */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-1">Crear cuenta</h1>
            <p className="text-gray-500">Completá tus datos para registrarte</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Nombre completo</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-white/5 text-white px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition placeholder-gray-600"
                placeholder="Tu nombre"
                required
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-white/5 text-white px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition placeholder-gray-600"
                placeholder="tu@email.com"
                required
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Contraseña</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-white/5 text-white px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition placeholder-gray-600"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 mt-2"
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta →'}
            </button>
          </form>

          <p className="text-gray-600 text-center mt-6 text-sm">
            ¿Ya tenés cuenta?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 transition">
              Iniciá sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}