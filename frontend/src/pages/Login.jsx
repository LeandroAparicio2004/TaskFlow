import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authService } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authService.login(form)
      login(res.data.user, res.data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError('Email o contraseña incorrectos')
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
            Organizá tu equipo.<br />
            <span className="text-blue-400">Entregá a tiempo.</span>
          </h2>
          <p className="text-gray-500 text-lg">Gestioná proyectos y tareas con tu equipo en un solo lugar.</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {['Proyectos', 'Tareas', 'Equipos'].map((item, i) => (
            <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/5">
              <p className="text-2xl font-bold text-white">{['12', '48', '6'][i]}</p>
              <p className="text-gray-500 text-sm">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Panel derecho */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-1">Bienvenido de nuevo</h1>
            <p className="text-gray-500">Ingresá tus credenciales para continuar</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-white/5 text-white px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 focus:bg-white/8 transition placeholder-gray-600"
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
              {loading ? 'Ingresando...' : 'Ingresar →'}
            </button>
          </form>

          <p className="text-gray-600 text-center mt-6 text-sm">
            ¿No tenés cuenta?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 transition">
              Registrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}