import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white gap-6">
      <div className="text-center">
        <p className="text-8xl font-bold text-white/10">404</p>
        <p className="text-2xl font-semibold mt-4">Página no encontrada</p>
        <p className="text-gray-500 mt-2">La página que buscás no existe o fue movida</p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => navigate(-1)}
          className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-2 rounded-lg transition text-sm"
        >
          ← Volver
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg transition text-sm"
        >
          Ir al Dashboard
        </button>
      </div>
    </div>
  )
}