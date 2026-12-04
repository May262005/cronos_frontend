<template>
  <div class="asesoria-container">
    <main class="asesoria-main">
      <div class="asesoria-header">
        <button type="button" @click="goBack" class="btn-back-icon" title="Volver al Inicio">
          <i class="fas fa-arrow-left"></i>
        </button>
        <div class="header-text">
          <div class="header-eyebrow">
            <span class="dot"></span> SERVICIOS ACADÉMICOS
          </div>
          <h1>Gestión de Asesorías</h1>
          <p>Agenda nuevas sesiones o consulta tu historial académico</p>
        </div>
        <div class="header-spacer"></div>
      </div>

      <div class="asesoria-grid">
        <!-- Formulario para agendar -->
        <div class="asesoria-card">
          <div class="card-header">
            <i class="fas fa-calendar-plus"></i>
            <h2>Agendar Nueva Cita</h2>
          </div>

          <form @submit.prevent="confirmarAgendamiento">
            <div class="form-group">
              <label for="select-profesor">Profesor *</label>
              <select id="select-profesor" v-model="form.id_profesor" @change="onProfesorChange" required>
                <option value="" disabled>Selecciona un docente...</option>
                <option v-for="profe in profesores" :key="profe.id" :value="profe.id">
                  {{ profe.nombre_mostrar }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="input-tema">Tema o Duda específica *</label>
              <input
                id="input-tema"
                v-model.trim="form.tema_duda"
                type="text"
                placeholder="Ej: Duda sobre el proyecto final"
                required
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="input-fecha">Fecha *</label>
                <input
                  id="input-fecha"
                  v-model="form.fecha_asesoria"
                  type="date"
                  :min="fechaMinima"
                  @change="cargarHorariosDisponibles"
                  required
                />
              </div>

              <div class="form-group">
                <label for="select-hora">Hora *</label>
                <select
                  id="select-hora"
                  v-model="form.hora_asesoria"
                  :disabled="!horariosDisponibles.length || !form.fecha_asesoria"
                  required
                >
                  <option value="" disabled>
                    {{
                      !form.fecha_asesoria
                        ? 'Selecciona fecha primero'
                        : horariosDisponibles.length
                          ? 'Selecciona una hora'
                          : 'Sin horarios disponibles'
                    }}
                  </option>
                  <option v-for="h in horariosDisponibles" :key="h" :value="h">
                    {{ h }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-buttons">
              <button type="submit" class="btn-primary" :disabled="enviando">
                <i :class="enviando ? 'fas fa-spinner fa-spin' : 'fas fa-check'"></i>
                <span>{{ enviando ? 'Procesando...' : 'Confirmar Asesoría' }}</span>
              </button>
              <button type="button" class="btn-secondary" @click="resetForm" :disabled="enviando">
                <i class="fas fa-times"></i>
                <span>Cancelar</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Historial de asesorías -->
        <div class="asesoria-card">
          <div class="card-header">
            <i class="fas fa-history"></i>
            <h2>Mi Historial</h2>
            <span class="historial-count">{{ historial.length }} asesorías</span>
          </div>

          <div class="table-container">
            <div v-if="cargandoHistorial" class="loading-history">
              <i class="fas fa-spinner fa-spin"></i>
              <p>Cargando historial...</p>
            </div>
            <div v-else-if="errorCargando" class="empty-history">
              <i class="fas fa-exclamation-triangle"></i>
              <p>Error al cargar el historial</p>
              <small>{{ errorMensaje }}</small>
            </div>
            <table v-else-if="historial.length > 0" class="historial-table">
              <thead>
                <tr>
                  <th>Profesor</th>
                  <th>Fecha / Hora</th>
                  <th>Tema</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cita in historial" :key="cita.id">
                  <td data-label="Profesor">
                    <div class="date-cell">
                      <span>{{ cita.display_profe || 'Docente' }}</span>
                    </div>
                  </td>
                  <td data-label="Fecha / Hora">
                    <div class="date-cell">
                      <span>{{ formatFecha(cita.fecha_asesoria) }}</span>
                      <small>{{ cita.hora_asesoria }}</small>
                    </div>
                  </td>
                  <td data-label="Tema">{{ cita.tema_duda || 'Sin tema' }}</td>
                  <td data-label="Estado">
                    <span :class="['status-badge', (cita.estado || 'pendiente').toLowerCase()]">
                      {{ getEstadoTexto(cita.estado || 'pendiente') }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-else class="empty-history">
              <i class="fas fa-calendar-check"></i>
              <p>No tienes asesorías registradas aún.</p>
              <small>Completa el formulario para agendar tu primera asesoría</small>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/utils/axios-config'
import Swal from 'sweetalert2'
import '../../assets/styles.css'

const router = useRouter()

const goBack = () => {
  router.push({ name: 'alumno-home' })
}

const idEstudiante = localStorage.getItem('id_rol')

const profesores = ref([])
const horariosDisponibles = ref([])
const historial = ref([])
const enviando = ref(false)
const cargandoHistorial = ref(false)
const errorCargando = ref(false)
const errorMensaje = ref('')

const form = ref({
  id_profesor: '',
  tema_duda: '',
  fecha_asesoria: '',
  hora_asesoria: '',
})

const swalBase = {
  background: 'var(--bg-card)',
  color: 'var(--text-main)',
  confirmButtonColor: '#3ABEF9',
  cancelButtonColor: '#94a3b8',
}

const fechaMinima = computed(() => {
  const hoy = new Date()
  hoy.setDate(hoy.getDate() + 1)
  return hoy.toISOString().split('T')[0]
})

const formatFecha = (fecha) => {
  if (!fecha) return ''
  const partes = String(fecha).split('T')[0].split('-')
  if (partes.length !== 3) return fecha
  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

const getEstadoTexto = (estado) => {
  const estados = {
    pendiente: 'Pendiente',
    aceptada: 'Aceptada',
    rechazada: 'Rechazada',
    completada: 'Completada',
    finalizada: 'Finalizada',
    cancelada: 'Cancelada',
  }
  return estados[estado.toLowerCase()] || estado
}

const resetForm = () => {
  form.value = {
    id_profesor: '',
    tema_duda: '',
    fecha_asesoria: '',
    hora_asesoria: '',
  }
  horariosDisponibles.value = []
}

const onProfesorChange = () => {
  form.value.fecha_asesoria = ''
  form.value.hora_asesoria = ''
  horariosDisponibles.value = []
}

const cargarProfesores = async () => {
  try {
    const res = await axios.get('/profesores')
    profesores.value = (Array.isArray(res.data) ? res.data : []).map((p) => ({
      id: p.id,
      nombre_mostrar: p.usuario
        ? `${p.titulo ? `${p.titulo} ` : ''}${p.usuario.nombre} ${p.usuario.apellido_paterno || ''} ${p.usuario.apellido_materno || ''}`.trim()
        : 'Docente',
    }))
  } catch (error) {
    console.error('Error al cargar profesores:', error)
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error',
      text: 'No se pudieron cargar los profesores',
    })
  }
}

const cargarHistorial = async () => {
  if (!idEstudiante) {
    errorCargando.value = true
    errorMensaje.value = 'No se encontró ID de estudiante'
    return
  }

  cargandoHistorial.value = true
  errorCargando.value = false

  try {
    const res = await axios.get(`/asesorias/estudiante/${idEstudiante}`)
    historial.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.error('Error al cargar historial:', error)
    errorCargando.value = true
    errorMensaje.value = error.response?.data?.message || 'Error al cargar historial'
    historial.value = []

    if (error.response?.status === 401) {
      await Swal.fire({
        ...swalBase,
        icon: 'warning',
        title: 'Sesión expirada',
        text: 'Inicia sesión nuevamente',
      })
      router.push({ name: 'login' })
    }
  } finally {
    cargandoHistorial.value = false
  }
}

const cargarHorariosDisponibles = async () => {
  if (form.value.id_profesor && form.value.fecha_asesoria) {
    try {
      const res = await axios.get('/asesorias/horarios-disponibles', {
        params: {
          id_profesor: form.value.id_profesor,
          fecha: form.value.fecha_asesoria,
        },
      })
      horariosDisponibles.value = Array.isArray(res.data) ? res.data : []
      form.value.hora_asesoria = ''

      if (horariosDisponibles.value.length === 0) {
        await Swal.fire({
          ...swalBase,
          icon: 'info',
          title: 'Sin horarios',
          text: 'No hay horarios disponibles para esta fecha',
        })
      }
    } catch (error) {
      console.error('Error al cargar horarios:', error)
      horariosDisponibles.value = []
    }
  } else {
    horariosDisponibles.value = []
  }
}

const confirmarAgendamiento = async () => {
  if (
    !form.value.id_profesor ||
    !form.value.tema_duda ||
    !form.value.fecha_asesoria ||
    !form.value.hora_asesoria
  ) {
    await Swal.fire({
      ...swalBase,
      icon: 'warning',
      title: 'Campos incompletos',
      text: 'Completa todos los campos',
    })
    return
  }

  if (!idEstudiante) {
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error',
      text: 'No se encontró ID de estudiante',
    })
    return
  }

  const profesorSeleccionado = profesores.value.find((p) => p.id == form.value.id_profesor)

  const result = await Swal.fire({
    ...swalBase,
    title: '¿Confirmar asesoría?',
    html: `
      <div style="text-align: left">
        <p><strong>Profesor:</strong> ${profesorSeleccionado?.nombre_mostrar || 'No especificado'}</p>
        <p><strong>Fecha:</strong> ${formatFecha(form.value.fecha_asesoria)}</p>
        <p><strong>Hora:</strong> ${form.value.hora_asesoria}</p>
        <p><strong>Tema:</strong> ${form.value.tema_duda}</p>
      </div>
    `,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, agendar',
    cancelButtonText: 'Cancelar',
  })

  if (result.isConfirmed) {
    enviando.value = true
    try {
      const payload = {
        id_estudiante: parseInt(idEstudiante, 10),
        id_profesor: parseInt(form.value.id_profesor, 10),
        id_asignatura: null,
        tema_duda: form.value.tema_duda,
        fecha_asesoria: form.value.fecha_asesoria,
        hora_asesoria: `${form.value.hora_asesoria}:00`,
      }

      await axios.post('/asesorias/agendar', payload)

      await Swal.fire({
        ...swalBase,
        title: '¡Éxito!',
        text: 'Asesoría agendada correctamente',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      })

      await cargarHistorial()
      resetForm()
    } catch (error) {
      console.error('Error al agendar:', error)
      const mensajeError = error.response?.data?.message || 'Error al agendar la asesoría'
      await Swal.fire({
        ...swalBase,
        icon: 'error',
        title: 'Error',
        text: mensajeError,
      })
    } finally {
      enviando.value = false
    }
  }
}

onMounted(async () => {
  await Promise.all([cargarProfesores(), cargarHistorial()])
})
</script>

<style scoped>
.asesoria-container,
.asesoria-container *,
.asesoria-container *::before,
.asesoria-container *::after {
  box-sizing: border-box;
}

.asesoria-container {
  min-height: calc(100vh - 72px);
  background: var(--bg-body);
  color: var(--text-main);
  transition: background-color 0.25s ease, color 0.25s ease;
}

.asesoria-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 56px;
}

.asesoria-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  position: relative;
}

.btn-back-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  background: var(--bg-card);
  color: #3ABEF9;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  transition: all 0.25s ease;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-back-icon:hover {
  background: #3ABEF9;
  color: #ffffff;
  border-color: #3ABEF9;
  transform: translateX(-3px);
  box-shadow: 0 4px 12px rgba(58, 190, 249, 0.25);
}

.header-text {
  flex: 1;
  text-align: center;
  min-width: 0;
}

.header-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  color: #3ABEF9;
  letter-spacing: 0.12em;
  margin-bottom: 8px;
}

.header-eyebrow .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.2);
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

.asesoria-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 28px;
  min-width: 0;
  max-width: 100%;
}

.asesoria-card {
  background: var(--bg-card);
  border-radius: 20px;
  box-shadow: var(--shadow-card);
  padding: 28px;
  border: 1px solid var(--border-color);
  min-width: 0;
  max-width: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-color);
}

.card-header i {
  font-size: 1.35rem;
  color: #3ABEF9;
  flex-shrink: 0;
}

.card-header h2 {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-main);
}

.historial-count {
  margin-left: auto;
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 700;
  flex-shrink: 0;
}

.form-group {
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-width: 100%;
}

.form-group label {
  font-weight: 600;
  font-size: 0.85rem;
  margin-bottom: 8px;
  color: var(--text-muted);
}

.form-group select,
.form-group input {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  font-size: 0.9rem;
  background: var(--bg-input);
  color: var(--text-main);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group select:focus,
.form-group input:focus {
  outline: none;
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.14);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  min-width: 0;
  max-width: 100%;
}

.form-buttons {
  display: flex;
  gap: 14px;
  margin-top: 22px;
}

.btn-primary {
  flex: 2;
  background: #3ABEF9;
  color: #ffffff;
  border: none;
  padding: 12px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s, transform 0.15s;
}

.btn-primary:hover:not(:disabled) {
  background: #0284c7;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  flex: 1;
  background: var(--bg-hover);
  color: var(--text-muted);
  border: 1px solid var(--border-color);
  padding: 12px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s;
}

.btn-secondary:hover:not(:disabled) {
  background: var(--border-color);
  color: var(--text-main);
}

.table-container {
  overflow-x: auto;
  max-height: 500px;
  overflow-y: auto;
}

.historial-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.historial-table th {
  text-align: left;
  padding: 12px;
  background: var(--bg-hover);
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 700;
  border-bottom: 2px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 10;
}

.historial-table td {
  padding: 14px 12px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-main);
  font-size: 0.9rem;
}

.historial-table tbody tr:hover {
  background-color: var(--bg-hover);
}

.date-cell {
  display: flex;
  flex-direction: column;
}

.date-cell span {
  font-weight: 600;
}

.date-cell small {
  font-size: 0.76rem;
  color: #3ABEF9;
  font-weight: 600;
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

.status-badge.completada,
.status-badge.finalizada {
  background: rgba(22, 163, 74, 0.14);
  color: #16a34a;
}

.status-badge.rechazada,
.status-badge.cancelada {
  background: rgba(220, 38, 38, 0.14);
  color: #dc2626;
}

.empty-history,
.loading-history {
  text-align: center;
  padding: 48px 20px;
  color: var(--text-muted);
}

.empty-history i,
.loading-history i {
  font-size: 2.8rem;
  margin-bottom: 14px;
  color: var(--text-light);
}

.empty-history p,
.loading-history p {
  margin: 0 0 6px;
}

.empty-history small {
  display: block;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.loading-history i {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .asesoria-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .asesoria-main {
    padding: 24px 16px 40px;
  }
}

@media (max-width: 600px) {
  .asesoria-main {
    padding: 18px 12px 36px;
  }

  .asesoria-header {
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-bottom: 20px;
  }

  .header-spacer {
    display: none;
  }

  .btn-back-icon {
    position: absolute;
    left: 0;
    top: 0;
    width: 36px;
    height: 36px;
  }

  .header-eyebrow {
    font-size: 0.65rem;
  }

  .header-text {
    flex: none;
    width: 100%;
    margin-top: 8px;
  }

  .header-text h1 {
    font-size: 1.35rem;
  }

  .header-text p {
    font-size: 0.82rem;
  }

  .asesoria-card {
    padding: 16px;
    border-radius: 16px;
  }

  .card-header {
    margin-bottom: 16px;
    padding-bottom: 10px;
    gap: 8px;
  }

  .card-header i {
    font-size: 1.1rem;
  }

  .card-header h2 {
    font-size: 1.05rem;
  }

  .historial-count {
    font-size: 0.7rem;
    padding: 3px 9px;
  }

  .form-group {
    margin-bottom: 14px;
  }

  .form-group label {
    font-size: 0.8rem;
    margin-bottom: 6px;
  }

  .form-group select,
  .form-group input {
    padding: 10px 12px;
    font-size: 0.85rem;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .form-buttons {
    flex-direction: column;
    gap: 10px;
    margin-top: 14px;
  }

  .form-buttons button {
    width: 100%;
    padding: 10px 14px;
    font-size: 0.85rem;
  }

  .historial-table thead {
    display: none;
  }

  .historial-table tbody tr {
    display: block;
    margin-bottom: 14px;
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 10px;
    background: var(--bg-card);
  }

  .historial-table td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    text-align: right;
    border-bottom: 1px solid var(--border-color);
  }

  .historial-table td:last-child {
    border-bottom: none;
  }

  .historial-table td::before {
    content: attr(data-label);
    font-weight: 700;
    color: var(--text-muted);
    font-size: 0.8rem;
    text-align: left;
    margin-right: 12px;
  }
}
</style>