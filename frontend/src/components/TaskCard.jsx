import { useState } from 'react'

const priorityColors = {
  low: 'bg-green-500/20 text-green-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  high: 'bg-red-500/20 text-red-400',
}

const statusOptions = ['pending', 'in_progress', 'completed']
const statusLabels = { pending: 'Pendiente', in_progress: 'En Progreso', completed: 'Completado' }

function isOverdue(deadline) {
  if (!deadline) return false
  return new Date(deadline) < new Date()
}

function formatDeadline(deadline) {
  if (!deadline) return null
  const d = new Date(deadline)
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    deadline: task.deadline ? task.deadline.split('T')[0] : '',
  })

  const handleSave = () => {
    onUpdate(task.id, {
      title: editForm.title,
      description: editForm.description,
      priority: editForm.priority,
      deadline: editForm.deadline ? new Date(editForm.deadline).toISOString() : null,
    })
    setEditing(false)
  }

  const overdue = isOverdue(task.deadline) && task.status !== 'completed'

  if (editing) {
    return (
      <div className="bg-gray-800 rounded-lg p-4 border border-blue-500/50 space-y-3">
        <input
          type="text"
          value={editForm.title}
          onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
          className="w-full bg-gray-700 text-white text-sm px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
        />
        <input
          type="text"
          value={editForm.description}
          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
          placeholder="Descripción"
          className="w-full bg-gray-700 text-white text-sm px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
        />
        <select
          value={editForm.priority}
          onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
          className="w-full bg-gray-700 text-gray-300 text-sm px-3 py-2 rounded-lg border border-gray-600 focus:outline-none"
        >
          <option value="low">Baja</option>
          <option value="medium">Media</option>
          <option value="high">Alta</option>
        </select>
        <div>
          <label className="text-gray-500 text-xs mb-1 block">Fecha límite</label>
          <input
            type="date"
            value={editForm.deadline}
            onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
            className="w-full bg-gray-700 text-gray-300 text-sm px-3 py-2 rounded-lg border border-gray-600 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button onClick={handleSave} className="text-xs bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg transition">Guardar</button>
          <button onClick={() => setEditing(false)} className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition">Cancelar</button>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-gray-800 rounded-lg p-4 border ${overdue ? 'border-red-500/50' : 'border-gray-700'} transition`}>
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-white text-sm flex-1 pr-2">{task.title}</h4>
        <div className="flex gap-2 flex-shrink-0">
          <button onClick={() => setEditing(true)} className="text-gray-600 hover:text-blue-400 text-xs transition">✎</button>
          <button onClick={() => onDelete(task.id)} className="text-gray-600 hover:text-red-400 text-xs transition">✕</button>
        </div>
      </div>

      {task.description && <p className="text-gray-500 text-xs mb-3">{task.description}</p>}

      {task.deadline && (
        <div className={`flex items-center gap-1 text-xs mb-3 ${overdue ? 'text-red-400' : 'text-gray-500'}`}>
          <span>{overdue ? '⚠️' : '📅'}</span>
          <span>{overdue ? 'Vencida: ' : 'Límite: '}{formatDeadline(task.deadline)}</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
        <select
          value={task.status}
          onChange={(e) => onUpdate(task.id, { status: e.target.value })}
          className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded border border-gray-600 focus:outline-none"
        >
          {statusOptions.map(s => (
            <option key={s} value={s}>{statusLabels[s]}</option>
          ))}
        </select>
      </div>
    </div>
  )
}