<template>
  <div class="profesores-main">
    <Teleport to="body">
      <div v-if="cargandoAccion" class="cronos-loading">
        <div class="cronos-spinner"></div>
        <p>Procesando solicitud...</p>
      </div>
    </Teleport>

    <!-- HERO / ENCABEZADO -->
    <section class="hero-banner">
      <div class="profesores-header">
        <div class="header-text">
          <div class="header-eyebrow">
            <span class="dot"></span> MI ESPACIO
          </div>
          <h1>Mi Horario</h1>
          <p>Consulta tu horario de clases y gestiona tus servicios</p>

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
            <span v-if="esPsicologo" class="hero-chip psi">
              <i class="fas fa-brain"></i> Psicología habilitada
            </span>
            <span class="hero-chip clock-chip" title="Fecha y hora actual">
              <i class="far fa-clock"></i>
              <span>{{ fechaActualTexto }} · {{ horaActualTexto }}</span>
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- ACCESOS DIRECTOS -->
    <div class="accesos-directos">
      <router-link to="/profesor/asesorias" class="btn-acceso-card">
        <div class="acceso-icon-wrap">
          <i class="fas fa-chalkboard-teacher"></i>
        </div>
        <div class="acceso-texto">
          <span class="acceso-titulo">Ver Asesorías</span>
          <small class="acceso-sub">Revisa solicitudes y sesiones</small>
        </div>
        <i class="fas fa-chevron-right acceso-arrow"></i>
      </router-link>

      <router-link v-if="esPsicologo" to="/profesor/psicologia" class="btn-acceso-card">
        <div class="acceso-icon-wrap">
          <i class="fas fa-brain"></i>
        </div>
        <div class="acceso-texto">
          <span class="acceso-titulo">Citas Psicología</span>
          <small class="acceso-sub">Atiende citas programadas</small>
        </div>
        <i class="fas fa-chevron-right acceso-arrow"></i>
      </router-link>

      <router-link to="/profesor/disponibilidad" class="btn-acceso-card">
        <div class="acceso-icon-wrap">
          <i class="fas fa-calendar-alt"></i>
        </div>
        <div class="acceso-texto">
          <span class="acceso-titulo">Disponibilidad</span>
          <small class="acceso-sub">Configura tus bloques libres</small>
        </div>
        <i class="fas fa-chevron-right acceso-arrow"></i>
      </router-link>
    </div>

    <!-- ESTADOS DEL HORARIO -->
    <div v-if="isLoading" class="empty-state-container">
      <div class="empty-card">
        <div class="spinner"></div>
        <h3>Cargando tu espacio...</h3>
        <p class="text-muted">Consultando tu horario y servicios disponibles.</p>
      </div>
    </div>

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

    <div v-else-if="!horarioProfesor" class="empty-state-container">
      <div class="empty-card">
        <div class="empty-icon-badge">
          <i class="fas fa-calendar-times"></i>
        </div>
        <h3>Horario no disponible</h3>
        <p>Tu horario aún no ha sido generado o publicado.</p>
        <p class="text-muted">Mientras tanto, puedes revisar tu disponibilidad o asesorías.</p>
        <button @click="cargarHorario" class="btn-secondary-outline">
          <i class="fas fa-sync-alt"></i>
          <span>Comprobar de nuevo</span>
        </button>
      </div>
    </div>

    <!-- TARJETA DEL HORARIO -->
    <div
      v-else-if="horarioProfesor && !isLoading && !error"
      class="tabla-wrap"
      :id="`horario-card-${horarioProfesor.id}`"
    >
      <div class="horario-header">
        <div class="horario-info">
          <p class="school-info">
            <b>{{ nombreEscuela }}</b> | Período: <b>{{ periodoCuatrimestral }}</b>
          </p>
          <h2 class="horario-title">Profesor: {{ horarioProfesor.nombre }}</h2>
          <div class="meta-info">
            <span class="division-badge">{{ divisionUniforme }}</span>
          </div>
        </div>

        <div class="horario-actions">
          <button
            @click="generarImagenHorario(horarioProfesor.id, horarioProfesor.nombre)"
            class="btn-img-action"
            :disabled="generandoImagen || generandoPdf"
            title="Descargar horario como imagen PNG"
          >
            <i :class="generandoImagen ? 'fas fa-spinner fa-spin' : 'fas fa-image'"></i>
            <span>{{ generandoImagen ? 'Guardando...' : 'PNG' }}</span>
          </button>

          <button
            @click="generarPDFIndividual(horarioProfesor.id, horarioProfesor.nombre)"
            class="btn-pdf-action"
            :disabled="generandoPdf || generandoImagen"
            title="Descargar horario en PDF"
          >
            <i :class="generandoPdf ? 'fas fa-spinner fa-spin' : 'fas fa-file-pdf'"></i>
            <span>{{ generandoPdf ? 'Generando...' : 'PDF' }}</span>
          </button>
        </div>
      </div>

      <div class="leyenda-colores">
        <span class="leyenda-label">Grupos:</span>
        <div class="leyenda-items">
          <div
            v-for="leyendaItem in getLeyendaIndividual(horarioProfesor)"
            :key="leyendaItem.nombre"
            class="leyenda-item"
          >
            <div class="leyenda-color" :style="{ backgroundColor: leyendaItem.color || '#3ABEF9' }"></div>
            <span>{{ leyendaItem.nombre }}</span>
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
              :key="`${item.dia}-${item.hora}-${item.idx}`"
              class="mobile-clase-card"
              :style="getMobileCardStyle(item.clase)"
            >
              <div class="mobile-clase-time">
                <i class="far fa-clock"></i>
                <span>{{ formatTimeRange(item.hora) }}</span>
              </div>
              <div class="mobile-clase-materia">{{ item.clase.materia }}</div>
              <div class="mobile-clase-meta">
                <span v-if="item.clase.grupo"><i class="fas fa-users"></i> {{ item.clase.grupo }}</span>
                <span v-if="item.clase.aula"><i class="fas fa-map-marker-alt"></i> {{ item.clase.aula }}</span>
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
      <div class="horario-tabla-wrapper desktop-schedule">
        <table class="tabla">
          <thead>
            <tr>
              <th class="hora-col">Hora</th>
              <th v-for="dia in dias" :key="dia">{{ dia.substring(0, 3) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="hora in horas" :key="hora">
              <td class="hora-cell">{{ formatTimeRange(hora) }}</td>
              <td
                v-for="dia in dias"
                :key="dia"
                class="clase-cell"
                :style="getCeldaStyle(horarioProfesor, dia, hora)"
              >
                <template v-if="horarioProfesor.data[dia] && horarioProfesor.data[dia][hora]">
                  <div
                    v-for="(clase, idx) in horarioProfesor.data[dia][hora]"
                    :key="idx"
                    class="clase-content"
                    :class="{ 'clase-multiple': idx > 0 }"
                  >
                    <div class="clase-materia">{{ clase.materia }}</div>
                    <div class="clase-grupo">{{ clase.grupo }}</div>
                    <div class="clase-aula">{{ clase.aula }}</div>
                  </div>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL DE CONTRASEÑA -->
    <div v-if="mostrarCambioContrasena" class="form-overlay">
      <div class="form-modal" style="max-width: 440px;">
        <div class="modal-header">
          <div class="modal-eyebrow">SEGURIDAD</div>
          <h2>Cambio de Contraseña</h2>
        </div>

        <div class="modal-body">
          <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px;">
            Hola <b>{{ nombreProfesor }}</b>, por motivos de seguridad debes cambiar tu contraseña temporal antes de acceder al sistema.
          </p>

          <form @submit.prevent="guardarNuevaContrasena">
            <div class="form-grid" style="grid-template-columns: 1fr;">
              <div class="field">
                <label>Nueva Contraseña *</label>
                <input
                  v-model="nuevaContrasena"
                  type="password"
                  required
                  minlength="6"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div class="field">
                <label>Confirmar Contraseña *</label>
                <input
                  v-model="confirmarContrasena"
                  type="password"
                  required
                  minlength="6"
                  placeholder="Repite tu contraseña"
                />
              </div>
            </div>

            <div class="modal-footer">
              <button
                type="submit"
                class="btn-primary"
                :disabled="cargandoPassword"
                style="width: 100%; justify-content: center;"
              >
                <span v-if="!cargandoPassword">Actualizar Contraseña <i class="fas fa-check"></i></span>
                <span v-else><i class="fas fa-spinner fa-spin"></i> Guardando...</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import axios from '../../utils/axios-config'
import Swal from 'sweetalert2'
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
const horarioProfesor = ref(null)
const esPsicologoReal = ref(false)
const esPsicologo = computed(() => Boolean(esPsicologoReal.value))
const cargandoAccion = ref(false)

/* ============ RELOJ Y FECHA EN TIEMPO REAL ============ */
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

/* ============ PERÍODO DESDE BACKEND ============ */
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

/* ============ VARIABLES DEL MODAL ============ */
const mostrarCambioContrasena = ref(false)
const nuevaContrasena = ref('')
const confirmarContrasena = ref('')
const cargandoPassword = ref(false)
const nombreProfesor = ref(localStorage.getItem('nombre') || 'Profesor')

const NESTJS_API = `http://localhost:3000`

const normalizarBooleano = (valor) => {
  if (typeof valor === 'boolean') return valor
  if (typeof valor === 'number') return valor === 1
  if (typeof valor === 'string') return valor.toLowerCase() === 'true' || valor === '1'
  return false
}

const obtenerIdProfesor = () => {
  const idRol = localStorage.getItem('id_rol')
  if (idRol) return idRol
  const token = localStorage.getItem('access_token')
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload?.sub) return payload.sub
    } catch (e) {}
  }
  return localStorage.getItem('id')
}

const consultarRolPsicologo = async (idProfesor) => {
  try {
    const res = await axios.get(`/profesores/${idProfesor}`)
    if (res.data?.division?.nombre) {
      divisionUniforme.value = res.data.division.nombre
    }
    return normalizarBooleano(res.data?.es_psicologo)
  } catch (e) {
    return false
  }
}

const cargarHorario = async () => {
  isLoading.value = true
  error.value = null
  const idProfesor = obtenerIdProfesor()

  if (!idProfesor) {
    error.value = 'No se pudo identificar al profesor.'
    esPsicologoReal.value = false
    await cargarPeriodoActual()
    isLoading.value = false
    return
  }

  try {
    const response = await fetch(
      `${NESTJS_API}/horario-profesor-asignatura/profesor/${idProfesor}/publicado`
    )

    if (!response.ok) {
      horarioProfesor.value = null
      esPsicologoReal.value = await consultarRolPsicologo(idProfesor)
      await cargarPeriodoActual()
      if (response.status !== 404) {
        throw new Error(`Error HTTP: ${response.status}`)
      }
      return
    }

    const data = await response.json()
    esPsicologoReal.value =
      data.es_psicologo !== undefined
        ? normalizarBooleano(data.es_psicologo)
        : await consultarRolPsicologo(idProfesor)

    if (data.periodo && typeof data.periodo === 'string') {
      periodoCuatrimestral.value = data.periodo
    } else {
      await cargarPeriodoActual(data.id_periodo ?? null)
    }

    horarioProfesor.value = {
      id: data.id,
      nombre: data.nombre,
      data: {},
    }

    dias.value.forEach((d) => {
      horarioProfesor.value.data[d] = {}
    })

    if (data.data) {
      Object.keys(data.data).forEach((d) => {
        Object.keys(data.data[d]).forEach((h) => {
          horarioProfesor.value.data[d][h] = Array.isArray(data.data[d][h])
            ? data.data[d][h]
            : [data.data[d][h]]
        })
      })
    }
  } catch (e) {
    console.error('Error al cargar horario:', e)
    error.value = 'Error al conectar con el servidor'
    esPsicologoReal.value = await consultarRolPsicologo(idProfesor)
    await cargarPeriodoActual()
  } finally {
    isLoading.value = false
  }
}

const getTextColor = (bgColor) => {
  const clean = (bgColor || '#3ABEF9').replace('#', '')
  if (clean.length !== 6) return '#0f172a'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 135 ? '#0f172a' : '#ffffff'
}

const getCeldaStyle = (item, dia, hora) => {
  const clase = item?.data?.[dia]?.[hora]
  if (!clase || !clase.length) return {}
  const c = clase[0]
  const bgColor = c.colorGrupo || '#3ABEF9'
  return {
    backgroundColor: bgColor,
    borderLeft: `5px solid ${c.colorMateria || '#0284c7'}`,
    color: getTextColor(bgColor),
  }
}

const getMobileCardStyle = (clase) => {
  const bgColor = clase?.colorGrupo || '#3ABEF9'
  return {
    backgroundColor: bgColor,
    borderLeft: `6px solid ${clase?.colorMateria || '#0284c7'}`,
    color: getTextColor(bgColor),
  }
}

const clasesDelDia = computed(() => {
  if (!horarioProfesor.value?.data || !diaSeleccionado.value) return []
  const diaObj = horarioProfesor.value.data[diaSeleccionado.value] || {}
  const resultado = []
  horas.value.forEach((hora) => {
    const lista = diaObj[hora]
    if (Array.isArray(lista)) {
      lista.forEach((clase, idx) => {
        if (clase?.materia) {
          resultado.push({
            dia: diaSeleccionado.value,
            hora,
            idx,
            clase,
          })
        }
      })
    }
  })
  return resultado
})

const getLeyendaIndividual = (item) => {
  if (!item || !item.data) return []
  const itemsMap = new Map()
  Object.values(item.data).forEach((dia) => {
    if (dia) {
      Object.values(dia).forEach((clases) => {
        if (Array.isArray(clases)) {
          clases.forEach((clase) => {
            if (clase && clase.grupo) {
              itemsMap.set(clase.grupo, {
                nombre: clase.grupo,
                color: clase.colorGrupo || '#3ABEF9',
              })
            }
          })
        }
      })
    }
  })
  return Array.from(itemsMap.values())
}

const formatTimeRange = (startHour) => {
  if (!startHour || !startHour.includes(':')) return startHour
  const [h, m] = startHour.split(':').map(Number)
  const end = h * 60 + m + 60
  const eh = String(Math.floor(end / 60) % 24).padStart(2, '0')
  const em = String(end % 60).padStart(2, '0')
  return `${startHour} - ${eh}:${em}`
}

const capturarHorarioCanvas = async (id) => {
  const el = document.getElementById(`horario-card-${id}`)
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

const generarImagenHorario = async (id, nombre) => {
  if (generandoImagen.value) return
  generandoImagen.value = true
  try {
    const canvas = await capturarHorarioCanvas(id)
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `Horario_Profesor_${nombre || 'Docente'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } finally {
    generandoImagen.value = false
  }
}

const generarPDFIndividual = async (id, nombre) => {
  if (generandoPdf.value) return
  generandoPdf.value = true
  try {
    const canvas = await capturarHorarioCanvas(id)
    if (!canvas) return
    const pdf = new jsPDF('l', 'mm', 'a4')
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 297, 210)
    pdf.save(`Horario_Profesor_${nombre || 'Docente'}.pdf`)
  } finally {
    generandoPdf.value = false
  }
}

/* ============ LOGICA DEL MODAL ============ */
const verificarCambioContrasena = () => {
  const requiereCambio = localStorage.getItem('debe_cambiar_contrasena')
  if (requiereCambio === 'true') {
    mostrarCambioContrasena.value = true
  }
}

const guardarNuevaContrasena = async () => {
  if (nuevaContrasena.value !== confirmarContrasena.value) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Las contraseñas no coinciden',
      confirmButtonColor: '#3ABEF9',
      background: 'var(--bg-card)',
      color: 'var(--text-main)',
    })
    return
  }

  cargandoPassword.value = true
  try {
    await axios.patch('/auth/cambiar-contrasena', {
      nueva_contrasena: nuevaContrasena.value,
    })

    localStorage.removeItem('debe_cambiar_contrasena')
    mostrarCambioContrasena.value = false

    await Swal.fire({
      icon: 'success',
      title: '¡Contraseña actualizada!',
      text: 'Tu nueva contraseña ha sido guardada con éxito.',
      confirmButtonColor: '#3ABEF9',
      background: 'var(--bg-card)',
      color: 'var(--text-main)',
    })
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo cambiar la contraseña',
      confirmButtonColor: '#3ABEF9',
      background: 'var(--bg-card)',
      color: 'var(--text-main)',
    })
  } finally {
    cargandoPassword.value = false
  }
}

onMounted(() => {
  actualizarReloj()
  relojTimer = setInterval(actualizarReloj, 1000)

  const hoyIndex = new Date().getDay()
  if (hoyIndex >= 1 && hoyIndex <= 5) {
    diaSeleccionado.value = dias.value[hoyIndex - 1]
  }

  verificarCambioContrasena()
  cargarHorario()
})

onUnmounted(() => {
  if (relojTimer) {
    clearInterval(relojTimer)
    relojTimer = null
  }
})
</script>

<style>
.cronos-loading {
  position: fixed;
  inset: 0;
  background: var(--bg-body);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  color: var(--text-main);
  font-weight: 600;
  backdrop-filter: blur(4px);
  opacity: 0.9;
}
.cronos-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: #3ABEF9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

<style scoped>
.profesores-main {
  padding: 28px 24px 52px;
  max-width: 1200px;
  margin: 0 auto;
}

/* HERO */
.hero-banner {
  background: linear-gradient(135deg, rgba(58, 190, 249, 0.14), rgba(2, 132, 199, 0.05));
  border: 1px solid rgba(58, 190, 249, 0.25);
  border-radius: 22px;
  padding: 26px 24px;
  margin-bottom: 24px;
}

.profesores-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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

.header-text h1 {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0 0 6px;
  line-height: 1.1;
}

.header-text p {
  color: var(--text-muted);
  font-size: 0.92rem;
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

.hero-chip.psi {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.3);
  color: #059669;
}

.hero-chip.psi i {
  color: #10b981;
}

.hero-chip.clock-chip {
  font-variant-numeric: tabular-nums;
}

/* ACCESOS DIRECTOS */
.accesos-directos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
  margin-bottom: 28px;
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
  box-shadow: 0 14px 28px rgba(58, 190, 249, 0.16);
  border-color: #3ABEF9;
}

.acceso-icon-wrap {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: rgba(58, 190, 249, 0.14);
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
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
  font-size: 0.94rem;
}

.acceso-sub {
  color: var(--text-muted);
  font-size: 0.76rem;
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
  min-height: 300px;
}

.empty-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 38px 32px;
  text-align: center;
  max-width: 470px;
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
  font-size: 1.32rem;
  color: var(--text-main);
  margin: 0 0 8px;
  font-weight: 700;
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
  width: 46px;
  height: 46px;
  border: 4px solid var(--border-color);
  border-top-color: #3abef9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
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
.tabla-wrap {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition: background-color 0.3s, border-color 0.3s;
}

.horario-header {
  padding: 22px 24px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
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
  gap: 10px;
  margin-top: 8px;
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
  font-size: 0.85rem;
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
  font-size: 0.85rem;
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

.leyenda-colores {
  padding: 14px 24px;
  background: var(--bg-hover);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}

.leyenda-label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.leyenda-items {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.leyenda-item {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  padding: 4px 10px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-main);
}

.leyenda-color {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  flex-shrink: 0;
}

/* VISTA MÓVIL POR DÍA */
.mobile-view-controls {
  display: none;
  padding: 16px;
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
  opacity: 0.92;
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
.horario-tabla-wrapper {
  overflow-x: auto;
  padding: 16px 20px 22px;
}

.tabla {
  width: 100%;
  min-width: 640px;
  border-collapse: separate;
  border-spacing: 6px;
  table-layout: fixed;
  font-size: 0.88rem;
}

.tabla thead {
  color: var(--text-muted);
}

.tabla th {
  font-weight: 700;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 10px 8px;
  text-align: center;
}

.hora-col {
  width: 112px;
}

.tabla td {
  padding: 8px;
  text-align: center;
  border-radius: 10px;
  vertical-align: middle;
  height: 84px;
}

.hora-cell {
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  font-weight: 600;
  color: var(--text-main);
  font-size: 0.8rem;
}

.clase-cell {
  background: var(--bg-hover);
}

.clase-content {
  text-align: center;
}

.clase-materia {
  font-weight: 700;
  font-size: 0.78rem;
  line-height: 1.2;
}

.clase-grupo,
.clase-aula {
  font-size: 0.7rem;
  opacity: 0.9;
  margin-top: 2px;
}

.clase-multiple {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid rgba(15, 23, 42, 0.16);
}

/* MODAL */
.form-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 20px;
}

.form-modal {
  background: var(--bg-card);
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow-modal);
  animation: pop 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-header {
  position: relative;
  padding: 22px 24px 18px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card);
}

.modal-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: #3ABEF9;
}

.modal-eyebrow {
  font-size: 0.68rem;
  font-weight: 700;
  color: #3ABEF9;
  letter-spacing: 0.12em;
  margin-bottom: 6px;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-main);
}

.modal-body {
  padding: 22px 24px;
}

.form-grid {
  display: grid;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
}

.field label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.field input {
  width: 100%;
  padding: 10px 13px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.88rem;
  outline: none;
  background: var(--bg-input);
  color: var(--text-main);
  font-family: inherit;
  box-sizing: border-box;
}

.field input:focus {
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.12);
}

.modal-footer {
  padding: 14px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-card);
  margin: 22px -24px -22px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  background: #3ABEF9;
  color: #ffffff;
  border: 1px solid #3ABEF9;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.btn-primary:hover:not(:disabled) {
  background: #0284c7;
  border-color: #0284c7;
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .profesores-main {
    padding: 20px 14px 40px;
  }

  .hero-banner {
    padding: 20px 16px;
    border-radius: 18px;
  }

  .header-text h1 {
    font-size: 1.55rem;
  }

  .accesos-directos {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .horario-header {
    padding: 18px 16px;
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

  .leyenda-colores {
    padding: 12px 16px;
  }

  .mobile-view-controls {
    display: block;
  }

  .desktop-schedule {
    display: none;
  }
}
</style>