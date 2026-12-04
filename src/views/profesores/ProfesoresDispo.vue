<template>
  <div class="perfil-container-full">
    <div v-if="cargandoAccion" class="action-loading">
      <div class="spinner"></div>
      <p>Procesando...</p>
    </div>

    <main class="main-content">
      <!-- HEADER CON BOTÓN REGRESAR -->
      <div class="page-header">
        <div class="header-title-flex">
          <button type="button" @click="goBack" class="btn-back-icon" title="Volver al Inicio">
            <i class="fas fa-arrow-left"></i>
          </button>
          <div class="header-text">
            <div class="header-eyebrow">
              <span class="dot"></span> GESTIÓN DE TIEMPO
            </div>
            <h1>Mi Disponibilidad de Horario</h1>
            <p>Selecciona los bloques de tiempo en los que estás disponible para impartir clases o asesorías.</p>
          </div>
          <div class="header-spacer"></div>
        </div>
      </div>

      <div v-if="cargando" class="loading-container">
        <div class="spinner"></div>
        <p>Cargando información...</p>
      </div>

      <div v-else-if="profesorSeleccionado && horasMostradas.length" class="horario-card">
        <div class="card-header-flex">
          <div class="instr">
            <i class="fas fa-info-circle"></i>
            <span>Haz clic en los cuadros o usa el formulario para marcar horas salteadas por día.</span>
          </div>

          <div class="actions-top">
            <button type="button" @click="abrirModalDia" class="btn-outline-action">
              <i class="fas fa-edit"></i> Editar horas por día
            </button>
            <button type="button" @click="guardarCambios" class="btn-primary-save" :disabled="cargandoAccion">
              <i class="fas fa-save"></i> {{ cargandoAccion ? 'Guardando...' : 'Guardar Cambios' }}
            </button>
          </div>
        </div>

        <!-- Selector de turno -->
        <div class="turno-selector" v-if="turnos.length">
          <label for="turno">Filtrar por turno:</label>
          <select id="turno" v-model="turnoSeleccionado" @change="filtrarHorasPorTurno">
            <option value="">Todas las horas (7:00 - 22:00)</option>
            <option v-for="turno in turnos" :key="turno.id" :value="turno.id">
              {{ turno.nombre }}
            </option>
          </select>
        </div>

        <!-- Selector de estado / color (3 opciones) -->
        <div class="color-selector">
          <div
            v-for="color in colores"
            :key="color.estado"
            class="color-option"
            :class="{ active: color.estado === colorSeleccionado }"
            @click="seleccionarColor(color.estado)"
          >
            <div class="color-circle" :style="{ backgroundColor: color.color }"></div>
            <span>{{ color.nombre }}</span>
          </div>
        </div>

        <div class="tabla-disponibilidad-wrapper">
          <table class="tabla-dispo">
            <thead>
              <tr>
                <th class="hora-col">Hora</th>
                <th v-for="dia in diasSemana" :key="dia.valor">{{ dia.nombre }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="hora in horasMostradas" :key="hora">
                <td class="hora-label">{{ hora }}</td>
                <td
                  v-for="dia in diasSemana"
                  :key="dia.valor"
                  :class="['celda-dispo', getCeldaClase(dia.valor, hora)]"
                  @click="pintarCelda(dia.valor, hora)"
                >
                  <i v-if="estadoCelda(dia.valor, hora) === 'disponible'" class="fas fa-check"></i>
                  <i v-else-if="estadoCelda(dia.valor, hora) === 'no_disponible'" class="fas fa-times"></i>
                  <i v-else-if="estadoCelda(dia.valor, hora) === 'no_trabaja'" class="fas fa-minus"></i>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="btn-group">
          <router-link to="/profesor">
            <button type="button" class="btn-secondary">Regresar</button>
          </router-link>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-content">
          <i class="fas fa-calendar-times"></i>
          <h3>No se pudo cargar la información</h3>
          <p>Por favor, intenta de nuevo más tarde</p>
        </div>
      </div>
    </main>

    <!-- MODAL FORMULARIO CON HORAS SALTEADAS -->
    <div v-if="mostrarModalDia" class="modal-backdrop" @click.self="cerrarModalDia">
      <div class="modal-card">
        <div class="modal-top">
          <div>
            <div class="modal-eyebrow">EDICIÓN RÁPIDA</div>
            <h3>Editar horas por día</h3>
          </div>
          <button type="button" class="btn-close-modal" @click="cerrarModalDia" title="Cerrar">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <form @submit.prevent="aplicarFormularioDia" class="modal-form">
          <div class="form-row-2">
            <div class="form-group">
              <label for="form-dia">Día de la semana *</label>
              <select id="form-dia" v-model="formDia.dia" required>
                <option v-for="dia in diasSemana" :key="dia.valor" :value="dia.valor">
                  {{ dia.nombre }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="form-estado">Estado a asignar *</label>
              <select id="form-estado" v-model="formDia.estado" required>
                <option value="disponible">Disponible</option>
                <option value="no_disponible">No disponible</option>
                <option value="no_trabaja">No trabaja</option>
                <option value="">Limpiar bloque (sin asignar)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <div class="horas-header-bar">
              <label>Horas salteadas ({{ formDia.horasSeleccionadas.length }} seleccionadas) *</label>
              <div class="quick-select-btns">
                <button type="button" class="btn-mini" @click="seleccionarTodasHoras">Todas</button>
                <button type="button" class="btn-mini" @click="limpiarSeleccionHoras">Ninguna</button>
              </div>
            </div>

            <div class="horas-chips-grid">
              <label
                v-for="hora in todasLasHoras"
                :key="hora"
                class="hora-chip"
                :class="{ checked: formDia.horasSeleccionadas.includes(hora) }"
              >
                <input
                  type="checkbox"
                  :value="hora"
                  v-model="formDia.horasSeleccionadas"
                />
                <span>{{ hora }}</span>
              </label>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="cerrarModalDia">Cancelar</button>
            <button type="submit" class="btn-primary">
              <i class="fas fa-check"></i> Aplicar a la tabla
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/utils/axios-config'
import '../../assets/styles.css'
import Swal from 'sweetalert2'

const router = useRouter()

const goBack = () => {
  router.push('/profesor')
}

const swalBase = {
  background: 'var(--bg-card)',
  color: 'var(--text-main)',
  confirmButtonColor: '#3ABEF9',
  cancelButtonColor: '#94a3b8',
  width: '450px',
}

const profesorSeleccionado = ref(null)
const horariosProfesor = ref([])
const nombreProfesor = ref('')
const turnos = ref([])
const turnoSeleccionado = ref('')
const todasLasHoras = ref([])
const horasMostradas = ref([])
const cambiosPendientes = ref(new Set())

const cargando = ref(false)
const cargandoAccion = ref(false)

const diasSemana = [
  { valor: '1', nombre: 'Lunes' },
  { valor: '2', nombre: 'Martes' },
  { valor: '3', nombre: 'Miércoles' },
  { valor: '4', nombre: 'Jueves' },
  { valor: '5', nombre: 'Viernes' },
]

const colores = [
  { nombre: 'Disponible', estado: 'disponible', color: '#3abef9' },
  { nombre: 'No disponible', estado: 'no_disponible', color: '#ef4444' },
  { nombre: 'No trabaja', estado: 'no_trabaja', color: '#94a3b8' },
]

const colorSeleccionado = ref('disponible')

const seleccionarColor = (estado) => {
  colorSeleccionado.value = estado
}

const normalizarHoraCorta = (hora) => String(hora || '').slice(0, 5)
const formatearHoraDto = (hora) => {
  const corta = normalizarHoraCorta(hora)
  return corta.length === 5 ? `${corta}:00` : corta
}

const generarTodasLasHoras = () => {
  const horas = []
  for (let h = 7; h <= 22; h++) {
    horas.push(h.toString().padStart(2, '0') + ':00')
  }
  todasLasHoras.value = horas
  horasMostradas.value = horas
}

const resolverIdProfesorReal = async () => {
  const directo = localStorage.getItem('id_profesor')
  if (directo && !Number.isNaN(Number(directo))) {
    return Number(directo)
  }

  let idUsuario = null
  const token = localStorage.getItem('access_token')
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload?.id_profesor) return Number(payload.id_profesor)
      if (payload?.sub) idUsuario = Number(payload.sub)
    } catch (e) {
      console.warn('No se pudo decodificar el JWT:', e)
    }
  }

  if (!idUsuario && localStorage.getItem('id')) {
    idUsuario = Number(localStorage.getItem('id'))
  }

  if (idUsuario) {
    try {
      const resPorUsuario = await axios.get(`/profesores/usuario/${idUsuario}`)
      if (resPorUsuario.data?.id) {
        localStorage.setItem('id_profesor', String(resPorUsuario.data.id))
        return Number(resPorUsuario.data.id)
      }
    } catch {
      // Si no existe esa ruta, intentamos buscar en el listado de profesores
    }

    try {
      const resLista = await axios.get('/profesores')
      const lista = Array.isArray(resLista.data) ? resLista.data : []
      const encontrado = lista.find(
        (p) => Number(p.id_usuario ?? p.usuario?.id) === idUsuario
      )
      if (encontrado?.id) {
        localStorage.setItem('id_profesor', String(encontrado.id))
        return Number(encontrado.id)
      }
    } catch (e) {
      console.warn('No se pudo resolver id_profesor desde /profesores:', e.response?.status || e.message)
    }
  }

  const fallbackRol = localStorage.getItem('id_rol')
  return fallbackRol && !Number.isNaN(Number(fallbackRol)) ? Number(fallbackRol) : null
}

/* ============ FORMULARIO MODAL CON HORAS SALTEADAS ============ */
const mostrarModalDia = ref(false)
const formDia = ref({
  dia: '1',
  estado: 'disponible',
  horasSeleccionadas: [],
})

const abrirModalDia = () => {
  formDia.value = {
    dia: diasSemana[0].valor,
    estado: colorSeleccionado.value || 'disponible',
    horasSeleccionadas: [],
  }
  mostrarModalDia.value = true
}

const cerrarModalDia = () => {
  mostrarModalDia.value = false
}

const seleccionarTodasHoras = () => {
  formDia.value.horasSeleccionadas = [...todasLasHoras.value]
}

const limpiarSeleccionHoras = () => {
  formDia.value.horasSeleccionadas = []
}

const aplicarFormularioDia = async () => {
  if (!formDia.value.horasSeleccionadas.length) {
    await Swal.fire({
      ...swalBase,
      icon: 'warning',
      title: 'Selecciona al menos una hora',
      text: 'Marca una o varias horas salteadas para aplicarlas al día elegido.',
    })
    return
  }

  const diaStr = String(formDia.value.dia)
  const estadoDestino = formDia.value.estado

  formDia.value.horasSeleccionadas.forEach((hora) => {
    const index = horariosProfesor.value.findIndex(
      (h) => h.dia === diaStr && h.hora === hora
    )

    if (!estadoDestino) {
      if (index !== -1) {
        horariosProfesor.value.splice(index, 1)
        marcarCambio(diaStr, hora)
      }
    } else if (index !== -1) {
      horariosProfesor.value[index].estado = estadoDestino
      horariosProfesor.value[index].disponible = estadoDestino === 'disponible'
      marcarCambio(diaStr, hora)
    } else {
      horariosProfesor.value.push({
        dia: diaStr,
        hora,
        estado: estadoDestino,
        disponible: estadoDestino === 'disponible',
        id_profesor: Number(profesorSeleccionado.value),
      })
      marcarCambio(diaStr, hora)
    }
  })

  cerrarModalDia()
}

const getCeldaClase = (dia, hora) => {
  const estado = estadoCelda(dia, hora)
  if (estado === 'disponible') return 'disponible'
  if (estado === 'no_disponible') return 'no_disponible'
  if (estado === 'no_trabaja') return 'no_trabaja'
  return ''
}

const cargarTurnos = async () => {
  try {
    const res = await axios.get('/turnos')
    turnos.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.warn('No se pudieron cargar turnos:', error.response?.status || error.message)
    turnos.value = []
  }
}

const filtrarHorasPorTurno = () => {
  if (!turnoSeleccionado.value) {
    horasMostradas.value = [...todasLasHoras.value]
    return
  }

  const turno = turnos.value.find((t) => t.id === turnoSeleccionado.value)
  if (!turno) {
    horasMostradas.value = [...todasLasHoras.value]
    return
  }

  const horaInicioRaw = turno.horaInicio || turno.hora_inicio
  const horaFinRaw = turno.horaFin || turno.hora_fin

  if (!horaInicioRaw || !horaFinRaw) {
    horasMostradas.value = [...todasLasHoras.value]
    return
  }

  const horaInicio = parseInt(horaInicioRaw.split(':')[0], 10)
  const horaFin = parseInt(horaFinRaw.split(':')[0], 10)

  const horasFiltradas = []
  for (let h = horaInicio; h <= horaFin; h++) {
    horasFiltradas.push(h.toString().padStart(2, '0') + ':00')
  }
  horasMostradas.value = horasFiltradas
}

const resolverEstadoDesdeBackend = (h) => {
  if (h.estado === 'no_trabaja' || h.estado === 'no-trabaja') return 'no_trabaja'
  if (h.estado === 'no_disponible' || h.estado === 'no-disponible') return 'no_disponible'
  if (h.estado === 'disponible') return 'disponible'
  return h.disponible ? 'disponible' : 'no_disponible'
}

const cargarHorarioProfesor = async () => {
  try {
    const res = await axios.get(`/horario-profesor/profesor/${profesorSeleccionado.value}`)
    const lista = Array.isArray(res.data) ? res.data : []

    horariosProfesor.value = lista.map((h) => {
      const estado = resolverEstadoDesdeBackend(h)
      return {
        id: h.id,
        dia: String(h.dia),
        hora: normalizarHoraCorta(h.hora),
        estado,
        disponible: estado === 'disponible',
        id_profesor: h.id_profesor || Number(profesorSeleccionado.value),
      }
    })
  } catch (error) {
    if (error.response?.status === 404) {
      horariosProfesor.value = []
      return
    }
    throw error
  }
}

const cargarDatosProfesor = async () => {
  cargando.value = true
  generarTodasLasHoras()

  const idResuelto = await resolverIdProfesorReal()
  profesorSeleccionado.value = idResuelto

  if (!idResuelto) {
    cargando.value = false
    console.warn('No se pudo determinar el ID del profesor')
    return
  }

  try {
    const resProf = await axios.get(`/profesores/${idResuelto}`)
    const prof = resProf.data
    nombreProfesor.value = `${prof.usuario?.nombre || ''} ${prof.usuario?.apellido_paterno || ''}`.trim()
  } catch (error) {
    console.warn('No se pudo cargar perfil del profesor:', error.response?.status || error.message)
  }

  try {
    await Promise.all([cargarTurnos(), cargarHorarioProfesor()])
  } catch (error) {
    console.error('Error al cargar horario del profesor:', error)
    if (error.response?.status === 401) {
      await Swal.fire({
        ...swalBase,
        icon: 'warning',
        title: 'Sesión expirada',
        text: 'Tu sesión no está autorizada o expiró. Inicia sesión nuevamente.',
      })
      router.push('/login')
    } else {
      await Swal.fire({
        ...swalBase,
        icon: 'error',
        title: 'Error',
        text: 'No se pudo cargar la disponibilidad del profesor',
        iconColor: '#E54848',
      })
    }
  } finally {
    cargando.value = false
  }
}

const marcarCambio = (dia, hora) => {
  const clave = `${dia}-${hora}`
  cambiosPendientes.value.add(clave)
}

const pintarCelda = (dia, hora) => {
  const index = horariosProfesor.value.findIndex(
    (h) => h.dia === String(dia) && h.hora === hora
  )

  if (index !== -1) {
    const celda = horariosProfesor.value[index]

    if (celda.estado === colorSeleccionado.value) {
      horariosProfesor.value.splice(index, 1)
      marcarCambio(dia, hora)
      return
    }

    celda.estado = colorSeleccionado.value
    celda.disponible = colorSeleccionado.value === 'disponible'
    marcarCambio(dia, hora)
    return
  }

  horariosProfesor.value.push({
    dia: String(dia),
    hora,
    estado: colorSeleccionado.value,
    disponible: colorSeleccionado.value === 'disponible',
    id_profesor: Number(profesorSeleccionado.value),
  })
  marcarCambio(dia, hora)
}

const estadoCelda = (dia, hora) => {
  const registro = horariosProfesor.value.find((h) => h.dia === String(dia) && h.hora === hora)
  return registro ? registro.estado : ''
}

const guardarCambios = async () => {
  if (cambiosPendientes.value.size === 0) {
    await Swal.fire({
      ...swalBase,
      icon: 'info',
      title: 'Sin cambios',
      text: 'No hay modificaciones para guardar',
    })
    return
  }

  cargandoAccion.value = true
  try {
    const idProf = Number(profesorSeleccionado.value)
    const horariosPayload = horariosProfesor.value.map((h) => ({
      id_profesor: idProf,
      dia: String(h.dia),
      hora: formatearHoraDto(h.hora),
      disponible: h.estado === 'disponible',
    }))

    const res = await axios.post('/horario-profesor/masivo', {
      id_profesor: idProf,
      horarios: horariosPayload,
    })

    const listaActualizada = Array.isArray(res.data) ? res.data : []
    horariosProfesor.value = listaActualizada.map((h) => {
      const estado = resolverEstadoDesdeBackend(h)
      return {
        id: h.id,
        dia: String(h.dia),
        hora: normalizarHoraCorta(h.hora),
        estado,
        disponible: estado === 'disponible',
        id_profesor: h.id_profesor || idProf,
      }
    })

    cambiosPendientes.value.clear()
    cargandoAccion.value = false

    await Swal.fire({
      ...swalBase,
      icon: 'success',
      title: '¡Guardado!',
      text: 'Tu disponibilidad ha sido actualizada correctamente',
      showConfirmButton: false,
      timer: 2000,
      iconColor: '#3ABEF9',
    })
  } catch (error) {
    cargandoAccion.value = false
    console.error('Error al guardar cambios:', error.response?.data || error)
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error',
      text: Array.isArray(error.response?.data?.message)
        ? error.response.data.message.join(', ')
        : 'No se pudo guardar la disponibilidad',
      iconColor: '#E54848',
    })
  } finally {
    cargandoAccion.value = false
  }
}

onMounted(cargarDatosProfesor)
</script>

<style scoped>
.perfil-container-full {
  background-color: var(--bg-body);
  color: var(--text-main);
  min-height: calc(100vh - 72px);
  width: 100%;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 56px;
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
  margin: 0 0 6px;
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

.horario-card {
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
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 15px;
}

.instr {
  color: var(--text-muted);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.instr i {
  color: #3abef9;
}

.actions-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-outline-action {
  background: var(--bg-hover);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.86rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-outline-action:hover {
  border-color: #3abef9;
  color: #3abef9;
}

.turno-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.turno-selector label {
  font-weight: 600;
  color: var(--text-main);
  font-size: 0.9rem;
}

.turno-selector select {
  padding: 9px 15px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-input);
  color: var(--text-main);
  font-size: 0.9rem;
  cursor: pointer;
  outline: none;
}

.turno-selector select:focus {
  border-color: #3abef9;
}

.color-selector {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  margin-bottom: 28px;
  flex-wrap: wrap;
}

.color-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s;
  padding: 10px 18px;
  border-radius: 14px;
  border: 1px solid transparent;
}

.color-option:hover {
  background: var(--bg-hover);
}

.color-option.active {
  background: rgba(58, 190, 249, 0.12);
  border-color: rgba(58, 190, 249, 0.35);
}

.color-circle {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  margin-bottom: 8px;
  transition: all 0.2s;
  border: 2px solid var(--bg-card);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
}

.color-option.active .color-circle {
  transform: scale(1.08);
}

.color-option span {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-main);
}

.tabla-disponibilidad-wrapper {
  overflow-x: auto;
  margin-bottom: 24px;
}

.tabla-dispo {
  width: 100%;
  border-collapse: separate;
  border-spacing: 5px;
  min-width: 520px;
}

.tabla-dispo th {
  background: var(--bg-hover);
  color: var(--text-muted);
  padding: 12px;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  border: 1px solid var(--border-color);
}

.hora-label {
  background: var(--bg-hover);
  color: var(--text-main);
  font-weight: 700;
  font-size: 0.82rem;
  text-align: center;
  padding: 10px;
  border-radius: 10px;
  width: 96px;
  border: 1px solid var(--border-color);
}

.celda-dispo {
  height: 44px;
  background: var(--bg-input);
  border: 2px dashed var(--border-color);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.18s ease;
  text-align: center;
  color: var(--text-muted);
}

.celda-dispo:hover {
  border-color: #3abef9;
  background: var(--bg-hover);
}

.celda-dispo.disponible {
  background: rgba(58, 190, 249, 0.2) !important;
  border-style: solid;
  border-color: #3abef9;
  color: #0284c7;
}

.celda-dispo.no_disponible {
  background: rgba(239, 68, 68, 0.18) !important;
  border-style: solid;
  border-color: #ef4444;
  color: #dc2626;
}

.celda-dispo.no_trabaja {
  background: var(--bg-hover) !important;
  border-style: solid;
  border-color: #94a3b8;
  color: var(--text-muted);
}

.celda-dispo i {
  font-size: 0.95rem;
}

.btn-group {
  display: flex;
  justify-content: flex-start;
  gap: 15px;
  margin-top: 16px;
  padding-top: 18px;
  border-top: 1px solid var(--border-color);
}

.btn-primary-save {
  background: var(--text-main);
  color: var(--bg-card);
  border: none;
  padding: 10px 22px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  transition: 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-primary-save:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.btn-primary-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #3abef9;
  color: #ffffff;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  transition: 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-primary:hover:not(:disabled) {
  background: #0284c7;
}

.btn-secondary {
  background: var(--bg-hover);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  transition: 0.2s;
}

.btn-secondary:hover {
  border-color: #3abef9;
}

/* Modal y chips de horas salteadas */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  z-index: 9998;
}

.modal-card {
  background: var(--bg-card);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  width: 100%;
  max-width: 540px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
  box-shadow: var(--shadow-card);
}

.modal-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-color);
}

.modal-eyebrow {
  font-size: 0.68rem;
  font-weight: 700;
  color: #3abef9;
  letter-spacing: 0.12em;
  margin-bottom: 4px;
}

.modal-top h3 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
}

.btn-close-modal {
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-close-modal:hover {
  color: var(--text-main);
  border-color: #3abef9;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-main);
}

.form-group select {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-input);
  color: var(--text-main);
  font-size: 0.88rem;
  outline: none;
}

.form-group select:focus {
  border-color: #3abef9;
}

.horas-header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-select-btns {
  display: flex;
  gap: 6px;
}

.btn-mini {
  background: var(--bg-hover);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-mini:hover {
  border-color: #3abef9;
  color: #3abef9;
}

.horas-chips-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.hora-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 6px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-input);
  color: var(--text-main);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}

.hora-chip input[type='checkbox'] {
  accent-color: #3abef9;
  cursor: pointer;
}

.hora-chip.checked {
  background: rgba(58, 190, 249, 0.18);
  border-color: #3abef9;
  color: #0284c7;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px solid var(--border-color);
}

.loading-container {
  text-align: center;
  padding: 50px;
  color: var(--text-muted);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: #3abef9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.action-loading {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--bg-card);
  color: var(--text-main);
  padding: 28px 34px;
  border-radius: 20px;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-color);
  text-align: center;
  z-index: 9999;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: var(--bg-card);
  border-radius: 20px;
  border: 1px solid var(--border-color);
}

.empty-content i {
  font-size: 3.5rem;
  color: var(--text-light);
  margin-bottom: 18px;
}

.empty-content h3 {
  color: var(--text-main);
  margin-bottom: 8px;
}

.empty-content p {
  color: var(--text-muted);
  margin: 0;
}

@media (max-width: 768px) {
  .main-content {
    padding: 24px 14px 40px;
  }

  .horario-card {
    padding: 18px;
  }

  .actions-top {
    width: 100%;
  }

  .actions-top button {
    flex: 1;
    justify-content: center;
  }

  .color-selector {
    gap: 12px;
  }

  .color-option {
    padding: 8px 12px;
  }

  .color-circle {
    width: 34px;
    height: 34px;
  }

  .tabla-dispo th,
  .tabla-dispo td {
    padding: 8px 4px;
    font-size: 0.75rem;
  }

  .hora-col,
  .hora-label {
    width: 70px;
    font-size: 0.72rem;
  }

  .turno-selector {
    flex-direction: column;
    align-items: flex-start;
  }

  .form-row-2 {
    grid-template-columns: 1fr;
  }

  .horas-chips-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .btn-group {
    flex-direction: column;
  }

  .btn-group a,
  .btn-group button {
    width: 100%;
  }

  .card-header-flex {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 600px) {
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

  .horas-chips-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>