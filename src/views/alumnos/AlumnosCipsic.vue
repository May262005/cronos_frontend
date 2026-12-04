<template>
  <div class="psicologia-container">
    <main class="psicologia-main">
      <div class="psicologia-header">
        <button type="button" @click="goBack" class="btn-back-icon" title="Volver al Inicio">
          <i class="fas fa-arrow-left"></i>
        </button>
        <div class="header-text">
          <div class="header-eyebrow">
            <span class="dot"></span> BIENESTAR ESTUDIANTIL
          </div>
          <h1>Atención Psicológica</h1>
          <p>Un espacio seguro para tu bienestar emocional. Sesiones de 60 minutos.</p>
        </div>
        <div class="header-spacer"></div>
      </div>

      <div class="psicologia-grid">
        <div class="psicologia-card">
          <div class="card-header">
            <i class="fas fa-heart"></i>
            <h2>Agendar Cita</h2>
          </div>

          <form @submit.prevent="confirmarCita">
            <div class="form-group">
              <label for="select-psicologo">Especialista *</label>
              <select
                id="select-psicologo"
                v-model="form.id_profesor"
                @change="onPsicologoChange"
                required
              >
                <option value="" disabled>Selecciona un psicólogo(a)</option>
                <option v-for="psi in psicologos" :key="psi.id" :value="psi.id">
                  {{ psi.titulo ? `${psi.titulo} ` : '' }}{{ psi.usuario?.nombre }} {{ psi.usuario?.apellido_paterno }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="textarea-motivo">Motivo de consulta (Confidencial)</label>
              <textarea
                id="textarea-motivo"
                v-model.trim="form.motivo_consulta"
                placeholder="¿En qué podemos apoyarte hoy?"
                rows="3"
              ></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="input-fecha-cita">Fecha sugerida *</label>
                <input
                  id="input-fecha-cita"
                  v-model="form.fecha_cita"
                  type="date"
                  :min="fechaMinima"
                  @change="cargarHorariosDisponibles"
                  required
                />
              </div>

              <div class="form-group">
                <label for="select-hora-cita">Hora disponible *</label>
                <select
                  id="select-hora-cita"
                  v-model="form.hora_cita"
                  :disabled="!form.id_profesor || !form.fecha_cita || cargandoHorarios || !horariosDisponibles.length"
                  required
                >
                  <option value="" disabled>
                    {{
                      !form.id_profesor
                        ? 'Selecciona especialista'
                        : !form.fecha_cita
                          ? 'Selecciona fecha primero'
                          : cargandoHorarios
                            ? 'Cargando horarios...'
                            : horariosDisponibles.length
                              ? 'Elegir horario'
                              : 'Sin horarios disponibles'
                    }}
                  </option>
                  <option v-for="h in horariosDisponibles" :key="h" :value="h">
                    {{ h }} - {{ calcularHoraFin(h) }}
                  </option>
                </select>
              </div>
            </div>

            <div class="info-alert">
              <i class="fas fa-clock"></i>
              <span>Reserva bloqueada por 1 hora académica.</span>
            </div>

            <div class="form-buttons">
              <button type="submit" class="btn-primary" :disabled="enviando">
                <i :class="enviando ? 'fas fa-spinner fa-spin' : 'fas fa-check'"></i>
                <span>{{ enviando ? 'Agendando...' : 'Confirmar Cita' }}</span>
              </button>
              <button type="button" class="btn-secondary" @click="resetForm" :disabled="enviando">
                <i class="fas fa-times"></i>
                <span>Cancelar</span>
              </button>
            </div>
          </form>
        </div>

        <div class="psicologia-card">
          <div class="card-header">
            <i class="fas fa-clipboard-list"></i>
            <h2>Mis Citas Previas</h2>
            <span class="historial-count">{{ historialCitas.length }} citas</span>
          </div>

          <div class="table-container">
            <div v-if="cargandoHistorial" class="loading-history">
              <i class="fas fa-spinner fa-spin"></i>
              <p>Cargando historial...</p>
            </div>
            <table v-else-if="historialCitas.length > 0" class="historial-table">
              <thead>
                <tr>
                  <th>Psicólogo(a)</th>
                  <th>Fecha / Hora</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cita in historialCitas" :key="cita.id">
                  <td data-label="Psicólogo(a)">
                    <div class="date-cell">
                      <span>{{ obtenerNombrePsicologo(cita) }}</span>
                    </div>
                  </td>
                  <td data-label="Fecha / Hora">
                    <div class="date-cell">
                      <span>{{ formatFecha(cita.fecha_cita) }}</span>
                      <small>{{ cita.hora_cita }}</small>
                    </div>
                  </td>
                  <td data-label="Motivo">{{ cita.motivo_consulta || 'No especificado' }}</td>
                  <td data-label="Estado">
                    <span :class="['status-badge', normalizarEstado(cita.estado)]">
                      {{ getEstadoTexto(cita.estado) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-else class="empty-history">
              <i class="fas fa-calendar-check"></i>
              <p>No tienes citas registradas recientemente.</p>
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
const goBack = () => router.push({ name: 'alumno-home' })

const idEstudiante = localStorage.getItem('id_rol')

const psicologos = ref([])
const historialCitas = ref([])
const enviando = ref(false)
const cargandoHistorial = ref(false)
const cargandoHorarios = ref(false)
const horariosDisponibles = ref([])

const form = ref({
  id_profesor: '',
  motivo_consulta: '',
  fecha_cita: '',
  hora_cita: '',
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

const calcularHoraFin = (h) => {
  if (!h) return ''
  const [hora, min] = h.split(':')
  const siguienteHora = String((parseInt(hora, 10) + 1) % 24).padStart(2, '0')
  return `${siguienteHora}:${min}`
}

const formatFecha = (fecha) => {
  if (!fecha) return ''
  const fechaObj = new Date(fecha)
  if (!isNaN(fechaObj.getTime())) {
    return fechaObj.toLocaleDateString('es-MX')
  }
  return fecha
}

const obtenerNombrePsicologo = (cita) => {
  if (cita.display_psicologo) return cita.display_psicologo
  const u = cita.profesor?.usuario
  if (u) {
    const nombreCompleto = `${u.nombre || ''} ${u.apellido_paterno || ''} ${u.apellido_materno || ''}`.trim()
    if (nombreCompleto) return nombreCompleto
  }
  return 'Especialista'
}

const normalizarEstado = (estado) => {
  const limpio = String(estado || 'pendiente').trim().toLowerCase()
  if (limpio === 'completada') return 'finalizada'
  if (limpio === 'cancelada') return 'rechazada'
  return limpio
}

const getEstadoTexto = (estado) => {
  const normalizado = normalizarEstado(estado)
  const estados = {
    pendiente: 'Pendiente',
    aceptada: 'Aceptada',
    rechazada: 'Rechazada',
    finalizada: 'Finalizada',
  }
  return estados[normalizado] || normalizado
}

const resetForm = () => {
  form.value = {
    id_profesor: '',
    motivo_consulta: '',
    fecha_cita: '',
    hora_cita: '',
  }
  horariosDisponibles.value = []
}

const onPsicologoChange = async () => {
  form.value.hora_cita = ''
  if (form.value.id_profesor && form.value.fecha_cita) {
    await cargarHorariosDisponibles()
  } else {
    horariosDisponibles.value = []
  }
}

const cargarHorariosDisponibles = async () => {
  form.value.hora_cita = ''

  if (!form.value.id_profesor || !form.value.fecha_cita) {
    horariosDisponibles.value = []
    return
  }

  cargandoHorarios.value = true
  try {
    const res = await axios.get('/citas-psicologia/horarios-disponibles', {
      params: {
        id_profesor: parseInt(form.value.id_profesor, 10),
        fecha: form.value.fecha_cita,
      },
    })
    horariosDisponibles.value = Array.isArray(res.data) ? res.data : []

    if (horariosDisponibles.value.length === 0) {
      await Swal.fire({
        ...swalBase,
        icon: 'info',
        title: 'Sin horarios',
        text: 'No hay horarios disponibles para este especialista en la fecha seleccionada',
      })
    }
  } catch (error) {
    console.error('Error cargando horarios disponibles:', error)
    horariosDisponibles.value = []
  } finally {
    cargandoHorarios.value = false
  }
}

const cargarPsicologos = async () => {
  try {
    const res = await axios.get('/profesores/psicologos')
    psicologos.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.error('Error cargando psicólogos:', error)
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error',
      text: 'No se pudieron cargar los psicólogos',
    })
  }
}

const cargarHistorialCitas = async () => {
  cargandoHistorial.value = true
  try {
    const res = await axios.get('/citas-psicologia/mis-citas')
    historialCitas.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.error('Error historial:', error)
    historialCitas.value = []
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

const confirmarCita = async () => {
  if (!form.value.id_profesor || !form.value.fecha_cita || !form.value.hora_cita) {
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

  const result = await Swal.fire({
    ...swalBase,
    title: '¿Confirmar cita?',
    text: `Se reservará el espacio el día ${form.value.fecha_cita} a las ${form.value.hora_cita}`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, agendar',
    cancelButtonText: 'Cancelar',
  })

  if (result.isConfirmed) {
    enviando.value = true
    try {
      const fechaHora = `${form.value.fecha_cita}T${form.value.hora_cita}:00`
      const payload = {
        id_estudiante: parseInt(idEstudiante, 10),
        id_profesor: parseInt(form.value.id_profesor, 10),
        fecha_cita: fechaHora,
        hora_cita: form.value.hora_cita,
        motivo_consulta: form.value.motivo_consulta || 'Sin motivo especificado',
      }

      await axios.post('/citas-psicologia', payload)

      await Swal.fire({
        ...swalBase,
        title: '¡Listo!',
        text: 'Tu cita ha sido agendada con éxito.',
        icon: 'success',
      })

      resetForm()
      await cargarHistorialCitas()
    } catch (error) {
      console.error('Error al agendar:', error)
      const rawMsg = error.response?.data?.message
      const msg = Array.isArray(rawMsg)
        ? rawMsg.join(', ')
        : rawMsg || 'Error interno del servidor al procesar la cita.'
      await Swal.fire({
        ...swalBase,
        icon: 'error',
        title: 'Error',
        text: msg,
      })
    } finally {
      enviando.value = false
    }
  }
}

onMounted(() => {
  cargarPsicologos()
  cargarHistorialCitas()
})
</script>

<style scoped>
.psicologia-container {
  min-height: calc(100vh - 72px);
  background: var(--bg-body);
  transition: background-color 0.25s ease;
}

.psicologia-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 56px;
}

.psicologia-header {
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

.psicologia-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 28px;
}

.psicologia-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 28px;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-color);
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
  font-size: 1.4rem;
  color: #3ABEF9;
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
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
}

.form-group {
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  font-size: 0.85rem;
  margin-bottom: 8px;
  color: var(--text-muted);
}

.form-group select,
.form-group input,
.form-group textarea {
  padding: 12px 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  font-size: 0.9rem;
  background: var(--bg-input);
  color: var(--text-main);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group select:focus,
.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.14);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.info-alert {
  background: rgba(58, 190, 249, 0.12);
  border-left: 4px solid #3ABEF9;
  padding: 12px 14px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 18px 0 22px;
  font-size: 0.85rem;
  color: var(--text-main);
}

.info-alert i {
  color: #3ABEF9;
}

.form-buttons {
  display: flex;
  gap: 14px;
  margin-top: 8px;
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
  transition: background-color 0.2s, transform 0.15s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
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

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.7rem;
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

.status-badge.finalizada {
  background: rgba(22, 163, 74, 0.14);
  color: #16a34a;
}

.status-badge.rechazada,
.status-badge.cancelada {
  background: rgba(220, 38, 38, 0.14);
  color: #dc2626;
}

.historial-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.historial-table th {
  text-align: left;
  padding: 12px;
  background: var(--bg-hover);
  color: var(--text-muted);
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
  font-size: 0.74rem;
  color: #3ABEF9;
  font-weight: 600;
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
  margin: 0;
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
  .psicologia-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .psicologia-main {
    padding: 24px 16px 40px;
  }
}

@media (max-width: 600px) {
  .psicologia-header {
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
    margin-top: 8px;
  }

  .header-text h1 {
    font-size: 1.5rem;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .form-buttons {
    flex-direction: column;
  }

  .form-buttons button {
    width: 100%;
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
    padding: 8px 12px;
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
    text-align: left;
    margin-right: 15px;
  }
}
</style>