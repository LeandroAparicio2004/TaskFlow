import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { projectService, taskService } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [projectStats, setProjectStats] = useState({})
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 })
  const [showForm, setShowForm] = useState(false)
  const [showJoin, setShowJoin] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [inviteCode, setInviteCode] = useState('')
  const [joinError, setJoinError] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploadingImage, setUploadingImage] = useState(null)
  const fileRefs = useRef({})
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const res = await projectService.getAll()
      setProjects(res.data)
      let pending = 0, in_progress = 0, completed = 0
      const pStats = {}
      await Promise.all(res.data.map(async (p) => {
        const t = await taskService.getAll(p.id)
        const taskList = t.data
        const comp = taskList.filter(t => t.status === 'completed').length
        const total = taskList.length
        pStats[p.id] = {
          total,
          completed: comp,
          percent: total > 0 ? Math.round((comp / total) * 100) : 0,
          overdue: taskList.filter(t => t.deadline && new Date(t.deadline) < new Date() && t.status !== 'completed').length
        }
        taskList.forEach(task => {
          if (task.status === 'pending') pending++
          else if (task.status === 'in_progress') in_progress++
          else if (task.status === 'completed') completed++
        })
      }))
      setProjectStats(pStats)
      setStats({ total: pending + in_progress + completed, pending, in_progress, completed })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await projectService.create(form)
      setForm({ name: '', description: '' })
      setShowForm(false)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    setJoinError('')
    try {
      await projectService.join(inviteCode.trim().toUpperCase())
      setInviteCode('')
      setShowJoin(false)
      fetchData()
    } catch (err) {
      setJoinError(err.response?.data?.detail || 'Código inválido')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este proyecto?')) return
    try {
      await projectService.delete(id)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleImageUpload = async (e, projectId) => {
    const file = e.target.files[0]
    if (!file) return
    setUploadingImage(projectId)
    try {
      await projectService.uploadImage(projectId, file)
      fetchData()
    } catch (err) {
      console.error(err)
    } finally {
      setUploadingImage(null)
    }
  }

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(search.toLowerCase()))
  )

  const statCards = [
    { label: 'Total Tareas', value: stats.total, color: 'border-blue-500', bg: 'bg-blue-500/10', text: 'text-blue-400' },
    { label: 'Pendientes', value: stats.pending, color: 'border-yellow-500', bg: 'bg-yellow-500/10', text: 'text-yellow-400' },
    { label: 'En Progreso', value: stats.in_progress, color: 'border-purple-500', bg: 'bg-purple-500/10', text: 'text-purple-400' },
    { label: 'Completadas', value: stats.completed, color: 'border-green-500', bg: 'bg-green-500/10', text: 'text-green-400' },
  ]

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
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-sm hidden md:block">{user?.name}</span>
          <button onClick={() => navigate('/profile')} className="relative group">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center ring-2 ring-transparent group-hover:ring-blue-500 transition">
              {user?.avatar ? (
                <img src={`http://localhost:8000${user.avatar}`} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm font-bold text-white">{user?.name?.charAt(0).toUpperCase()}</span>
              )}
            </div>
          </button>
          <button onClick={logout} className="text-sm text-gray-500 hover:text-white transition px-3 py-1 rounded-lg hover:bg-white/5">
            Salir
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">Buen día, {user?.name?.split(' ')[0]} 👋</h2>
          <p className="text-gray-500 mt-1">Aquí está el resumen de tus proyectos</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <div key={i} className={`${s.bg} border ${s.color} rounded-xl p-4`}>
              <p className={`text-3xl font-bold ${s.text}`}>{s.value}</p>
              <p className="text-gray-400 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Header proyectos con buscador */}
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold">Mis Proyectos</h3>
            <span className="text-gray-600 text-sm">({filteredProjects.length})</span>
            <input
              type="text"
              placeholder="Buscar proyecto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition w-48"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setShowJoin(!showJoin); setShowForm(false) }}
              className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg font-semibold transition text-sm"
            >
              Unirse con código
            </button>
            <button
              onClick={() => { setShowForm(!showForm); setShowJoin(false) }}
              className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg font-semibold transition text-sm"
            >
              + Nuevo Proyecto
            </button>
          </div>
        </div>

        {showJoin && (
          <form onSubmit={handleJoin} className="bg-[#111318] border border-white/5 rounded-xl p-6 mb-6 space-y-4">
            <h3 className="font-semibold">Unirse a un Proyecto</h3>
            <p className="text-gray-500 text-sm">Ingresá el código que te compartió el dueño del proyecto</p>
            {joinError && <p className="bg-red-500/10 text-red-400 px-4 py-2 rounded-lg text-sm">{joinError}</p>}
            <input
              type="text"
              placeholder="Ej: ABC12345"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              className="w-full bg-white/5 px-4 py-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 transition font-mono uppercase"
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition text-sm">Unirse</button>
              <button type="button" onClick={() => setShowJoin(false)} className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg transition text-sm">Cancelar</button>
            </div>
          </form>
        )}

        {showForm && (
          <form onSubmit={handleCreate} className="bg-[#111318] border border-white/5 rounded-xl p-6 mb-6 space-y-4">
            <h3 className="font-semibold">Crear Proyecto</h3>
            <input
              type="text"
              placeholder="Nombre del proyecto"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-white/5 px-4 py-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 transition"
              required
            />
            <input
              type="text"
              placeholder="Descripción (opcional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/5 px-4 py-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 transition"
            />
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition text-sm">Crear</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg transition text-sm">Cancelar</button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
            <p className="text-4xl mb-4">📋</p>
            <p className="text-gray-400 font-medium">{search ? 'No se encontraron proyectos' : 'No tenés proyectos aún'}</p>
            <p className="text-gray-600 text-sm mt-1">{search ? 'Probá con otro nombre' : 'Creá uno o unite con un código'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((project) => {
              const ps = projectStats[project.id] || { total: 0, completed: 0, percent: 0, overdue: 0 }
              return (
                <div key={project.id} className="bg-[#111318] border border-white/5 rounded-xl overflow-hidden hover:border-blue-500/50 transition group">

                  {/* Imagen del proyecto */}
                  <div className="relative h-28 bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                    {project.image ? (
                      <img
                        src={`http://localhost:8000${project.image}`}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-4xl font-bold text-white/20">{project.name.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); fileRefs.current[project.id]?.click() }}
                      className="absolute bottom-2 right-2 bg-black/50 hover:bg-black/70 text-white text-xs px-2 py-1 rounded-lg transition opacity-0 group-hover:opacity-100"
                    >
                      {uploadingImage === project.id ? '...' : '📷'}
                    </button>
                    <input
                      ref={el => fileRefs.current[project.id] = el}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleImageUpload(e, project.id)}
                      className="hidden"
                    />
                  </div>

                  <div className="p-5">
                    <div onClick={() => navigate(`/projects/${project.id}`)} className="cursor-pointer">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold group-hover:text-blue-400 transition">{project.name}</h3>
                        {ps.overdue > 0 && (
                          <span className="text-xs text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full">
                            ⚠️ {ps.overdue}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm mb-4">{project.description || 'Sin descripción'}</p>
                      <div className="mb-1 flex justify-between text-xs text-gray-600">
                        <span>{ps.completed}/{ps.total} tareas</span>
                        <span>{ps.percent}%</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5">
                        <div
                          className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${ps.percent}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 mt-3 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600 text-xs font-mono">{project.invite_code}</span>
                        <button onClick={() => copyCode(project.invite_code, project.id)} className="text-gray-600 hover:text-blue-400 transition text-xs">
                          {copiedId === project.id ? '✓ Copiado' : 'Copiar'}
                        </button>
                      </div>
                      <button onClick={() => handleDelete(project.id)} className="text-gray-600 hover:text-red-400 text-xs transition">
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}