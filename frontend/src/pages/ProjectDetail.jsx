import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { projectService, taskService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import KanbanBoard from '../components/KanbanBoard'
import Chat from '../components/Chat'

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', deadline: '' })
  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState('all')
  const [sortBy, setSortBy] = useState('created')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const [projectsRes, tasksRes, membersRes] = await Promise.all([
        projectService.getAll(),
        taskService.getAll(id),
        projectService.getMembers(id)
      ])
      const found = projectsRes.data.find(p => p.id === parseInt(id))
      setProject(found)
      setTasks(tasksRes.data)
      setMembers(membersRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    try {
      await taskService.create(id, {
        ...form,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null
      })
      setForm({ title: '', description: '', priority: 'medium', deadline: '' })
      setShowForm(false)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleUpdateTask = async (taskId, data) => {
    try {
      await taskService.update(id, taskId, data)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteTask = async (taskId) => {
    if (!confirm('¿Eliminar esta tarea?')) return
    try {
      await taskService.delete(id, taskId)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const copyCode = () => {
    navigator.clipboard.writeText(project.invite_code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const getSortedTasks = (list) => {
    return [...list].sort((a, b) => {
      if (sortBy === 'priority') {
        const order = { high: 0, medium: 1, low: 2 }
        return order[a.priority] - order[b.priority]
      }
      if (sortBy === 'deadline') {
        if (!a.deadline) return 1
        if (!b.deadline) return -1
        return new Date(a.deadline) - new Date(b.deadline)
      }
      return new Date(b.created_at) - new Date(a.created_at)
    })
  }

  const filteredTasks = getSortedTasks(tasks.filter(task => {
    const matchSearch = task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(search.toLowerCase()))
    const matchPriority = filterPriority === 'all' || task.priority === filterPriority
    return matchSearch && matchPriority
  }))

  const completedPercent = tasks.length > 0
    ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100)
    : 0

  const overdueCount = tasks.filter(t => t.deadline && new Date(t.deadline) < new Date() && t.status !== 'completed').length

  if (loading) return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  )

  if (!project) return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white gap-4">
      <p className="text-6xl">🔍</p>
      <p className="text-xl font-semibold">Proyecto no encontrado</p>
      <button onClick={() => navigate('/dashboard')} className="text-blue-400 hover:underline">
        Volver al Dashboard
      </button>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <nav className="bg-[#111318] border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-blue-500 rounded-md flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span className="font-bold text-lg">TaskFlow</span>
          <span className="text-gray-600">/</span>
          <span className="text-gray-400 text-sm">{project?.name}</span>
        </div>
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition text-sm">
          ← Volver
        </button>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header del proyecto */}
        <div className="bg-[#111318] border border-white/5 rounded-xl p-6 mb-6">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <h2 className="text-2xl font-bold">{project?.name}</h2>
              {project?.description && <p className="text-gray-400 mt-1">{project.description}</p>}
              {overdueCount > 0 && (
                <p className="text-red-400 text-sm mt-2">⚠️ {overdueCount} tarea{overdueCount > 1 ? 's' : ''} vencida{overdueCount > 1 ? 's' : ''}</p>
              )}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2">
                <span className="text-gray-500 text-xs">Código:</span>
                <span className="font-mono text-blue-400 font-bold text-sm">{project?.invite_code}</span>
                <button onClick={copyCode} className="text-gray-500 hover:text-blue-400 transition text-xs ml-1">
                  {copiedCode ? '✓' : '📋'}
                </button>
              </div>
              <button
                onClick={() => setShowMembers(!showMembers)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-lg transition text-sm"
              >
                👥 {members.length} miembro{members.length !== 1 ? 's' : ''}
              </button>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progreso del proyecto</span>
              <span>{completedPercent}% completado ({tasks.filter(t => t.status === 'completed').length}/{tasks.length} tareas)</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${completedPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Panel de miembros */}
        {showMembers && (
          <div className="bg-[#111318] border border-white/5 rounded-xl p-6 mb-6">
            <h3 className="font-semibold mb-4">Miembros del proyecto</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-3 bg-white/5 rounded-lg p-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{member.name}</p>
                    <p className="text-xs text-gray-500 truncate">{member.email}</p>
                  </div>
                  {member.is_owner && (
                    <span className="ml-auto text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full flex-shrink-0">
                      Owner
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-gray-500 text-sm">Compartí el código <span className="font-mono text-blue-400 font-bold">{project?.invite_code}</span> para invitar más personas</p>
            </div>
          </div>
        )}

        {/* Filtros búsqueda y ordenamiento */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Buscar tareas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#111318] border border-white/10 px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition flex-1 min-w-48"
          />
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-[#111318] border border-white/10 px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition text-gray-300"
          >
            <option value="all">Todas las prioridades</option>
            <option value="high">Alta</option>
            <option value="medium">Media</option>
            <option value="low">Baja</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#111318] border border-white/10 px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition text-gray-300"
          >
            <option value="created">Más recientes</option>
            <option value="priority">Por prioridad</option>
            <option value="deadline">Por fecha límite</option>
          </select>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg font-semibold transition text-sm"
          >
            + Nueva Tarea
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreateTask} className="bg-[#111318] border border-white/5 rounded-xl p-6 mb-6 space-y-4">
            <h3 className="font-semibold">Crear Tarea</h3>
            <input
              type="text"
              placeholder="Título de la tarea"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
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
            <div className="grid grid-cols-2 gap-4">
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full bg-white/5 px-4 py-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 transition text-gray-300"
              >
                <option value="low">Prioridad Baja</option>
                <option value="medium">Prioridad Media</option>
                <option value="high">Prioridad Alta</option>
              </select>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full bg-white/5 px-4 py-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 transition text-gray-300"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition text-sm">Crear</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg transition text-sm">Cancelar</button>
            </div>
          </form>
        )}

        {filteredTasks.length === 0 && tasks.length > 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No se encontraron tareas con ese criterio</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
            <p className="text-4xl mb-4">📝</p>
            <p className="text-gray-400 font-medium">No hay tareas aún</p>
            <p className="text-gray-600 text-sm mt-1">Creá una para empezar</p>
          </div>
        ) : (
          <KanbanBoard
            tasks={filteredTasks}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )}
      </div>

      <Chat projectId={id} />
    </div>
  )
}