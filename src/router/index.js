import { createRouter, createWebHistory } from 'vue-router'
import axios from '../utils/axios-config'

// INDEX
import LandingView from '../views/landing/LandingView.vue'

// AUTH
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'

// ADMIN
import DashboardView from '../views/administrador/DashboardView.vue'
import AlumnosView from '../views/administrador/AlumnosView.vue'
import ProfesoresView from '../views/administrador/ProfesoresView.vue'
import MateriasView from '../views/administrador/MateriasView.vue'
import DivisionesView from '../views/administrador/DivisionesView.vue'
import EdificiosView from '../views/administrador/EdificiosView.vue'
import GruposView from '../views/administrador/GruposView.vue'
import HorariosView from '../views/administrador/HorariosView.vue'
import PeriodoView from '../views/administrador/PeriodoView.vue'
import TurnoView from '../views/administrador/TurnoView.vue'
import AulasView from '../views/administrador/AulasView.vue'
import ProfesoresHorariosView from '../views/administrador/ProfesoresHorariosView.vue'
import ProfesorAsignaturas from '../views/administrador/ProfesorAsignaturas.vue'
import HorarioProfesorAlumnoView from '../views/administrador/ProfesorAsignaturas.vue'

// ESTUDIANTES
import AlumnosVView from '../views/alumnos/AlumnosView.vue'
import AlumnosAsesoria from '../views/alumnos/AlumnosAsesoria.vue'
import AlumnosCipsic from '../views/alumnos/AlumnosCipsic.vue'

// PROFESORES
import ProfesoresVView from '../views/profesores/ProfesoresVView.vue'
import ProfesoresAsesoria from '@/views/profesores/ProfesoresAsesoria.vue'
import ProfesoresDispo from '@/views/profesores/ProfesoresDispo.vue'
import ProfesoresCita from '@/views/profesores/ProfesoresCita.vue'

// PERFIL
import Perfil from '../views/perfil/PerfilView.vue'

const routes = [
  // 🔓 Rutas públicas
  { path: '/', name: 'landin-page', component: LandingView, meta: { requiresAuth: false } },
  { path: '/inicio-sesion', name: 'login', component: LoginView, meta: { requiresAuth: false } },
  { path: '/registro', name: 'registro', component: RegisterView, meta: { requiresAuth: false } },

  // 🔒 ADMIN
  { path: '/dashboard', name: 'dashboard', component: DashboardView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/alumnos', name: 'alumnos', component: AlumnosView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/profesores', name: 'profesores', component: ProfesoresView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/materias', name: 'materias', component: MateriasView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/divisiones', name: 'divisiones', component: DivisionesView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/edificios', name: 'edificios', component: EdificiosView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/grupos', name: 'grupos', component: GruposView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/horarios', name: 'horarios', component: HorariosView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/horarios-escolares', name: 'horarios-escolares', component: HorariosView, meta: { requiresAuth: true, roles: ['admin'] } },
  {
    path: '/horarios-profesor-alumno',
    name: 'horarios-profesor-alumno',
    component: HorarioProfesorAlumnoView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  { path: '/periodo', name: 'periodo', component: PeriodoView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/turno', name: 'turno', component: TurnoView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/aulas', name: 'aulas', component: AulasView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/horarios-profesor', name: 'horarios-profesor', component: ProfesoresHorariosView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/horarios-profesor/:id', name: 'horarios-profesor-id', component: ProfesoresHorariosView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/profesoresasignaturas', name: 'profesores-asignaturas', component: ProfesorAsignaturas, meta: { requiresAuth: true, roles: ['admin'] } },

  // 🔒 ESTUDIANTE
  { path: '/alumno', name: 'alumno-home', component: AlumnosVView, meta: { requiresAuth: true, roles: ['estudiante'] } },
  { path: '/alumno/agendar-asesoria', name: 'agendar-asesoria', component: AlumnosAsesoria, meta: { requiresAuth: true, roles: ['estudiante'] } },
  { path: '/alumno/agendar-psicologia', name: 'agendar-psicologia', component: AlumnosCipsic, meta: { requiresAuth: true, roles: ['estudiante'] } },

  // 🔒 PROFESOR
  { path: '/profesor', name: 'profesor-home', component: ProfesoresVView, meta: { requiresAuth: true, roles: ['profesor'] } },
  { path: '/profesor/asesorias', name: 'profesor-asesorias', component: ProfesoresAsesoria, meta: { requiresAuth: true, roles: ['profesor'] } },
  { path: '/profesor/disponibilidad', name: 'profesor-disponibilidad', component: ProfesoresDispo, meta: { requiresAuth: true, roles: ['profesor'] } },
  { path: '/profesor/psicologia', name: 'profesor-citas', component: ProfesoresCita, meta: { requiresAuth: true, roles: ['profesor'] } },

  // 🔒 PERFIL
  { path: '/perfil', name: 'perfil', component: Perfil, meta: { requiresAuth: true } },
  { path: '/alumno/perfil', redirect: { name: 'perfil' } },
  { path: '/profesor/perfil', redirect: { name: 'perfil' } },
]

function rutaInicioPorRol(rol) {
  switch (rol) {
    case 'estudiante':
      return { name: 'alumno-home' }
    case 'profesor':
      return { name: 'profesor-home' }
    case 'admin':
    case 'coordinador':
      return { name: 'dashboard' }
    default:
      return { name: 'login' }
  }
}

// ==========================
//  GUARD DE AUTENTICACIÓN
// ==========================
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('access_token')
  const requiresAuth = Boolean(to.meta.requiresAuth)

  if (!token) {
    if (requiresAuth) {
      return next({ name: 'login' })
    }
    return next()
  }

  try {
    const res = await axios.post('/auth/validar-token', { token })
    const usuarioValidado = res.data || {}

    const rolActual = usuarioValidado.rol || localStorage.getItem('rol') || ''
    const debeCambiar =
      typeof usuarioValidado.debe_cambiar_contrasena === 'boolean'
        ? usuarioValidado.debe_cambiar_contrasena
        : localStorage.getItem('debe_cambiar_contrasena') === 'true'

    if (rolActual) {
      localStorage.setItem('rol', rolActual)
    }
    localStorage.setItem('debe_cambiar_contrasena', debeCambiar ? 'true' : 'false')

    if (debeCambiar && to.name !== 'perfil') {
      return next({ name: 'perfil' })
    }

    if (!requiresAuth && (to.name === 'login' || to.name === 'registro')) {
      return next(rutaInicioPorRol(rolActual))
    }

    if (requiresAuth && to.meta.roles && !to.meta.roles.includes(rolActual)) {
      return next(rutaInicioPorRol(rolActual))
    }

    return next()
  } catch (error) {
    localStorage.clear()
    if (requiresAuth) {
      return next({ name: 'login' })
    }
    return next()
  }
})

export default router