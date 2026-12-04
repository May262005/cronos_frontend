<template>
  <div class="alumno-page">
    <main class="alumno-main">
      <!-- HERO / ENCABEZADO -->
      <section class="hero-banner">
        <div class="header-section">
          <div class="header-eyebrow">
            <span class="dot"></span> PORTAL ESTUDIANTIL
          </div>
          <h1>Mi Horario</h1>
          <p>Consulta tu horario de clases y accede a servicios académicos</p>

          <div class="hero-chips">
            <span class="hero-chip">
              <i class="fas fa-university"></i> {{ nombreEscuela }}
            </span>
            <span class="hero-chip">
              <i class="fas fa-calendar-alt"></i> {{ periodoCuatrimestral }}
            </span>
            <span class="hero-chip accent">
              <i class="fas fa-layer-group"></i> {{ divisionUniforme }}
            </span>
            <span class="hero-chip clock-chip" title="Fecha y hora actual">
              <i class="far fa-clock"></i>
              <span>{{ fechaActualTexto }} · {{ horaActualTexto }}</span>
            </span>
          </div>
        </div>
      </section>

      <!-- ACCESOS DIRECTOS -->
      <div class="accesos-directos">
        <router-link to="/alumno/agendar-asesoria" class="btn-acceso-card">
          <div class="acceso-icon-wrap">
            <i class="fas fa-chalkboard-teacher"></i>
          </div>
          <div class="acceso-texto">
            <span class="acceso-titulo">Agendar Asesoría</span>
            <small class="acceso-sub">Resuelve dudas con tus docentes</small>
          </div>
          <i class="fas fa-chevron-right acceso-arrow"></i>
        </router-link>

        <router-link to="/alumno/agendar-psicologia" class="btn-acceso-card">
          <div class="acceso-icon-wrap">
            <i class="fas fa-brain"></i>
          </div>
          <div class="acceso-texto">
            <span class="acceso-titulo">Cita Psicología</span>
            <small class="acceso-sub">Apoyo emocional confidencial</small>
          </div>
          <i class="fas fa-chevron-right acceso-arrow"></i>
        </router-link>
      </div>

      <!-- LOADING -->
      <div v-if="isLoading" class="empty-state-container">
        <div class="empty-card">
          <div class="spinner"></div>
          <h3>Cargando tu portal...</h3>
          <p class="text-muted">Verificando grupo y disponibilidad de horario.</p>
        </div>
      </div>

      <!-- ERROR -->
      <div v-else-if="error" class="empty-state-container">
        <div class="empty-card error-card">
          <div class="empty-icon-badge error">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <h3>Error al cargar</h3>
          <p>{{ error }}</p>
          <button @click="cargarHorario" class="btn-primary">
            <i class="fas fa-redo"></i>
            <span>Reintentar</span>
          </button>
        </div>
      </div>

      <!-- SIN GRUPO ASIGNADO -->
      <div v-else-if="!grupoAlumno" class="empty-state-container">
        <div class="empty-card">
          <div class="empty-icon-badge">
            <i class="fas fa-users-slash"></i>
          </div>
          <h3>Sin grupo asignado</h3>
          <p>No tienes un grupo asignado actualmente.</p>
          <p class="text-muted">Por favor, contacta con el departamento de control escolar.</p>
          <button @click="cargarHorario" class="btn-secondary-outline">
            <i class="fas fa-sync-alt"></i>
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      <!-- HORARIO NO PUBLICADO -->
      <div v-else-if="!horarioPublicado" class="empty-state-container">
        <div class="empty-card">
          <div class="empty-icon-badge">
            <i class="fas fa-calendar-check"></i>
          </div>
          <h3>Horario no disponible</h3>
          <p>Tu horario aún no ha sido publicado por coordinación.</p>
          <p class="text-muted">Mientras tanto, puedes agendar una asesoría o cita psicológica.</p>
          <button @click="cargarHorario" class="btn-secondary-outline">
            <i class="fas fa-sync-alt"></i>
            <span>Comprobar de nuevo</span>
          </button>
        </div>
      </div>

      <!-- HORARIO PUBLICADO -->
      <div v-else-if="horarioPublicado && horarioData" class="horario-card">
        <div class="horario-header">
          <div class="horario-info">
            <p class="school-info">
              <b>{{ nombreEscuela }}</b> | Período: <b>{{ periodoCuatrimestral }}</b>
            </p>
            <h2 class="horario-title">Grupo: {{ horarioData.nombre }}</h2>
            <div class="meta-info">
              <p class="tutor-badge">Tutor: <b>{{ horarioData.tutor }}</b></p>
              <span class="division-badge">{{ divisionUniforme }}</span>
            </div>
          </div>

          <div class="horario-actions">
            <button
              @click="generarImagenHorario"
              class="btn-img-action"
              :disabled="generandoImagen || generandoPdf"
              title="Descargar horario como imagen PNG"
            >
              <i :class="generandoImagen ? 'fas fa-spinner fa-spin' : 'fas fa-image'"></i>
              <span>{{ generandoImagen ? 'Guardando...' : 'PNG' }}</span>
            </button>

            <button
              @click="generarPDFIndividual"
              class="btn-pdf-action"
              :disabled="generandoPdf || generandoImagen"
              title="Descargar horario en PDF"
            >
              <i :class="generandoPdf ? 'fas fa-spinner fa-spin' : 'fas fa-file-pdf'"></i>
              <span>{{ generandoPdf ? 'Generando...' : 'PDF' }}</span>
            </button>
          </div>
        </div>

        <div class="leyenda-colores-container">
          <h4 class="leyenda-label">Materias:</h4>
          <div class="leyenda-flex">
            <div v-for="leyendaItem in leyendaMaterias" :key="leyendaItem.nombre" class="leyenda-pill">
              <span class="color-dot" :style="{ backgroundColor: leyendaItem.color || '#3ABEF9' }"></span>
              <span class="pill-text">{{ leyendaItem.nombre }}</span>
            </div>
          </div>
        </div>

        <!-- SELECTOR DE DÍA PARA MÓVIL -->
        <div class="mobile-view-controls">
          <div class="day-tabs" role="tablist" aria-label="Seleccionar día de clases">
            <button
              v-for="dia in dias"
              :key="dia"
              type="button"
              :class="['day-tab-btn', { active: diaSeleccionado === dia }]"
              @click="diaSeleccionado = dia"
            >
              {{ dia.substring(0, 3) }}
            </button>
          </div>

          <div class="mobile-day-list">
            <template v-if="clasesDelDia.length > 0">
              <div
                v-for="item in clasesDelDia"
                :key="`${item.dia}-${item.hora}`"
                class="mobile-clase-card"
                :style="getMobileCardStyle(item.clase)"
              >
                <div class="mobile-clase-time">
                  <i class="far fa-clock"></i>
                  <span>{{ formatTimeRange(item.hora) }}</span>
                </div>
                <div class="mobile-clase-materia">{{ item.clase.materia }}</div>
                <div class="mobile-clase-meta">
                  <span><i class="fas fa-user-tie"></i> {{ item.clase.profesor || 'Docente' }}</span>
                  <span><i class="fas fa-map-marker-alt"></i> {{ item.clase.aula || 'Aula por asignar' }}</span>
                </div>
              </div>
            </template>
            <div v-else class="mobile-empty-day">
              <i class="fas fa-coffee"></i>
              <p>Sin clases registradas para el {{ diaSeleccionado }}.</p>
            </div>
          </div>
        </div>

        <!-- TABLA HORARIO (ESCRITORIO / DESCARGA) -->
        <div class="horario-tabla-container desktop-schedule">
          <table class="horario-grid">
            <thead>
              <tr>
                <th class="hora-column">Hora</th>
                <th v-for="dia in dias" :key="dia" class="dia-column">{{ dia.substring(0, 3) }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="hora in horas" :key="hora">
                <td class="hora-cell">{{ formatTimeRange(hora) }}</td>
                <td
                  v-for="dia in dias"
                  :key="dia"
                  class="clase-cell"
                  :style="getCeldaStyle(dia, hora)"
                >
                  <template v-if="horarioData.data && horarioData.data[dia] && horarioData.data[dia][hora]">
                    <div class="clase-content">
                      <div class="clase-materia">{{ horarioData.data[dia][hora].materia }}</div>
                      <div class="clase-profesor">
                        {{ (horarioData.data[dia][hora].profesor || '').split(' ')[0] }}
                      </div>
                      <div class="clase-aula">
                        <i class="fas fa-map-marker-alt"></i> {{ horarioData.data[dia][hora].aula }}
                      </div>
                    </div>
                  </template>
                  <div v-else class="clase-empty"></div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import axios from '../../utils/axios-config'
import '../../assets/styles.css'

const nombreEscuela = ref('UTEQ')
const periodoCuatrimestral = ref('Cargando período...')
const divisionUniforme = ref(localStorage.getItem('nombre_division') || 'INGENIERÍA')
const dias = ref(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'])
const horas = ref(['17:00', '18:00', '19:00', '20:00', '21:00'])

const diaSeleccionado = ref('Lunes')
const isLoading = ref(false)
const generandoPdf = ref(false)
const generandoImagen = ref(false)
const error = ref(null)
const horarioData = ref(null)
const horarioPublicado = ref(false)
const grupoAlumno = ref(null)

// Reloj y fecha en tiempo real
const ahora = ref(new Date())
let relojTimer = null

const actualizarReloj = () => {
  ahora.value = new Date()
}

const fechaActualTexto = computed(() => {
  const texto = ahora.value.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
})

const horaActualTexto = computed(() =>
  ahora.value.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
)

const extraerNombrePeriodo = (periodo) => {
  if (!periodo) return ''
  return (
    periodo.nombre ||
    periodo.periodo ||
    periodo.codigo ||
    periodo.clave ||
    periodo.descripcion ||
    ''
  )
}

const cargarPeriodoActual = async (idPeriodoPreferido = null) => {
  try {
    const { data } = await axios.get('/periodos')
    const lista = Array.isArray(data) ? data : data?.data || []
    if (!lista.length) {
      periodoCuatrimestral.value = 'Sin período activo'
      return
    }

    let seleccionado = null

    if (idPeriodoPreferido) {
      seleccionado = lista.find((p) => Number(p.id) === Number(idPeriodoPreferido))
    }

    if (!seleccionado) {
      seleccionado =
        lista.find(
          (p) =>
            p.activo === true ||
            p.is_active === true ||
            String(p.estatus || p.estado || '').toLowerCase() === 'activo'
        ) || null
    }

    if (!seleccionado) {
      const ordenados = [...lista].sort((a, b) => {
        const fechaA = new Date(a.fecha_inicio || a.created_at || 0).getTime()
        const fechaB = new Date(b.fecha_inicio || b.created_at || 0).getTime()
        if (fechaA !== fechaB) return fechaB - fechaA
        return Number(b.id || 0) - Number(a.id || 0)
      })
      seleccionado = ordenados[0]
    }

    periodoCuatrimestral.value = extraerNombrePeriodo(seleccionado) || 'Período vigente'
  } catch (err) {
    console.error('Error al cargar período:', err)
    periodoCuatrimestral.value = 'Período vigente'
  }
}

const obtenerIdAlumnoDesdeLocalStorage = () => {
  const idRol = localStorage.getItem('id_rol')
  if (!idRol) throw new Error('No se encontró el identificador del estudiante en la sesión.')
  return parseInt(idRol, 10)
}

const obtenerGrupoAlumno = async () => {
  const idAlumno = obtenerIdAlumnoDesdeLocalStorage()
  const { data: estudiante } = await axios.get(`/estudiantes/${idAlumno}`)
  grupoAlumno.value = estudiante?.id_grupo ?? null
  if (estudiante?.division?.nombre) {
    divisionUniforme.value = estudiante.division.nombre
  }
  return estudiante
}

const cargarHorario = async () => {
  isLoading.value = true
  error.value = null
  try {
    const estudiante = await obtenerGrupoAlumno()
    const idGrupo = estudiante?.id_grupo ?? null

    if (!idGrupo) {
      horarioPublicado.value = false
      await cargarPeriodoActual(estudiante?.id_periodo ?? null)
      return
    }

    const { data: todosLosHorarios } = await axios.get('/horario-profesor-asignatura/grupos/formateados')
    const horarioGrupo = Array.isArray(todosLosHorarios)
      ? todosLosHorarios.find((h) => h.id === idGrupo)
      : null

    if (!horarioGrupo) {
      horarioPublicado.value = false
      horarioData.value = null
      await cargarPeriodoActual(estudiante?.id_periodo ?? null)
      return
    }

    horarioData.value = horarioGrupo
    horarioPublicado.value = Boolean(horarioGrupo.publicado)

    if (horarioGrupo.periodo && typeof horarioGrupo.periodo === 'string') {
      periodoCuatrimestral.value = horarioGrupo.periodo
    } else {
      await cargarPeriodoActual(horarioGrupo.id_periodo ?? estudiante?.id_periodo ?? null)
    }
  } catch (err) {
    error.value = err?.response?.data?.message || err?.message || 'Error al conectar con el servidor.'
    await cargarPeriodoActual()
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  actualizarReloj()
  relojTimer = setInterval(actualizarReloj, 1000)

  const hoyIndex = new Date().getDay() // 1 = Lunes ... 5 = Viernes
  if (hoyIndex >= 1 && hoyIndex <= 5) {
    diaSeleccionado.value = dias.value[hoyIndex - 1]
  }

  cargarHorario()
})

onUnmounted(() => {
  if (relojTimer) {
    clearInterval(relojTimer)
    relojTimer = null
  }
})

const getTextColor = (bgColor) => {
  const clean = (bgColor || '#3ABEF9').replace('#', '')
  if (clean.length !== 6) return '#0f172a'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.55 ? '#0f172a' : '#FFFFFF'
}

const getCeldaStyle = (dia, hora) => {
  const clase = horarioData.value?.data?.[dia]?.[hora]
  if (!clase) return {}
  const bg = clase.colorMateria || '#3ABEF9'
  return {
    backgroundColor: bg,
    borderLeft: `6px solid ${clase.colorGrupo || '#0284c7'}`,
    color: getTextColor(bg),
  }
}

const getMobileCardStyle = (clase) => {
  const bg = clase?.colorMateria || '#3ABEF9'
  return {
    backgroundColor: bg,
    borderLeft: `6px solid ${clase?.colorGrupo || '#0284c7'}`,
    color: getTextColor(bg),
  }
}

const clasesDelDia = computed(() => {
  if (!horarioData.value?.data || !diaSeleccionado.value) return []
  const diaObj = horarioData.value.data[diaSeleccionado.value] || {}
  return horas.value
    .filter((hora) => Boolean(diaObj[hora]?.materia))
    .map((hora) => ({
      dia: diaSeleccionado.value,
      hora,
      clase: diaObj[hora],
    }))
})

const leyendaMaterias = computed(() => {
  if (!horarioData.value?.data) return []
  const materiasMap = new Map()
  Object.values(horarioData.value.data).forEach((diaObj) => {
    if (!diaObj) return
    Object.values(diaObj).forEach((clase) => {
      if (clase?.materia) {
        materiasMap.set(clase.materia, {
          nombre: clase.materia,
          color: clase.colorMateria || '#3ABEF9',
        })
      }
    })
  })
  return Array.from(materiasMap.values()).sort((a, b) => a.nombre.localeCompare(b.nombre))
})

const formatTimeRange = (start) => {
  if (!start.includes(':')) return start
  const [h, m] = start.split(':').map(Number)
  const totalMin = h * 60 + m + 60
  const eh = String(Math.floor(totalMin / 60) % 24).padStart(2, '0')
  const em = String(totalMin % 60).padStart(2, '0')
  return `${start} - ${eh}:${em}`
}

const capturarHorarioCanvas = async () => {
  const el = document.querySelector('.horario-card')
  if (!el) return null

  const actions = el.querySelector('.horario-actions')
  const mobileControls = el.querySelector('.mobile-view-controls')
  const desktopSchedule = el.querySelector('.desktop-schedule')

  const prevActionsVis = actions?.style.visibility
  const prevMobileDisp = mobileControls?.style.display
  const prevDesktopDisp = desktopSchedule?.style.display

  if (actions) actions.style.visibility = 'hidden'
  if (mobileControls) mobileControls.style.display = 'none'
  if (desktopSchedule) desktopSchedule.style.display = 'block'

  try {
    return await html2canvas(el, {
      scale: 2.5,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: Math.max(el.scrollWidth, 960),
    })
  } finally {
    if (actions && prevActionsVis !== undefined) actions.style.visibility = prevActionsVis
    if (mobileControls && prevMobileDisp !== undefined) mobileControls.style.display = prevMobileDisp
    if (desktopSchedule && prevDesktopDisp !== undefined) desktopSchedule.style.display = prevDesktopDisp
  }
}

const generarImagenHorario = async () => {
  if (generandoImagen.value) return
  generandoImagen.value = true
  try {
    const canvas = await capturarHorarioCanvas()
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `Horario_${horarioData.value?.nombre || 'Alumno'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } finally {
    generandoImagen.value = false
  }
}

const generarPDFIndividual = async () => {
  if (generandoPdf.value) return
  generandoPdf.value = true
  try {
    const canvas = await capturarHorarioCanvas()
    if (!canvas) return
    const pdf = new jsPDF('l', 'mm', 'a4')
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 297, 210)
    pdf.save(`Horario_${horarioData.value?.nombre || 'Alumno'}.pdf`)
  } finally {
    generandoPdf.value = false
  }
}
</script>

<style scoped>
.alumno-page {
  background: var(--bg-body);
  min-height: calc(100vh - 72px);
  width: 100%;
  transition: background-color 0.25s ease;
}

.alumno-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 56px;
}

/* HERO */
.hero-banner {
  background: linear-gradient(135deg, rgba(58, 190, 249, 0.14), rgba(2, 132, 199, 0.05));
  border: 1px solid rgba(58, 190, 249, 0.25);
  border-radius: 22px;
  padding: 28px 24px;
  margin-bottom: 24px;
}

.header-section {
  text-align: center;
}

.header-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  color: #0284c7;
  background: rgba(58, 190, 249, 0.14);
  padding: 5px 12px;
  border-radius: 20px;
  letter-spacing: 0.12em;
  margin-bottom: 10px;
}

.header-eyebrow .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.25);
}

.header-section h1 {
  font-size: 2rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0 0 6px;
}

.header-section p {
  color: var(--text-muted);
  font-size: 0.95rem;
  margin: 0;
}

.hero-chips {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.hero-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 600;
}

.hero-chip i {
  color: #3ABEF9;
}

.hero-chip.accent {
  background: rgba(58, 190, 249, 0.14);
  border-color: rgba(58, 190, 249, 0.35);
  color: #0284c7;
}

.hero-chip.clock-chip {
  font-variant-numeric: tabular-nums;
}

/* ACCESOS DIRECTOS */
.accesos-directos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 30px;
  max-width: 780px;
  margin-left: auto;
  margin-right: auto;
}

.btn-acceso-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--bg-card);
  padding: 18px 20px;
  border-radius: 18px;
  box-shadow: var(--shadow-card);
  text-decoration: none;
  border: 1px solid var(--border-color);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.btn-acceso-card:hover {
  transform: translateY(-3px);
  border-color: #3ABEF9;
  box-shadow: 0 14px 28px rgba(58, 190, 249, 0.16);
}

.acceso-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  flex-shrink: 0;
}

.acceso-texto {
  display: flex;
  flex-direction: column;
  text-align: left;
  flex: 1;
  min-width: 0;
}

.acceso-titulo {
  font-weight: 700;
  color: var(--text-main);
  font-size: 0.96rem;
}

.acceso-sub {
  color: var(--text-muted);
  font-size: 0.78rem;
  margin-top: 2px;
}

.acceso-arrow {
  color: var(--text-muted);
  font-size: 0.85rem;
  transition: transform 0.2s ease, color 0.2s ease;
}

.btn-acceso-card:hover .acceso-arrow {
  color: #3ABEF9;
  transform: translateX(3px);
}

/* ESTADOS VACÍOS */
.empty-state-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 290px;
  width: 100%;
}

.empty-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 38px 32px;
  text-align: center;
  max-width: 480px;
  width: 100%;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-color);
}

.empty-icon-badge {
  width: 68px;
  height: 68px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
}

.empty-icon-badge.error {
  background: rgba(239, 68, 68, 0.14);
  color: #ef4444;
}

.empty-card h3 {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 8px;
}

.empty-card p {
  color: var(--text-muted);
  margin: 0 0 6px;
  font-size: 0.92rem;
}

.empty-card .text-muted {
  font-size: 0.84rem;
  color: var(--text-muted);
}

.spinner {
  width: 44px;
  height: 44px;
  border: 4px solid var(--border-color);
  border-top-color: #3ABEF9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.btn-primary {
  background: #3ABEF9;
  color: #ffffff;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease;
}

.btn-primary:hover {
  background: #0284c7;
}

.btn-secondary-outline {
  background: transparent;
  color: #0284c7;
  border: 1px solid rgba(58, 190, 249, 0.45);
  padding: 9px 18px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  margin-top: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.btn-secondary-outline:hover {
  background: rgba(58, 190, 249, 0.12);
  border-color: #3ABEF9;
}

/* TARJETA HORARIO */
.horario-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 28px;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-color);
}

.horario-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 22px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-color);
}

.school-info {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin: 0 0 6px;
}

.horario-title {
  font-size: 1.45rem;
  color: var(--text-main);
  margin: 4px 0;
  font-weight: 800;
}

.meta-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.tutor-badge {
  font-size: 0.86rem;
  color: var(--text-muted);
  margin: 0;
}

.division-badge {
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
}

.horario-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-img-action {
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  border: 1px solid rgba(58, 190, 249, 0.35);
  padding: 10px 16px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.btn-img-action:hover:not(:disabled) {
  background: rgba(58, 190, 249, 0.24);
  transform: translateY(-1px);
}

.btn-pdf-action {
  background: #ef4444;
  color: #ffffff;
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.btn-pdf-action:hover:not(:disabled) {
  background: #dc2626;
  transform: translateY(-1px);
}

.btn-pdf-action:disabled,
.btn-img-action:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* LEYENDA */
.leyenda-colores-container {
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  padding: 14px 16px;
  border-radius: 12px;
  margin-bottom: 22px;
}

.leyenda-label {
  font-size: 0.74rem;
  color: var(--text-muted);
  text-transform: uppercase;
  margin: 0 0 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.leyenda-flex {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.leyenda-pill {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  padding: 5px 12px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  flex-shrink: 0;
}

.pill-text {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
}

/* VISTA MÓVIL POR DÍA */
.mobile-view-controls {
  display: none;
}

.day-tabs {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
  background: var(--bg-hover);
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  margin-bottom: 14px;
}

.day-tab-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-weight: 700;
  font-size: 0.78rem;
  padding: 8px 4px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.day-tab-btn.active {
  background: #3ABEF9;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(58, 190, 249, 0.25);
}

.mobile-day-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mobile-clase-card {
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mobile-clase-time {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  font-weight: 700;
  opacity: 0.92;
}

.mobile-clase-materia {
  font-size: 0.96rem;
  font-weight: 800;
  line-height: 1.25;
}

.mobile-clase-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 0.78rem;
  opacity: 0.9;
}

.mobile-empty-day {
  text-align: center;
  padding: 28px 16px;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  color: var(--text-muted);
}

.mobile-empty-day i {
  font-size: 1.6rem;
  color: #3ABEF9;
  margin-bottom: 8px;
}

.mobile-empty-day p {
  margin: 0;
  font-size: 0.88rem;
}

/* TABLA HORARIO */
.horario-tabla-container {
  overflow-x: auto;
  width: 100%;
}

.horario-grid {
  width: 100%;
  min-width: 640px;
  border-collapse: separate;
  border-spacing: 6px;
  table-layout: fixed;
}

.hora-column {
  width: 112px;
}

.dia-column {
  color: var(--text-muted);
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.74rem;
  padding: 10px 6px;
  text-align: center;
}

.hora-cell {
  background: var(--bg-hover);
  color: var(--text-main);
  font-weight: 600;
  font-size: 0.8rem;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 10px 8px;
  text-align: center;
  height: 84px;
}

.clase-cell {
  border-radius: 10px;
  padding: 8px;
  text-align: center;
  vertical-align: middle;
  height: 84px;
  background: var(--bg-hover);
}

.clase-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
  gap: 2px;
}

.clase-materia {
  font-weight: 700;
  font-size: 0.8rem;
  line-height: 1.2;
}

.clase-profesor {
  font-size: 0.7rem;
  opacity: 0.9;
}

.clase-aula {
  font-size: 0.66rem;
  opacity: 0.85;
}

.clase-empty {
  height: 100%;
}

@media (max-width: 768px) {
  .alumno-main {
    padding: 20px 14px 40px;
  }

  .hero-banner {
    padding: 22px 16px;
    border-radius: 18px;
  }

  .accesos-directos {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .horario-card {
    padding: 18px 14px;
    border-radius: 16px;
  }

  .horario-header {
    flex-direction: column;
  }

  .horario-actions {
    width: 100%;
  }

  .btn-img-action,
  .btn-pdf-action {
    flex: 1;
    justify-content: center;
  }

  .header-section h1 {
    font-size: 1.55rem;
  }

  .empty-card {
    padding: 28px 20px;
  }

  .mobile-view-controls {
    display: block;
  }

  .desktop-schedule {
    display: none;
  }
}
</style>