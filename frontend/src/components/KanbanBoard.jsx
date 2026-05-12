import TaskCard from './TaskCard'

const columns = [
  { id: 'pending', label: 'Pendiente', color: 'border-yellow-500' },
  { id: 'in_progress', label: 'En Progreso', color: 'border-blue-500' },
  { id: 'completed', label: 'Completado', color: 'border-green-500' },
]

export default function KanbanBoard({ tasks, onUpdateTask, onDeleteTask }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {columns.map((col) => (
        <div key={col.id} className={`bg-gray-900 rounded-xl border-t-4 ${col.color} p-4`}>
          <h3 className="font-semibold text-gray-300 mb-4">
            {col.label}
            <span className="ml-2 text-sm text-gray-500">
              ({tasks.filter(t => t.status === col.id).length})
            </span>
          </h3>
          <div className="space-y-3">
            {tasks
              .filter((t) => t.status === col.id)
              .map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdate={onUpdateTask}
                  onDelete={onDeleteTask}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}