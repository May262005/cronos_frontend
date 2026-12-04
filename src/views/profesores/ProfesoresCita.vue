<template>
  <div class="psicologia-container">
    <main class="main-content">
      <div class="page-header">
        <div class="header-title-flex">
          <button type="button" @click="goBack" class="btn-back-icon" title="Volver al Inicio">
            <i class="fas fa-arrow-left"></i>
          </button>
          <div class="header-text">
            <div class="header-eyebrow">
              <span class="dot"></span> BIENESTAR ESTUDIANTIL
            </div>
            <h1>Agenda Psicológica</h1>
            <p>Seguimiento y gestión de citas de atención psicopedagógica.</p>
          </div>
          <div class="header-spacer"></div>
        </div>
      </div>

      <div v-if="cargando" class="loading-container">
        <div class="spinner"></div>
        <p>Cargando citas...</p>
      </div>

      <div v-else class="view-grid single-column">
        <section class="history-section">
          <div class="card">
            <div class="card-header-flex">
              <div class="card-header">
                <i class="fas fa-brain"></i>
                <h2>Mis Sesiones Programadas</h2>
              </div>
              <div class="stats-badge">
                {{ citas.length }} {{ citas.length === 1 ? 'sesión programada' : 'sesiones programadas' }}
              </div>
            </div>

            <div class="table-container">
              <table v-if="citas.length > 0">
                <thead>
                  <tr>
                    <th>Alumno</th>
                    <th>Fecha / Hora</th>
                    <th>Motivo de Consulta</th>
                    <th>Estado</th>
                    <th class="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="cita in citas" :key="cita.id">
                    <td data-label="Alumno">
                      <div class="user-info-cell">
                        <div class="user-avatar-mini">{{ obtenerInicialNombre(cita) }}</div>
                        <span>{{ obtenerNombreCompleto(cita) }}</span>
                      </div>
                    </td>
                    <td data-label="Fecha / Hora">
                      <div class="dateTime-cell">
                        <span>{{ formatearFecha(cita.fecha_cita) }}</span>
                        <small>{{ cita.hora_cita || formatearHora(cita.fecha_cita) }}</small>
                      </div>
                    </td>
                    <td data-label="Motivo de Consulta">{{ cita.motivo_consulta || 'No especificado' }}</td>
                    <td data-label="Estado">
                      <span :class="['status-badge', (cita.estado || 'pendiente').toLowerCase()]">
                        {{ getEstadoTexto(cita.estado || 'pendiente') }}
                      </span>
                    </td>
                    <td data-label="Acciones">
                      <div class="btn-actions-group">
                        <button
                          v-if="(cita.estado || '').toLowerCase() === 'pendiente'"
                          type="button"
                          @click="concluirCita(cita.id)"
                          class="btn-icon-action check"
                          title="Marcar como finalizada"
                        >
                          <i class="fas fa-check-circle"></i>
                        </button>
                        <button
                          v-if="(cita.estado || '').toLowerCase() === 'pendiente'"
                          type="button"
                          @click="rechazarCita(cita.id)"
                          class="btn-icon-action reject"
                          title="Rechazar cita"
                        >
                          <i class="fas fa-times-circle"></i>
                        </button>
                        <button
                          type="button"
                          @click="eliminarCita(cita.id)"
                          class="btn-icon-action delete"
                          title="Eliminar cita"
                        >
                          <i class="fas fa-trash-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-else class="empty-history">
                <i class="fas fa-calendar-check"></i>
                <p>No hay citas programadas en tu agenda</p>
                <small>Las citas que agenden los alumnos aparecerán aquí automáticamente</small>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/utils/axios-config'
import Swal from 'sweetalert2'
import '../../assets/styles.css'

const router = useRouter()

const goBack = () => {
  router.push('/profesor')
}

const swalBase = {
  background: 'var(--bg-card)',
  color: 'var(--text-main)',
  confirmButtonColor: '#3ABEF9',
  cancelButtonColor: '#94a3b8',
}

const obtenerIdProfesor = () => {
  const idRol = localStorage.getItem('id_rol')
  if (idRol) {
    return parseInt(idRol, 10)
  }

  const token = localStorage.getItem('access_token')
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload?.sub) {
        return parseInt(payload.sub, 10)
      }
    } catch (e) {
      console.warn('No se pudo decodificar el token JWT:', e)
    }
  }

  const id = localStorage.getItem('id')
  if (id) {
    return parseInt(id, 10)
  }

  return null
}

const formatearFecha = (fechaISO) => {
  if (!fechaISO) return 'Fecha no disponible'
  const fecha = new Date(fechaISO)
  if (isNaN(fecha.getTime())) return fechaISO
  return fecha.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const formatearHora = (fechaISO) => {
  if (!fechaISO) return 'Hora no disponible'
  const fecha = new Date(fechaISO)
  if (isNaN(fecha.getTime())) return fechaISO
  return fecha.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const obtenerNombreCompleto = (cita) => {
  if (cita.estudiante?.usuario) {
    const { nombre, apellido_paterno, apellido_materno } = cita.estudiante.usuario
    const partes = [nombre, apellido_paterno, apellido_materno].filter((p) => p && p.trim())
    return partes.length > 0 ? partes.join(' ') : 'Nombre no disponible'
  }
  return 'Nombre no disponible'
}

const obtenerInicialNombre = (cita) => {
  const nombreCompleto = obtenerNombreCompleto(cita)
  return nombreCompleto !== 'Nombre no disponible' ? nombreCompleto.charAt(0).toUpperCase() : '?'
}

const getEstadoTexto = (estado) => {
  const estados = {
    pendiente: 'Pendiente',
    aceptada: 'Aceptada',
    finalizada: 'Finalizada',
    completada: 'Completada',
    rechazada: 'Rechazada',
    cancelada: 'Cancelada',
  }
  return estados[estado.toLowerCase()] || estado
}

const citas = ref([])
const cargando = ref(false)

const cargarCitas = async () => {
  const idProfesor = obtenerIdProfesor()

  if (!idProfesor) {
    await Swal.fire({
      ...swalBase,
      title: 'Error de autenticación',
      text: 'No se pudo identificar al profesor. Por favor, inicia sesión nuevamente.',
      icon: 'error',
      confirmButtonText: 'Entendido',
    })
    return
  }

  cargando.value = true
  try {
    const res = await axios.get(`/citas-psicologia/profesor/${idProfesor}`)
    citas.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.error('Error al cargar la agenda:', error)
    citas.value = []

    if (error.response) {
      if (error.response.status === 404) {
        await Swal.fire({
          ...swalBase,
          title: 'Sin citas',
          text: 'No se encontraron citas programadas para ti en este momento',
          icon: 'info',
          confirmButtonText: 'Entendido',
        })
      } else if (error.response.status === 401) {
        await Swal.fire({
          ...swalBase,
          title: 'Sesión expirada',
          text: 'Por favor, inicia sesión nuevamente',
          icon: 'warning',
          confirmButtonText: 'Aceptar',
        })
        router.push('/login')
      } else {
        await Swal.fire({
          ...swalBase,
          title: 'Error',
          text: `No se pudieron cargar las citas: ${error.response.data?.message || 'Error desconocido'}`,
          icon: 'error',
        })
      }
    } else if (error.request) {
      await Swal.fire({
        ...swalBase,
        title: 'Error de conexión',
        text: 'No se pudo conectar con el servidor',
        icon: 'error',
      })
    } else {
      await Swal.fire({
        ...swalBase,
        title: 'Error',
        text: 'Ocurrió un error inesperado',
        icon: 'error',
      })
    }
  } finally {
    cargando.value = false
  }
}

const concluirCita = async (id) => {
  const result = await Swal.fire({
    ...swalBase,
    title: '¿Concluir sesión?',
    text: 'La cita se marcará como finalizada en el historial del alumno.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, finalizar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#16a34a',
  })

  if (result.isConfirmed) {
    try {
      await axios.patch(`/citas-psicologia/${id}/finalizar`)
      await Swal.fire({
        ...swalBase,
        title: '¡Hecho!',
        text: 'La sesión ha sido marcada como finalizada.',
        icon: 'success',
      })
      await cargarCitas()
    } catch (e) {
      console.error('Error al finalizar:', e)
      await Swal.fire({
        ...swalBase,
        title: 'Error',
        text: e.response?.data?.message || 'No se pudo actualizar el estado de la cita',
        icon: 'error',
      })
    }
  }
}

const rechazarCita = async (id) => {
  const result = await Swal.fire({
    ...swalBase,
    title: '¿Rechazar cita?',
    text: 'La cita se marcará como rechazada y el alumno lo verá en su historial.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, rechazar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#ea580c',
  })

  if (result.isConfirmed) {
    try {
      await axios.patch(`/citas-psicologia/${id}/rechazar`)
      await Swal.fire({
        ...swalBase,
        title: 'Cita rechazada',
        text: 'La cita ha sido marcada como rechazada.',
        icon: 'success',
      })
      await cargarCitas()
    } catch (e) {
      console.error('Error al rechazar:', e)
      await Swal.fire({
        ...swalBase,
        title: 'Error',
        text: e.response?.data?.message || 'No se pudo rechazar la cita',
        icon: 'error',
      })
    }
  }
}

const eliminarCita = async (id) => {
  const result = await Swal.fire({
    ...swalBase,
    title: '¿Eliminar registro?',
    text: 'Esta acción borrará la cita permanentemente. ¿Estás seguro?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc2626',
  })

  if (result.isConfirmed) {
    try {
      await axios.delete(`/citas-psicologia/${id}`)
      await Swal.fire({
        ...swalBase,
        title: 'Eliminada',
        text: 'La cita ha sido eliminada correctamente.',
        icon: 'success',
      })
      await cargarCitas()
    } catch (e) {
      console.error('Error al eliminar:', e)
      await Swal.fire({
        ...swalBase,
        title: 'Error',
        text: e.response?.data?.message || 'No se pudo eliminar la cita',
        icon: 'error',
      })
    }
  }
}

onMounted(() => {
  cargarCitas()
})
</script>

<style scoped>
.psicologia-container {
  background-color: var(--bg-body);
  min-height: calc(100vh - 72px);
  color: var(--text-main);
  transition: background-color 0.25s ease, color 0.25s ease;
}

.main-content {
  padding: 36px 24px 56px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.header-title-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  position: relative;
}

.btn-back-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  background: var(--bg-card);
  color: #3abef9;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  transition: all 0.25s ease;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-back-icon:hover {
  background: #3abef9;
  color: #ffffff;
  border-color: #3abef9;
  transform: translateX(-3px);
  box-shadow: 0 4px 12px rgba(58, 190, 249, 0.25);
}

.header-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  color: #3abef9;
  letter-spacing: 0.12em;
  margin-bottom: 8px;
}

.header-eyebrow .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3abef9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.2);
}

.header-text {
  flex: 1;
  text-align: center;
}

.header-text h1 {
  font-size: 2rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0 0 5px;
  line-height: 1.15;
}

.header-text p {
  color: var(--text-muted);
  margin: 0;
  font-size: 0.94rem;
}

.header-spacer {
  width: 42px;
  flex-shrink: 0;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  gap: 16px;
  color: var(--text-muted);
}

.spinner {
  width: 44px;
  height: 44px;
  border: 4px solid var(--border-color);
  border-top-color: #3abef9;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 28px;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-color);
}

.card-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 15px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #3abef9;
}

.card-header i {
  font-size: 1.35rem;
}

.card-header h2 {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-main);
}

.stats-badge {
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 700;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

th {
  text-align: left;
  padding: 12px;
  background: var(--bg-hover);
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 700;
  border-bottom: 2px solid var(--border-color);
}

td {
  padding: 14px 12px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-main);
  font-size: 0.9rem;
}

tbody tr:hover {
  background: var(--bg-hover);
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar-mini {
  width: 32px;
  height: 32px;
  background: #3abef9;
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.82rem;
  flex-shrink: 0;
}

.dateTime-cell {
  display: flex;
  flex-direction: column;
}

.dateTime-cell span {
  font-weight: 600;
}

.dateTime-cell small {
  color: #3abef9;
  font-weight: 600;
  font-size: 0.76rem;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
}

.status-badge.pendiente {
  background: rgba(234, 88, 12, 0.14);
  color: #ea580c;
}

.status-badge.aceptada {
  background: rgba(2, 132, 199, 0.14);
  color: #0284c7;
}

.status-badge.finalizada,
.status-badge.completada {
  background: rgba(22, 163, 74, 0.14);
  color: #16a34a;
}

.status-badge.rechazada,
.status-badge.cancelada {
  background: rgba(220, 38, 38, 0.14);
  color: #dc2626;
}

.btn-actions-group {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.btn-icon-action {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  transition: transform 0.2s;
}

.btn-icon-action.check {
  color: #16a34a;
}

.btn-icon-action.reject {
  color: #ea580c;
}

.btn-icon-action.delete {
  color: #ef4444;
}

.btn-icon-action:hover {
  transform: scale(1.2);
}

.empty-history {
  text-align: center;
  padding: 48px 20px;
  color: var(--text-muted);
}

.empty-history i {
  font-size: 2.8rem;
  color: var(--text-light);
  margin-bottom: 14px;
}

.empty-history p {
  margin: 0;
}

.empty-history small {
  display: block;
  margin-top: 8px;
  font-size: 0.82rem;
}

@media (max-width: 768px) {
  .main-content {
    padding: 24px 16px 40px;
  }

  .header-title-flex {
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }

  .header-spacer {
    display: none;
  }

  .btn-back-icon {
    position: absolute;
    left: 0;
    top: 0;
  }

  .header-text {
    flex: none;
    width: 100%;
    margin-top: 10px;
  }

  .header-text h1 {
    font-size: 1.5rem;
  }

  .card-header-flex {
    flex-direction: column;
    text-align: center;
  }

  th,
  td {
    padding: 10px 8px;
  }

  .btn-icon-action {
    font-size: 1.05rem;
  }
}

@media (max-width: 600px) {
  .card {
    padding: 20px;
  }

  table,
  thead,
  tbody,
  th,
  td,
  tr {
    display: block;
  }

  thead {
    display: none;
  }

  tr {
    margin-bottom: 14px;
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 10px;
    background: var(--bg-card);
  }

  td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border-color);
    padding: 10px;
    text-align: right;
  }

  td:last-child {
    border-bottom: none;
  }

  td::before {
    content: attr(data-label);
    font-weight: 700;
    color: var(--text-muted);
    font-size: 0.8rem;
    text-align: left;
    margin-right: 12px;
  }

  .btn-actions-group {
    justify-content: flex-end;
  }
}
</style>