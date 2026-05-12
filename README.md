# TaskFlow 

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-0db7ed?style=for-the-badge&logo=docker&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Python](https://img.shields.io/badge/Python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54)

Aplicación web Full Stack para gestión de proyectos y tareas en equipo, con tablero Kanban, chat en tiempo real y sistema de invitaciones por código.

---

## ¿Qué es TaskFlow?

TaskFlow es una herramienta de productividad que permite a equipos de trabajo organizarse desde un solo lugar. Cada proyecto tiene su propio tablero Kanban, chat integrado y sistema de miembros, lo que elimina la necesidad de usar múltiples aplicaciones para coordinarse.

---

## Funcionalidades

- Registro e inicio de sesión con autenticación JWT
- Crear proyectos con imagen de portada personalizada
- Invitar colaboradores mediante código único por proyecto
- Tablero Kanban con columnas: Pendiente, En Progreso y Completado
- Crear, editar y eliminar tareas con prioridad y fecha límite
- Filtrar y ordenar tareas por prioridad, fecha o nombre
- Chat en tiempo real por proyecto via WebSockets
- Indicador de mensajes no leídos en el chat
- Dashboard con estadísticas reales de tareas
- Barra de progreso por proyecto
- Alertas de tareas vencidas
- Foto de perfil personalizable
- Buscador de proyectos
- Página 404 personalizada
- Documentación automática con Swagger UI

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Python + FastAPI |
| Base de datos | PostgreSQL + SQLAlchemy |
| Autenticación | JWT (JSON Web Tokens) |
| Chat en tiempo real | WebSockets |
| Contenedores | Docker + Docker Compose |
| Documentación | Swagger UI |

---

## Requisitos

- Docker Desktop instalado y corriendo
- Node.js instalado (para el frontend)

---

## Cómo ejecutar

**1. Clonar el repositorio**
```bash
git clone https://github.com/LeandroAparicio2004/taskflow.git
cd taskflow
```

**2. Levantar el backend**
```bash
docker-compose up --build
```

**3. Levantar el frontend**
```bash
cd frontend
npm install
npm run dev
```

**4. Abrir en el navegador**
```
http://localhost:5173
```

**5. Ver documentación de la API**
```
http://localhost:8000/docs
```
## Inspiración

El motor backend de este proyecto está basado en [E-Commerce API & Notification Microservice](https://github.com/LeandroAparicio2004/ecommerce-microservice-api), un proyecto previo que sirvió como base arquitectónica para TaskFlow.

## Autor

**Leandro Aparicio** — [GitHub](https://github.com/LeandroAparicio2004)
