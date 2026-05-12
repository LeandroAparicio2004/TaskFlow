import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Chat({ projectId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const wsRef = useRef(null)
  const bottomRef = useRef(null)
  const { token, user } = useAuth()

  useEffect(() => {
    connectWebSocket()
    return () => {
      if (wsRef.current) wsRef.current.close()
    }
  }, [])

  useEffect(() => {
    if (open) {
      fetchMessages()
      setUnread(0)
    }
  }, [open])

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const fetchMessages = async () => {
    try {
      const res = await fetch(`http://localhost:8000/chat/${projectId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setMessages(data)
    } catch (err) {
      console.error(err)
    }
  }

  const connectWebSocket = () => {
    const ws = new WebSocket(`ws://localhost:8000/chat/${projectId}/ws/${token}`)
    ws.onopen = () => setConnected(true)
    ws.onclose = () => {
      setConnected(false)
      setTimeout(connectWebSocket, 3000)
    }
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      setMessages(prev => [...prev, msg])
      setOpen(prev => {
        if (!prev) setUnread(u => u + 1)
        return prev
      })
    }
    wsRef.current = ws
  }

  const sendMessage = (e) => {
    e.preventDefault()
    if (!input.trim() || !connected) return
    wsRef.current.send(JSON.stringify({ content: input.trim() }))
    setInput('')
  }

  const formatTime = (iso) => {
    return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  }

  const getAvatar = (msg) => {
    if (msg.avatar) {
      return <img src={`http://localhost:8000${msg.avatar}`} alt="avatar" className="w-full h-full object-cover" />
    }
    return <span className="text-xs font-bold text-white">{msg.user_name?.charAt(0).toUpperCase()}</span>
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={() => { setOpen(!open); setUnread(0) }}
        className="relative w-12 h-12 bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center shadow-lg transition"
      >
        {open ? (
          <span className="text-white text-lg">✕</span>
        ) : (
          <span className="text-white text-xl">💬</span>
        )}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute bottom-14 right-0 w-80 bg-[#111318] border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold text-sm">Chat del proyecto</span>
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-gray-500'}`}></span>
            </div>
            <span className="text-gray-500 text-xs">{connected ? 'Conectado' : 'Reconectando...'}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 h-72">
            {messages.length === 0 && (
              <p className="text-gray-600 text-xs text-center mt-8">No hay mensajes aún. ¡Empezá la conversación!</p>
            )}
            {messages.map((msg) => {
              const isMe = msg.user_id === user?.id
              return (
                <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className="w-6 h-6 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                    {getAvatar(msg)}
                  </div>
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[75%]`}>
                    {!isMe && <span className="text-gray-500 text-xs mb-1">{msg.user_name}</span>}
                    <div className={`px-3 py-2 rounded-xl text-sm ${isMe ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-200'}`}>
                      {msg.content}
                    </div>
                    <span className="text-gray-600 text-xs mt-1">{formatTime(msg.created_at)}</span>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 p-3 border-t border-white/5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribí un mensaje..."
              className="flex-1 bg-white/5 text-white text-sm px-3 py-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 transition placeholder-gray-600"
            />
            <button
              type="submit"
              disabled={!connected || !input.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 px-3 py-2 rounded-lg transition"
            >
              <span className="text-white text-sm">→</span>
            </button>
          </form>
        </div>
      )}
    </div>
  )
}