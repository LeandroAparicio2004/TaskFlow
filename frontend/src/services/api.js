import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
}

export const userService = {
  getMe: () => api.get('/users/me'),
  uploadAvatar: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

export const projectService = {
  getAll: () => api.get('/projects/'),
  create: (data) => api.post('/projects/', data),
  delete: (id) => api.delete(`/projects/${id}`),
  join: (invite_code) => api.post('/projects/join', { invite_code }),
  getMembers: (id) => api.get(`/projects/${id}/members`),
  uploadImage: (id, file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post(`/projects/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

export const taskService = {
  getAll: (projectId) => api.get(`/projects/${projectId}/tasks`),
  create: (projectId, data) => api.post(`/projects/${projectId}/tasks`, data),
  update: (projectId, taskId, data) => api.put(`/projects/${projectId}/tasks/${taskId}`, data),
  delete: (projectId, taskId) => api.delete(`/projects/${projectId}/tasks/${taskId}`),
}