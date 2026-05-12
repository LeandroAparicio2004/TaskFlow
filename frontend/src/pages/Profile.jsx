import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { userService } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, refreshUser, logout } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)
  const navigate = useNavigate()

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setError('')
    setSuccess(false)
    try {
      await userService.uploadAvatar(file)
      await refreshUser()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al subir la imagen')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <nav className="bg-[#111318] border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-500 rounded-md flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span className="font-bold text-lg">TaskFlow</span>
        </div>
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition text-sm">
          ← Volver
        </button>
      </nav>

      <div className="max-w-lg mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold mb-8">Mi Perfil</h2>

        <div className="bg-[#111318] border border-white/5 rounded-xl p-8">
          {/* Avatar */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center">
                {user?.avatar ? (
                  <img
                    src={`http://localhost:8000${user.avatar}`}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <button
                onClick={() => fileRef.current.click()}
                className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-medium"
              >
                {uploading ? '...' : 'Cambiar'}
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current.click()}
              disabled={uploading}
              className="mt-4 text-sm text-blue-400 hover:text-blue-300 transition disabled:opacity-50"
            >
              {uploading ? 'Subiendo...' : 'Cambiar foto de perfil'}
            </button>
            {success && <p className="text-green-400 text-sm mt-2">✓ Foto actualizada!</p>}
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            <p className="text-gray-600 text-xs mt-2">JPG, PNG o WEBP — máx 5MB</p>
          </div>

          {/* Info */}
          <div className="space-y-4">
            <div>
              <label className="text-gray-500 text-sm block mb-1">Nombre</label>
              <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-gray-300">
                {user?.name}
              </div>
            </div>
            <div>
              <label className="text-gray-500 text-sm block mb-1">Email</label>
              <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-gray-300">
                {user?.email}
              </div>
            </div>
            <div>
              <label className="text-gray-500 text-sm block mb-1">Miembro desde</label>
              <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-gray-300">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full mt-8 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 py-3 rounded-xl transition text-sm font-medium"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}