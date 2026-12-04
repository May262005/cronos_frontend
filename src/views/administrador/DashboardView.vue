<template>
  <div class="dashboard-view">
    <!-- HEADER -->
    <header class="page-header">
      <div>
        <h1>Resumen General</h1>
        <p>Estadísticas del sistema y estado actual.</p>
      </div>
      <div class="date-box">
        <span class="date">{{ fechaActual }}</span>
        <span class="time">{{ horaActual }}</span>
      </div>
    </header>

    <p v-if="errorDatos" class="sync-banner">{{ errorDatos }}</p>

    <!-- TARJETAS DE ESTADÍSTICAS -->
    <section class="stats-grid" aria-label="Estadísticas principales">
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Total Alumnos</span>
          <div class="stat-icon blue"><i class="fas fa-user-graduate"></i></div>
        </div>
        <div class="stat-value">{{ stats.alumnos.toLocaleString('es-MX') }}</div>
        <div class="stat-desc">Estudiantes registrados en el sistema</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Total Profesores</span>
          <div class="stat-icon purple"><i class="fas fa-chalkboard-teacher"></i></div>
        </div>
        <div class="stat-value">{{ stats.profesores }}</div>
        <div class="stat-desc">Docentes activos en la plantilla</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Grupos Activos</span>
          <div class="stat-icon orange"><i class="fas fa-users"></i></div>
        </div>
        <div class="stat-value">{{ stats.grupos }}</div>
        <div class="stat-desc">Secciones y clases en curso</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Materias</span>
          <div class="stat-icon green"><i class="fas fa-book"></i></div>
        </div>
        <div class="stat-value">{{ stats.materias }}</div>
        <div class="stat-desc">Asignaturas en el catálogo</div>
      </div>
    </section>

    <!-- ACCESOS DIRECTOS (MÁXIMO 4) -->
    <section class="shortcuts-section" aria-label="Accesos directos">
      <div class="section-top">
        <div>
          <h2>Accesos Directos</h2>
          <p>Selecciona hasta 4 atajos frecuentes (mostrando {{ accesosActivos.length }}/4)</p>
        </div>
        <button type="button" class="btn-outline" @click="abrirModal">
          <i class="fas fa-sliders-h"></i>
          Personalizar
        </button>
      </div>

      <div class="shortcuts-grid">
        <router-link
          v-for="item in accesosActivos"
          :key="item.id"
          :to="item.ruta"
          class="shortcut-card"
        >
          <div class="shortcut-icon" :class="item.color">
            <i :class="item.icono"></i>
          </div>
          <div class="shortcut-info">
            <span class="shortcut-title">{{ item.titulo }}</span>
            <span class="shortcut-sub">{{ item.descripcion }}</span>
          </div>
          <i class="fas fa-arrow-right shortcut-arrow"></i>
        </router-link>

        <button
          v-for="n in espaciosLibres"
          :key="'empty-' + n"
          type="button"
          class="shortcut-empty"
          @click="abrirModal"
        >
          <i class="fas fa-plus"></i>
          <span>Agregar acceso</span>
        </button>
      </div>
    </section>

    <!-- GRÁFICA DE CITAS PSICOLÓGICAS Y ASESORÍAS -->
    <section class="services-analytics-section" aria-label="Demanda de citas psicológicas y asesorías">
      <div class="panel-card">
        <div class="panel-header services-header">
          <div>
            <h3>Citas Psicológicas y Asesorías</h3>
            <span class="status-subtitle">
              Solicitudes registradas {{ descripcionRangoAtencion }}
            </span>
          </div>

          <div class="timeframe-switch" role="tablist" aria-label="Agrupar solicitudes por">
            <button
              v-for="opcion in opcionesRango"
              :key="opcion.id"
              type="button"
              :class="['tf-btn', { active: rangoAtencion === opcion.id }]"
              @click="rangoAtencion = opcion.id"
            >
              {{ opcion.label }}
            </button>
          </div>
        </div>

        <!-- RESUMEN RÁPIDO DEL PERIODO -->
        <div class="services-kpis">
          <div class="service-kpi">
            <span class="kpi-dot psi"></span>
            <div>
              <small>Citas Psicológicas</small>
              <strong>{{ totalCitasRango }}</strong>
            </div>
          </div>

          <div class="service-kpi">
            <span class="kpi-dot ase"></span>
            <div>
              <small>Asesorías Académicas</small>
              <strong>{{ totalAsesoriasRango }}</strong>
            </div>
          </div>

          <div class="service-kpi">
            <span class="kpi-dot peak"></span>
            <div>
              <small>Mayor demanda</small>
              <strong>{{ picoDemandaRango }}</strong>
            </div>
          </div>
        </div>

        <!-- GRÁFICA DE BARRAS AGRUPADAS -->
        <div class="grouped-chart-wrap">
          <div class="chart-legend">
            <span class="legend-tag">
              <i class="legend-square psi"></i> Citas Psicológicas
            </span>
            <span class="legend-tag">
              <i class="legend-square ase"></i> Asesorías Académicas
            </span>
          </div>

          <div class="grouped-bars-grid">
            <div
              v-for="bucket in serieAtencion"
              :key="bucket.key"
              class="bucket-col"
            >
              <div class="bars-pair">
                <div class="bar-unit">
                  <span class="bar-num">{{ bucket.psicologia }}</span>
                  <div class="bar-pillar-track">
                    <div
                      class="bar-pillar psi"
                      :style="{ height: alturaBarraAtencion(bucket.psicologia) + '%' }"
                      :title="`${bucket.label}: ${bucket.psicologia} citas psicológicas`"
                    ></div>
                  </div>
                </div>

                <div class="bar-unit">
                  <span class="bar-num">{{ bucket.asesorias }}</span>
                  <div class="bar-pillar-track">
                    <div
                      class="bar-pillar ase"
                      :style="{ height: alturaBarraAtencion(bucket.asesorias) + '%' }"
                      :title="`${bucket.label}: ${bucket.asesorias} asesorías`"
                    ></div>
                  </div>
                </div>
              </div>

              <span class="bucket-label">{{ bucket.label }}</span>
              <span v-if="bucket.subLabel" class="bucket-sublabel">{{ bucket.subLabel }}</span>
            </div>
          </div>

          <p
            v-if="totalCitasRango === 0 && totalAsesoriasRango === 0"
            class="empty-chart-msg"
            style="margin-top: 14px; text-align: center;"
          >
            No hay solicitudes de citas psicológicas ni asesorías registradas en este rango.
          </p>
        </div>
      </div>
    </section>

    <!-- GRÁFICAS -->
    <section class="analytics-grid" aria-label="Gráficas">
      <!-- Gráfica de barras: Grupos por turno -->
      <div class="panel-card">
        <div class="panel-header">
          <h3>Grupos por Turno</h3>
          <span class="panel-badge">Distribución actual</span>
        </div>

        <div v-if="seriesTurno.length > 0" class="bar-chart">
          <div v-for="turno in seriesTurno" :key="turno.nombre" class="bar-row">
            <div class="bar-meta">
              <span class="bar-label">{{ turno.nombre }}</span>
              <span class="bar-val">{{ turno.cantidad }} grupos</span>
            </div>
            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{ width: porcentajeTurno(turno.cantidad) + '%' }"
              ></div>
            </div>
          </div>
        </div>
        <p v-else class="empty-chart-msg">Aún no hay grupos registrados por turno.</p>
      </div>

      <!-- Gráfica tipo dona SVG: Avance de asignación de horarios -->
      <div class="panel-card">
        <div class="panel-header">
          <h3>Cobertura de Horarios</h3>
          <span class="panel-badge">{{ coberturaPorcentaje }}%</span>
        </div>

        <div class="donut-wrap">
          <svg viewBox="0 0 120 120" class="donut-svg" role="img" aria-label="Cobertura de horarios">
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="var(--border-color)"
              stroke-width="14"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#3ABEF9"
              stroke-width="14"
              stroke-linecap="round"
              :stroke-dasharray="circunferencia"
              :stroke-dashoffset="dashOffset"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div class="donut-text">
            <strong>{{ coberturaPorcentaje }}%</strong>
            <span>{{ gruposConHorario }} de {{ stats.grupos }} grupos con horario</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ESTADO Y PENDIENTES RÁPIDOS -->
    <section class="status-section" aria-label="Estado y pendientes rápidos">
      <div class="panel-card status-card">
        <div class="panel-header">
          <div>
            <h3>Estado y Pendientes Rápidos</h3>
            <span class="status-subtitle">Control operativo del periodo y acciones inmediatas</span>
          </div>

          <span class="period-pill" :class="estadoPeriodo.tipo">
            <i :class="estadoPeriodo.icono"></i>
            {{ estadoPeriodo.etiqueta }}
          </span>
        </div>

        <div class="status-columns">
          <!-- Periodo activo y alerta -->
          <div class="status-block">
            <span class="block-label">Periodo activo</span>
            <strong class="block-title">
              {{ periodoActivo ? periodoActivo.nombre : 'Sin periodo activo' }}
            </strong>
            <p class="block-desc">{{ estadoPeriodo.mensaje }}</p>
            <router-link v-if="rolActual === 'admin'" to="/periodos" class="inline-link">
              Administrar periodos <i class="fas fa-chevron-right"></i>
            </router-link>
          </div>

          <!-- Pendientes operativos -->
          <div class="status-block">
            <span class="block-label">Pendientes operativos</span>
            <ul class="pending-list">
              <li v-for="pendiente in pendientesOperativos" :key="pendiente.id">
                <router-link :to="pendiente.ruta" class="pending-link">
                  <span class="pending-dot" :class="pendiente.severidad"></span>
                  <span class="pending-text">{{ pendiente.texto }}</span>
                  <strong class="pending-count">{{ pendiente.cantidad }}</strong>
                </router-link>
              </li>
            </ul>
          </div>

          <!-- Actividad reciente -->
          <div class="status-block">
            <span class="block-label">Actividad reciente</span>
            <ul class="activity-list">
              <li v-for="act in actividadReciente" :key="act.id" class="activity-item">
                <div class="activity-main">
                  <router-link :to="act.ruta" class="activity-title">{{ act.titulo }}</router-link>
                  <span class="activity-meta">{{ act.detalle }} · {{ act.hace }}</span>
                </div>
                <router-link :to="act.ruta" class="activity-go" aria-label="Ir a vista">
                  <i class="fas fa-arrow-up-right-from-square"></i>
                </router-link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- MODAL PARA ELEGIR HASTA 4 ACCESOS DIRECTOS -->
    <div v-if="modalAbierto" class="modal-backdrop" @click.self="cerrarModal">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div class="modal-header">
          <div>
            <h3 id="modalTitle">Configurar Accesos Directos</h3>
            <p>Elige máximo 4 opciones permitidas para tu rol ({{ rolActual }}).</p>
          </div>
          <button type="button" class="btn-close" @click="cerrarModal" aria-label="Cerrar">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-counter">
          Seleccionados: <strong>{{ seleccionTemporal.length }} / 4</strong>
        </div>

        <div class="options-list">
          <label
            v-for="op in opcionesDisponiblesPorRol"
            :key="op.id"
            class="option-item"
            :class="{
              selected: seleccionTemporal.includes(op.id),
              disabled: !seleccionTemporal.includes(op.id) && seleccionTemporal.length >= 4
            }"
          >
            <input
              type="checkbox"
              :checked="seleccionTemporal.includes(op.id)"
              :disabled="!seleccionTemporal.includes(op.id) && seleccionTemporal.length >= 4"
              @change="toggleAcceso(op.id)"
            />
            <div class="option-body">
              <span class="option-title">{{ op.titulo }}</span>
              <span class="option-desc">{{ op.descripcion }}</span>
            </div>
          </label>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-outline" @click="restablecerPorDefecto">
            Restablecer
          </button>
          <div class="modal-actions-right">
            <button type="button" class="btn-outline" @click="cerrarModal">Cancelar</button>
            <button type="button" class="btn-primary" @click="guardarAccesos">Guardar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3000'

const horaActual = ref('')
const fechaActual = ref('')
const cargandoDatos = ref(false)
const errorDatos = ref('')
let timer = null

// Rol guardado tras el login: 'admin' o 'coordinador'
const rolActual = ref(
  localStorage.getItem('cronos_role') || localStorage.getItem('rol') || 'admin'
)

const stats = ref({
  alumnos: 0,
  profesores: 0,
  grupos: 0,
  materias: 0
})

const seriesTurno = ref([])
const gruposConHorario = ref(0)
const periodoActivo = ref(null)

/* ===== DATOS Y FILTROS DE CITAS PSICOLÓGICAS Y ASESORÍAS ===== */
const citasPsicologicasRaw = ref([])
const asesoriasRaw = ref([])
const rangoAtencion = ref('semana')

const opcionesRango = [
  { id: 'dia', label: 'Por Día' },
  { id: 'semana', label: 'Por Semana' },
  { id: 'mes', label: 'Por Mes' }
]

const descripcionRangoAtencion = computed(() => {
  if (rangoAtencion.value === 'dia') return 'en los últimos 7 días'
  if (rangoAtencion.value === 'semana') return 'en las últimas 6 semanas'
  return 'en los últimos 6 meses'
})

const parsearFechaRegistro = (registro) => {
  const candidata =
    registro?.fecha ||
    registro?.fecha_cita ||
    registro?.fechaCita ||
    registro?.fecha_asesoria ||
    registro?.fechaAsesoria ||
    registro?.fecha_solicitud ||
    registro?.fechaSolicitud ||
    registro?.createdAt ||
    registro?.created_at

  if (!candidata) return null

  if (typeof candidata === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidata.trim())) {
    const [y, m, d] = candidata.trim().split('-').map(Number)
    return new Date(y, m - 1, d, 12, 0, 0)
  }

  const parsed = new Date(candidata)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const inicioDeDia = (fecha) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate())

const inicioDeSemanaLunes = (fecha) => {
  const base = inicioDeDia(fecha)
  const dia = base.getDay()
  const diff = dia === 0 ? -6 : 1 - dia
  base.setDate(base.getDate() + diff)
  return base
}

const serieAtencion = computed(() => {
  const hoy = new Date()
  const fechasCitas = citasPsicologicasRaw.value.map(parsearFechaRegistro).filter(Boolean)
  const fechasAsesorias = asesoriasRaw.value.map(parsearFechaRegistro).filter(Boolean)

  if (rangoAtencion.value === 'dia') {
    const diasCortos = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
    const buckets = []

    for (let i = 6; i >= 0; i--) {
      const d = inicioDeDia(hoy)
      d.setDate(d.getDate() - i)
      const siguiente = new Date(d)
      siguiente.setDate(siguiente.getDate() + 1)

      const countPsi = fechasCitas.filter((f) => f >= d && f < siguiente).length
      const countAse = fechasAsesorias.filter((f) => f >= d && f < siguiente).length

      const diaNum = String(d.getDate()).padStart(2, '0')
      const mesCorto = d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')

      buckets.push({
        key: d.toISOString().slice(0, 10),
        label: i === 0 ? 'Hoy' : `${diasCortos[d.getDay()]} ${diaNum}`,
        subLabel: mesCorto,
        psicologia: countPsi,
        asesorias: countAse
      })
    }
    return buckets
  }

  if (rangoAtencion.value === 'semana') {
    const lunesActual = inicioDeSemanaLunes(hoy)
    const buckets = []

    for (let i = 5; i >= 0; i--) {
      const inicioSem = new Date(lunesActual)
      inicioSem.setDate(inicioSem.getDate() - i * 7)
      const finSem = new Date(inicioSem)
      finSem.setDate(finSem.getDate() + 7)

      const countPsi = fechasCitas.filter((f) => f >= inicioSem && f < finSem).length
      const countAse = fechasAsesorias.filter((f) => f >= inicioSem && f < finSem).length

      const d1 = String(inicioSem.getDate()).padStart(2, '0')
      const mes1 = inicioSem.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')

      buckets.push({
        key: inicioSem.toISOString().slice(0, 10),
        label: i === 0 ? 'Esta sem.' : `Sem ${d1} ${mes1}`,
        subLabel: i === 0 ? `${d1} ${mes1}` : '',
        psicologia: countPsi,
        asesorias: countAse
      })
    }
    return buckets
  }

  const buckets = []
  for (let i = 5; i >= 0; i--) {
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1)
    const finMes = new Date(hoy.getFullYear(), hoy.getMonth() - i + 1, 1)

    const countPsi = fechasCitas.filter((f) => f >= inicioMes && f < finMes).length
    const countAse = fechasAsesorias.filter((f) => f >= inicioMes && f < finMes).length

    const mesTxt = inicioMes.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')
    const mesCap = mesTxt.charAt(0).toUpperCase() + mesTxt.slice(1)

    buckets.push({
      key: `${inicioMes.getFullYear()}-${inicioMes.getMonth() + 1}`,
      label: mesCap,
      subLabel: String(inicioMes.getFullYear()),
      psicologia: countPsi,
      asesorias: countAse
    })
  }
  return buckets
})

const maxAtencion = computed(() => {
  const valores = serieAtencion.value.flatMap((b) => [b.psicologia, b.asesorias])
  return Math.max(1, ...valores)
})

const alturaBarraAtencion = (valor) => {
  if (!valor) return 4
  return Math.max(10, Math.round((valor / maxAtencion.value) * 100))
}

const totalCitasRango = computed(() =>
  serieAtencion.value.reduce((acc, b) => acc + b.psicologia, 0)
)

const totalAsesoriasRango = computed(() =>
  serieAtencion.value.reduce((acc, b) => acc + b.asesorias, 0)
)

const picoDemandaRango = computed(() => {
  let mejor = null
  let maxTotal = 0
  for (const b of serieAtencion.value) {
    const suma = b.psicologia + b.asesorias
    if (suma > maxTotal) {
      maxTotal = suma
      mejor = b
    }
  }
  return mejor && maxTotal > 0 ? `${mejor.label} (${maxTotal})` : 'Sin registros'
})

const pendientesOperativos = ref([
  {
    id: 'grupos-incompletos',
    texto: 'Grupos sin horario asignado',
    cantidad: 0,
    severidad: 'alert',
    ruta: '/horarios-profesor-alumno'
  },
  {
    id: 'plantilla-docente',
    texto: 'Docentes activos registrados',
    cantidad: 0,
    severidad: 'warning',
    ruta: '/profesores'
  },
  {
    id: 'catalogo-materias',
    texto: 'Asignaturas en catálogo',
    cantidad: 0,
    severidad: 'info',
    ruta: '/materias'
  }
])

const actividadReciente = ref([
  {
    id: 1,
    titulo: 'Horario profesor-alumno',
    detalle: 'Asigna profesores, materias, grupos y aulas',
    hace: 'Acceso rápido',
    ruta: '/horarios-profesor-alumno'
  },
  {
    id: 2,
    titulo: 'Administración de grupos',
    detalle: 'Consulta turnos y secciones activas',
    hace: 'Acceso rápido',
    ruta: '/grupos'
  },
  {
    id: 3,
    titulo: 'Plantilla de profesores',
    detalle: 'Verifica disponibilidad y cargas',
    hace: 'Acceso rápido',
    ruta: '/profesores'
  }
])

const estadoPeriodo = computed(() => {
  if (!periodoActivo.value) {
    return {
      tipo: 'alert',
      icono: 'fas fa-exclamation-triangle',
      etiqueta: 'Sin periodo activo',
      mensaje: 'Activa o crea un periodo escolar para asignar grupos y horarios.'
    }
  }
  if (!periodoActivo.value.esActivo) {
    return {
      tipo: 'warning',
      icono: 'fas fa-pause-circle',
      etiqueta: 'Periodo inactivo',
      mensaje: `El periodo "${periodoActivo.value.nombre}" aún no está marcado como activo.`
    }
  }
  if (periodoActivo.value.diasRestantes !== null && periodoActivo.value.diasRestantes <= 7) {
    return {
      tipo: 'warning',
      icono: 'fas fa-clock',
      etiqueta: `Cierra en ${periodoActivo.value.diasRestantes} días`,
      mensaje: `El periodo "${periodoActivo.value.nombre}" está próximo a cerrar.`
    }
  }
  return {
    tipo: 'ok',
    icono: 'fas fa-check-circle',
    etiqueta: 'Periodo vigente',
    mensaje: `Trabajando sobre el periodo "${periodoActivo.value.nombre}".`
  }
})

// Catálogo de accesos con control por rol
const catalogoAccesos = [
  {
    id: 'horario-profesor-alumno',
    titulo: 'Horario profesor-alumno',
    descripcion: 'Asignación de profesores, materias, aulas y grupos',
    ruta: '/horarios-profesor-alumno',
    icono: 'fas fa-calendar-check',
    color: 'blue',
    roles: ['admin', 'coordinador']
  },
  {
    id: 'grupos',
    titulo: 'Grupos',
    descripcion: 'Administrar grupos y turnos',
    ruta: '/grupos',
    icono: 'fas fa-users',
    color: 'orange',
    roles: ['admin', 'coordinador']
  },
  {
    id: 'profesores',
    titulo: 'Profesores',
    descripcion: 'Plantilla y disponibilidad',
    ruta: '/profesores',
    icono: 'fas fa-chalkboard-teacher',
    color: 'purple',
    roles: ['admin', 'coordinador']
  },
  {
    id: 'aulas',
    titulo: 'Aulas y Edificios',
    descripcion: 'Espacios físicos disponibles',
    ruta: '/aulas',
    icono: 'fas fa-building',
    color: 'green',
    roles: ['admin', 'coordinador']
  },
  {
    id: 'horarios',
    titulo: 'Gestión de Horarios',
    descripcion: 'Consultar y asignar horarios',
    ruta: '/horarios-escolares',
    icono: 'fas fa-calendar-alt',
    color: 'blue',
    roles: ['admin', 'coordinador']
  },
  {
    id: 'materias',
    titulo: 'Materias',
    descripcion: 'Catálogo de asignaturas',
    ruta: '/materias',
    icono: 'fas fa-book',
    color: 'orange',
    roles: ['admin']
  },
  {
    id: 'usuarios',
    titulo: 'Usuarios y Roles',
    descripcion: 'Cuentas y accesos del sistema',
    ruta: '/usuarios',
    icono: 'fas fa-user-shield',
    color: 'purple',
    roles: ['admin']
  }
]

const opcionesDisponiblesPorRol = computed(() =>
  catalogoAccesos.filter((item) => item.roles.includes(rolActual.value))
)

const storageKey = computed(() => `cronos_shortcuts_${rolActual.value}`)

const obtenerDefecto = () =>
  opcionesDisponiblesPorRol.value.slice(0, 4).map((item) => item.id)

const idsSeleccionados = ref([])
const seleccionTemporal = ref([])
const modalAbierto = ref(false)

const cargarAccesosGuardados = () => {
  const permitidos = new Set(opcionesDisponiblesPorRol.value.map((i) => i.id))
  try {
    const raw = localStorage.getItem(storageKey.value)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        idsSeleccionados.value = parsed
          .filter((id) => permitidos.has(id))
          .slice(0, 4)
        return
      }
    }
  } catch {
    // Usa valores por defecto si falla el parseo
  }
  idsSeleccionados.value = obtenerDefecto()
}

const accesosActivos = computed(() =>
  idsSeleccionados.value
    .slice(0, 4)
    .map((id) => opcionesDisponiblesPorRol.value.find((op) => op.id === id))
    .filter(Boolean)
)

const espaciosLibres = computed(() => Math.max(0, 4 - accesosActivos.value.length))

const abrirModal = () => {
  seleccionTemporal.value = [...idsSeleccionados.value].slice(0, 4)
  modalAbierto.value = true
}

const cerrarModal = () => {
  modalAbierto.value = false
}

const toggleAcceso = (id) => {
  const idx = seleccionTemporal.value.indexOf(id)
  if (idx !== -1) {
    seleccionTemporal.value.splice(idx, 1)
  } else if (seleccionTemporal.value.length < 4) {
    seleccionTemporal.value.push(id)
  }
}

const restablecerPorDefecto = () => {
  seleccionTemporal.value = obtenerDefecto()
}

const guardarAccesos = () => {
  const limpia = seleccionTemporal.value.slice(0, 4)
  idsSeleccionados.value = limpia
  localStorage.setItem(storageKey.value, JSON.stringify(limpia))
  modalAbierto.value = false
}

// Gráficas
const maxTurno = computed(() =>
  Math.max(1, ...seriesTurno.value.map((t) => t.cantidad))
)

const porcentajeTurno = (cantidad) =>
  Math.round((cantidad / maxTurno.value) * 100)

const coberturaPorcentaje = computed(() => {
  if (!stats.value.grupos) return 0
  return Math.min(
    100,
    Math.round((gruposConHorario.value / stats.value.grupos) * 100)
  )
})

const circunferencia = 2 * Math.PI * 46
const dashOffset = computed(
  () => circunferencia - (coberturaPorcentaje.value / 100) * circunferencia
)

// Sincronización con backend NestJS
const obtenerToken = () =>
  localStorage.getItem('cronos_token') ||
  localStorage.getItem('token') ||
  localStorage.getItem('access_token') ||
  localStorage.getItem('accessToken') ||
  ''

const fetchJson = async (path) => {
  const token = obtenerToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }

  const res = await fetch(`${API_URL}${path}`, { headers })
  if (!res.ok) {
    throw new Error(`Error ${res.status} en ${path}`)
  }
  return res.json()
}

const extraerLista = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.results)) return payload.results
  return []
}

const deduplicarPorId = (lista) => {
  const mapa = new Map()
  lista.forEach((item, idx) => {
    const clave = item?.id ?? item?._id ?? `idx-${idx}`
    if (!mapa.has(clave)) {
      mapa.set(clave, item)
    }
  })
  return Array.from(mapa.values())
}

const ejecutarEnLotes = async (items, fn, tamanoLote = 5, esperaMs = 250) => {
  const resultados = []
  for (let i = 0; i < items.length; i += tamanoLote) {
    const lote = items.slice(i, i + tamanoLote)
    const resLote = await Promise.allSettled(lote.map(fn))
    resultados.push(...resLote)
    if (i + tamanoLote < items.length) {
      await new Promise((resolve) => setTimeout(resolve, esperaMs))
    }
  }
  return resultados
}

const obtenerCitasPsicologicas = async (profesores) => {
  try {
    const data = await fetchJson('/citas-psicologia')
    return deduplicarPorId(extraerLista(data))
  } catch {
    // Fallback por profesor psicólogo
  }

  const psicologos = Array.isArray(profesores)
    ? profesores.filter(
        (p) =>
          p?.es_psicologo === true ||
          p?.es_psicologo === 1 ||
          String(p?.es_psicologo).toLowerCase() === 'true'
      )
    : []

  if (psicologos.length === 0) return []

  const resultados = await ejecutarEnLotes(psicologos, (p) => {
    const id = p?.id ?? p?.id_profesor ?? p?.id_rol
    if (!id) return Promise.resolve([])
    return fetchJson(`/citas-psicologia/profesor/${id}`).then(extraerLista)
  })

  return deduplicarPorId(
    resultados.filter((r) => r.status === 'fulfilled').flatMap((r) => r.value)
  )
}

const obtenerAsesorias = async (profesores) => {
  try {
    const data = await fetchJson('/asesorias')
    return deduplicarPorId(extraerLista(data))
  } catch {
    // Fallback por profesor
  }

  if (!Array.isArray(profesores) || profesores.length === 0) return []

  const resultados = await ejecutarEnLotes(profesores, (p) => {
    const id = p?.id ?? p?.id_profesor ?? p?.id_rol
    if (!id) return Promise.resolve([])
    return fetchJson(`/asesorias/profesor/${id}`).then(extraerLista)
  })

  return deduplicarPorId(
    resultados.filter((r) => r.status === 'fulfilled').flatMap((r) => r.value)
  )
}

const calcularDiasRestantes = (fechaFin) => {
  if (!fechaFin) return null
  const fin = new Date(fechaFin)
  if (Number.isNaN(fin.getTime())) return null
  const hoy = new Date()
  const diffMs = fin.getTime() - hoy.getTime()
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
}

const cargarDashboardReal = async () => {
  cargandoDatos.value = true
  errorDatos.value = ''

  try {
    const [
      resEstudiantes,
      resProfesores,
      resGrupos,
      resAsignaturas,
      resPeriodos,
      resHorariosAsignados
    ] = await Promise.allSettled([
      fetchJson('/estudiantes'),
      fetchJson('/profesores'),
      fetchJson('/grupos'),
      fetchJson('/asignaturas'),
      fetchJson('/periodos'),
      fetchJson('/horario-profesor-asignatura')
    ])

    const estudiantes =
      resEstudiantes.status === 'fulfilled' ? extraerLista(resEstudiantes.value) : []
    const profesores =
      resProfesores.status === 'fulfilled' ? extraerLista(resProfesores.value) : []
    const grupos =
      resGrupos.status === 'fulfilled' ? extraerLista(resGrupos.value) : []
    const asignaturas =
      resAsignaturas.status === 'fulfilled' ? extraerLista(resAsignaturas.value) : []
    const periodos =
      resPeriodos.status === 'fulfilled' ? extraerLista(resPeriodos.value) : []
    const horariosAsignados =
      resHorariosAsignados.status === 'fulfilled'
        ? extraerLista(resHorariosAsignados.value)
        : []

    const citasPsi = await obtenerCitasPsicologicas(profesores)
    const asesoriasLista = await obtenerAsesorias(profesores)

    citasPsicologicasRaw.value = citasPsi
    asesoriasRaw.value = asesoriasLista

    stats.value = {
      alumnos:
        resEstudiantes.status === 'fulfilled'
          ? (resEstudiantes.value?.total ?? estudiantes.length)
          : 0,
      profesores:
        resProfesores.status === 'fulfilled'
          ? (resProfesores.value?.total ?? profesores.length)
          : 0,
      grupos:
        resGrupos.status === 'fulfilled'
          ? (resGrupos.value?.total ?? grupos.length)
          : 0,
      materias:
        resAsignaturas.status === 'fulfilled'
          ? (resAsignaturas.value?.total ?? asignaturas.length)
          : 0
    }

    if (grupos.length > 0) {
      const conteoTurnos = new Map()
      for (const g of grupos) {
        const nombreTurno =
          g.turno?.nombre ||
          g.nombre_turno ||
          (g.id_turno ? `Turno ${g.id_turno}` : 'Sin turno')
        conteoTurnos.set(nombreTurno, (conteoTurnos.get(nombreTurno) || 0) + 1)
      }
      seriesTurno.value = Array.from(conteoTurnos.entries()).map(([nombre, cantidad]) => ({
        nombre,
        cantidad
      }))
    } else {
      seriesTurno.value = []
    }

    if (grupos.length > 0 && horariosAsignados.length > 0) {
      const idsGruposConHorario = new Set(
        horariosAsignados
          .map((h) => h.id_grupo ?? h.grupo?.id)
          .filter((id) => id !== undefined && id !== null)
      )
      gruposConHorario.value = idsGruposConHorario.size
    } else {
      gruposConHorario.value = 0
    }

    if (periodos.length > 0) {
      const activo = periodos.find((p) => Boolean(p.activo))
      const seleccionado = activo || periodos[0]
      periodoActivo.value = {
        nombre: seleccionado.nombre || 'Periodo actual',
        esActivo: Boolean(seleccionado.activo),
        diasRestantes: calcularDiasRestantes(
          seleccionado.fechaFin ?? seleccionado.fecha_fin
        )
      }
    } else {
      periodoActivo.value = null
    }

    const gruposSinHorarioCount = Math.max(0, grupos.length - gruposConHorario.value)
    pendientesOperativos.value = [
      {
        id: 'grupos-incompletos',
        texto: 'Grupos sin horario asignado',
        cantidad: gruposSinHorarioCount,
        severidad: gruposSinHorarioCount > 0 ? 'alert' : 'info',
        ruta: '/horarios-profesor-alumno'
      },
      {
        id: 'plantilla-docente',
        texto: 'Docentes activos registrados',
        cantidad: profesores.length,
        severidad: 'warning',
        ruta: '/profesores'
      },
      {
        id: 'catalogo-materias',
        texto: 'Asignaturas en catálogo',
        cantidad: asignaturas.length,
        severidad: 'info',
        ruta: '/materias'
      }
    ]

    const todosFallaron = [
      resEstudiantes,
      resProfesores,
      resGrupos,
      resAsignaturas,
      resPeriodos,
      resHorariosAsignados
    ].every((r) => r.status === 'rejected')

    if (todosFallaron) {
      errorDatos.value = 'No se pudo conectar con el servidor para obtener los datos.'
    }
  } catch (err) {
    errorDatos.value = 'Ocurrió un error al cargar los datos del dashboard.'
    console.error(err)
  } finally {
    cargandoDatos.value = false
  }
}

const actualizarReloj = () => {
  const ahora = new Date()
  horaActual.value = ahora.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
  const opciones = { weekday: 'long', day: 'numeric', month: 'long' }
  const fecha = ahora.toLocaleDateString('es-MX', opciones)
  fechaActual.value = fecha.charAt(0).toUpperCase() + fecha.slice(1)
}

onMounted(() => {
  cargarAccesosGuardados()
  cargarDashboardReal()
  actualizarReloj()
  timer = setInterval(actualizarReloj, 60000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.dashboard-view {
  max-width: 1100px;
  margin: 0 auto;
}

.sync-banner {
  margin: 0 0 20px 0;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  background: rgba(234, 88, 12, 0.12);
  color: #ea580c;
  border: 1px solid rgba(234, 88, 12, 0.3);
}

/* ===== HEADER ===== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
  transition: border-color 0.3s;
}

.page-header h1 {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0 0 8px 0;
  text-align: left;
}

.page-header p {
  color: var(--text-muted);
  margin: 0;
  font-size: 1rem;
}

.date-box {
  text-align: right;
}

.date-box .date {
  display: block;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
}

.date-box .time {
  font-size: 0.9rem;
  color: #3ABEF9;
  font-weight: 700;
}

/* ===== TARJETAS DE ESTADÍSTICAS ===== */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 24px;
}

.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-card);
  transition: transform 0.2s, box-shadow 0.2s, background-color 0.3s, border-color 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.05);
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.stat-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-muted);
}

.stat-icon,
.shortcut-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.blue { background: #f0f9ff; color: #0284c7; }
.purple { background: #f5f3ff; color: #7c3aed; }
.orange { background: #fff7ed; color: #ea580c; }
.green { background: #ecfdf5; color: #059669; }

[data-theme="dark"] .blue { background: rgba(2, 132, 199, 0.2); color: #38bdf8; }
[data-theme="dark"] .purple { background: rgba(124, 58, 237, 0.2); color: #a78bfa; }
[data-theme="dark"] .orange { background: rgba(234, 88, 12, 0.2); color: #fb923c; }
[data-theme="dark"] .green { background: rgba(5, 150, 105, 0.2); color: #34d399; }

.stat-value {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1;
  margin-bottom: 8px;
}

.stat-desc {
  font-size: 0.8rem;
  color: var(--text-light);
}

/* ===== ACCESOS DIRECTOS ===== */
.shortcuts-section {
  margin-top: 32px;
}

.section-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.section-top h2 {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 4px 0;
}

.section-top p {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin: 0;
}

.shortcuts-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.shortcut-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  box-shadow: var(--shadow-card);
  transition: transform 0.2s, border-color 0.2s;
}

.shortcut-card:hover {
  transform: translateY(-2px);
  border-color: #3ABEF9;
}

.shortcut-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.shortcut-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shortcut-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shortcut-arrow {
  color: var(--text-light);
  font-size: 0.85rem;
}

.shortcut-empty {
  background: transparent;
  border: 1px dashed var(--border-color);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
}

.shortcut-empty:hover {
  border-color: #3ABEF9;
  color: #3ABEF9;
}

/* ===== GRÁFICA DE CITAS Y ASESORÍAS ===== */
.services-analytics-section {
  margin-top: 28px;
}

.services-header {
  flex-wrap: wrap;
}

.timeframe-switch {
  display: inline-flex;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 4px;
  gap: 4px;
}

.tf-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tf-btn:hover {
  color: var(--text-main);
}

.tf-btn.active {
  background: #3ABEF9;
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(58, 190, 249, 0.25);
}

.services-kpis {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.service-kpi {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 10px 14px;
}

.service-kpi small {
  display: block;
  font-size: 0.74rem;
  color: var(--text-muted);
}

.service-kpi strong {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-main);
}

.kpi-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.kpi-dot.psi { background: #8b5cf6; }
.kpi-dot.ase { background: #3ABEF9; }
.kpi-dot.peak { background: #10b981; }

.grouped-chart-wrap {
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 14px;
}

.legend-tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-main);
}

.legend-square {
  width: 11px;
  height: 11px;
  border-radius: 3px;
  display: inline-block;
}

.legend-square.psi { background: #8b5cf6; }
.legend-square.ase { background: #3ABEF9; }

.grouped-bars-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(74px, 1fr));
  gap: 12px;
  align-items: end;
}

.bucket-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.bars-pair {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 6px;
  height: 150px;
  width: 100%;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color);
}

.bar-unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  width: 22px;
}

.bar-num {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.bar-pillar-track {
  width: 100%;
  height: 118px;
  display: flex;
  align-items: flex-end;
  background: rgba(148, 163, 184, 0.14);
  border-radius: 6px 6px 2px 2px;
  overflow: hidden;
}

.bar-pillar {
  width: 100%;
  border-radius: 6px 6px 2px 2px;
  transition: height 0.35s ease;
}

.bar-pillar.psi {
  background: linear-gradient(180deg, #a78bfa 0%, #7c3aed 100%);
}

.bar-pillar.ase {
  background: linear-gradient(180deg, #3ABEF9 0%, #0284c7 100%);
}

.bucket-label {
  margin-top: 8px;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-main);
}

.bucket-sublabel {
  font-size: 0.68rem;
  color: var(--text-muted);
}

/* ===== GRÁFICAS ===== */
.analytics-grid {
  margin-top: 24px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.panel-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-card);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-main);
}

.panel-badge {
  font-size: 0.8rem;
  font-weight: 700;
  color: #3ABEF9;
}

.empty-chart-msg {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.bar-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 6px;
}

.bar-label {
  color: var(--text-main);
  font-weight: 600;
}

.bar-val {
  color: var(--text-muted);
}

.bar-track {
  height: 10px;
  border-radius: 999px;
  background: var(--border-color);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: #3ABEF9;
  transition: width 0.3s ease;
}

.donut-wrap {
  display: flex;
  align-items: center;
  gap: 24px;
}

.donut-svg {
  width: 110px;
  height: 110px;
  flex-shrink: 0;
}

.donut-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.donut-text strong {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--text-main);
}

.donut-text span {
  font-size: 0.85rem;
  color: var(--text-muted);
}

/* ===== ESTADO Y PENDIENTES RÁPIDOS ===== */
.status-section {
  margin-top: 24px;
}

.status-subtitle {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.period-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
}

.period-pill.ok {
  background: rgba(5, 150, 105, 0.12);
  color: #059669;
}

.period-pill.warning {
  background: rgba(234, 88, 12, 0.12);
  color: #ea580c;
}

.period-pill.alert {
  background: rgba(220, 38, 38, 0.12);
  color: #dc2626;
}

[data-theme="dark"] .period-pill.ok { color: #34d399; }
[data-theme="dark"] .period-pill.warning { color: #fb923c; }
[data-theme="dark"] .period-pill.alert { color: #f87171; }

.status-columns {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  margin-top: 8px;
}

.status-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.block-label {
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-light);
}

.block-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-main);
}

.block-desc {
  margin: 0;
  font-size: 0.84rem;
  color: var(--text-muted);
  line-height: 1.4;
}

.inline-link {
  margin-top: 4px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #3ABEF9;
  text-decoration: none;
}

.pending-list,
.activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pending-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  font-size: 0.84rem;
  color: var(--text-main);
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  transition: border-color 0.2s;
}

.pending-link:hover {
  border-color: #3ABEF9;
}

.pending-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.pending-dot.alert { background: #dc2626; }
.pending-dot.warning { background: #ea580c; }
.pending-dot.info { background: #3ABEF9; }

.pending-text {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pending-count {
  font-size: 0.82rem;
  color: #3ABEF9;
}

.activity-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color);
}

.activity-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.activity-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.activity-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-main);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-title:hover {
  color: #3ABEF9;
}

.activity-meta {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.activity-go {
  color: var(--text-muted);
  font-size: 0.82rem;
  text-decoration: none;
}

.activity-go:hover {
  color: #3ABEF9;
}

/* ===== BOTONES Y MODAL ===== */
.btn-outline,
.btn-primary,
.btn-close {
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-outline {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 8px 14px;
}

.btn-outline:hover {
  border-color: #3ABEF9;
}

.btn-primary {
  background: #3ABEF9;
  border: 1px solid #3ABEF9;
  color: #ffffff;
  padding: 8px 16px;
}

.btn-close {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 6px;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 50;
}

.modal-card {
  width: 100%;
  max-width: 520px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 24px;
  box-shadow: var(--shadow-card);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.modal-header h3 {
  margin: 0 0 4px 0;
  color: var(--text-main);
}

.modal-header p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.modal-counter {
  margin: 14px 0 12px 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 280px;
  overflow-y: auto;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  cursor: pointer;
}

.option-item.selected {
  border-color: #3ABEF9;
}

.option-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-body {
  display: flex;
  flex-direction: column;
}

.option-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-main);
}

.option-desc {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.modal-footer {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.modal-actions-right {
  display: flex;
  gap: 10px;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 960px) {
  .shortcuts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .analytics-grid,
  .status-columns,
  .services-kpis {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .date-box {
    text-align: left;
  }
}

@media (max-width: 560px) {
  .shortcuts-grid {
    grid-template-columns: 1fr;
  }
}
</style>