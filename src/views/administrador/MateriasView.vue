<template>
  <div class="app-layout">
    <Teleport to="body">
      <div v-if="cargandoAccion" class="cronos-loading">
        <div class="cronos-spinner"></div>
        <p>Procesando solicitud...</p>
      </div>
    </Teleport>

    <main class="profesores-main">
      <!-- HEADER -->
      <div class="profesores-header">
        <button @click="goBack" class="btn-back-icon" title="Volver al Dashboard">
          <i class="fas fa-arrow-left"></i>
        </button>
        <div class="header-text">
          <div class="header-eyebrow">
            <span class="dot"></span> GESTIÓN CURRICULAR
          </div>
          <h1>Directorio de Asignaturas</h1>
          <p>{{ materiasFiltradas.length }} {{ materiasFiltradas.length === 1 ? 'asignatura' : 'asignaturas' }} · Administración de materias y planes de estudio</p>
        </div>
        <div class="header-spacer"></div>
      </div>

      <!-- TOOLBAR -->
      <div class="toolbar">
        <div class="tabs">
          <button
            type="button"
            @click="cambiarTipoFiltro('todos')"
            :class="['tab', { active: tipoFiltro === 'todos' }]"
          >
            <i class="fas fa-book"></i>
            <span>Todas</span>
            <span class="tab-count">{{ contarPorTipo('todos') }}</span>
          </button>
          <button
            type="button"
            @click="cambiarTipoFiltro('tronco_comun')"
            :class="['tab', { active: tipoFiltro === 'tronco_comun' }]"
          >
            <i class="fas fa-layer-group"></i>
            <span>Tronco Común</span>
            <span class="tab-count">{{ contarPorTipo('tronco_comun') }}</span>
          </button>
          <button
            type="button"
            @click="cambiarTipoFiltro('especialidad')"
            :class="['tab', { active: tipoFiltro === 'especialidad' }]"
          >
            <i class="fas fa-star"></i>
            <span>Especialidad</span>
            <span class="tab-count">{{ contarPorTipo('especialidad') }}</span>
          </button>
        </div>

        <div class="toolbar-actions">
          <button type="button" class="btn-icon" title="Descargar plantilla" @click="descargarPlantilla">
            <i class="fas fa-download"></i>
          </button>
          <button type="button" class="btn-icon" title="Importar Excel" @click="triggerFileInput">
            <i class="fas fa-file-arrow-up"></i>
          </button>
          <input
            type="file"
            ref="fileInputRef"
            style="display: none"
            accept=".xlsx, .xls, .csv"
            @change="procesarArchivoExcel"
          />
          <button type="button" class="btn-primary" @click="abrirFormularioNuevo">
            <i class="fas fa-plus"></i> Nueva Materia
          </button>
        </div>
      </div>

      <!-- BUSCADOR -->
      <div class="search-bar">
        <i class="fas fa-search"></i>
        <input
          v-model="terminoBusqueda"
          @input="paginaActual = 1"
          type="text"
          placeholder="Buscar por nombre, abreviatura o división…"
        />
        <button v-if="terminoBusqueda" type="button" @click="limpiarBusqueda" class="clear-search">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <!-- LOADING -->
      <div v-if="cargando" class="loading-container">
        <div class="spinner-modern"></div>
        <p>Cargando asignaturas…</p>
      </div>

      <!-- TABLA -->
      <div class="tabla-wrap" v-else-if="materiasFiltradas.length > 0">
        <table class="tabla">
          <thead>
            <tr>
              <th>Asignatura</th>
              <th>Tipo</th>
              <th>Divisiones</th>
              <th>Hrs. Semanales</th>
              <th class="col-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="materia in materiasPaginadas" :key="materia.id">
              <td data-label="Asignatura">
                <div class="persona">
                  <div class="avatar" :style="{ backgroundColor: materia.color_identificador || '#3ABEF9' }">
                    {{ (materia.nombre || '?').charAt(0).toUpperCase() }}
                  </div>
                  <div class="persona-info">
                    <span class="persona-nombre">{{ materia.nombre }}</span>
                    <span class="persona-titulo">{{ materia.abreviatura || 'Sin abreviatura' }}</span>
                  </div>
                </div>
              </td>
              <td data-label="Tipo">
                <span :class="['chip', materia.tipo === 'especialidad' ? 'chip-psi' : 'chip-division']">
                  <i :class="materia.tipo === 'especialidad' ? 'fas fa-star' : 'fas fa-layer-group'"></i>
                  {{ materia.tipo === 'especialidad' ? 'Especialidad' : 'Tronco común' }}
                </span>
              </td>
              <td data-label="Divisiones">
                <span
                  v-if="materia.divisiones && materia.divisiones.length > 0"
                  class="chip chip-prof"
                  :title="materia.divisiones.map(d => d.nombre).join(', ')"
                >
                  {{ materia.divisiones.length }} {{ materia.divisiones.length === 1 ? 'división' : 'divisiones' }}
                </span>
                <span v-else class="chip chip-prof">—</span>
              </td>
              <td data-label="Hrs. Semanales">
                <span class="chip chip-turno">{{ materia.horas_semanales ?? 0 }} hrs</span>
              </td>
              <td data-label="Acciones" class="col-acciones">
                <div class="acciones">
                  <button type="button" @click="editarMateria(materia)" title="Editar">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button type="button" @click="eliminarMateria(materia.id)" title="Eliminar" class="danger">
                    <i class="fas fa-trash-alt"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- PAGINACIÓN -->
        <footer class="pagination">
          <div class="pagination-info">
            Mostrando
            <b>{{ rangoInicio }}–{{ rangoFin }}</b>
            de
            <b>{{ totalRegistros }}</b>
            {{ totalRegistros === 1 ? 'materia' : 'materias' }}
          </div>

          <div class="pagination-controls">
            <label class="page-size">
              <span>Filas:</span>
              <select v-model.number="porPagina" @change="paginaActual = 1">
                <option :value="8">8</option>
                <option :value="15">15</option>
                <option :value="25">25</option>
                <option :value="50">50</option>
              </select>
            </label>

            <button type="button" class="page-btn" :disabled="paginaActual === 1" @click="paginaActual = 1" title="Primera">
              <i class="fas fa-angle-double-left"></i>
            </button>
            <button type="button" class="page-btn" :disabled="paginaActual === 1" @click="paginaActual--" title="Anterior">
              <i class="fas fa-angle-left"></i>
            </button>

            <template v-for="(p, idx) in paginasVisibles" :key="idx">
              <span v-if="p === '...'" class="page-dots">…</span>
              <button v-else type="button" :class="['page-btn', { active: p === paginaActual }]" @click="paginaActual = p">
                {{ p }}
              </button>
            </template>

            <button type="button" class="page-btn" :disabled="paginaActual === totalPaginas" @click="paginaActual++" title="Siguiente">
              <i class="fas fa-angle-right"></i>
            </button>
            <button type="button" class="page-btn" :disabled="paginaActual === totalPaginas" @click="paginaActual = totalPaginas" title="Última">
              <i class="fas fa-angle-double-right"></i>
            </button>
          </div>
        </footer>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-folder-open"></i>
        </div>
        <h3>{{ terminoBusqueda || tipoFiltro !== 'todos' ? 'Sin coincidencias' : 'Sin registros aún' }}</h3>
        <p>No se encontraron asignaturas que coincidan con los criterios actuales.</p>
        <div class="empty-actions">
          <button
            v-if="terminoBusqueda || tipoFiltro !== 'todos'"
            type="button"
            class="btn-secondary"
            @click="limpiarFiltros"
          >
            <i class="fas fa-rotate-left"></i> Limpiar filtros
          </button>
          <button type="button" class="btn-primary" @click="abrirFormularioNuevo">
            <i class="fas fa-plus"></i> Crear el primero
          </button>
        </div>
      </div>
    </main>

    <!-- MODAL -->
    <div v-if="mostrarFormulario" class="form-overlay" @click.self="cerrarFormulario">
      <div class="form-modal">
        <div class="modal-header">
          <div class="modal-eyebrow">{{ modoEdicion ? 'EDITAR' : 'NUEVO REGISTRO' }}</div>
          <h2>{{ modoEdicion ? 'Actualizar' : 'Registrar' }} asignatura</h2>
          <button type="button" class="close-btn" @click="cerrarFormulario">×</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="guardarMateria">
            <div class="form-grid">
              <div class="field full-width">
                <label>Nombre de la Asignatura *</label>
                <input v-model="formMateria.nombre" type="text" placeholder="Ej. Matemáticas Discretas" required />
              </div>

              <div class="field">
                <label>Abreviatura *</label>
                <input v-model="formMateria.abreviatura" type="text" placeholder="Ej. MDI" maxlength="10" required />
              </div>

              <div class="field">
                <label>Tipo de Asignatura *</label>
                <select v-model="formMateria.tipo" required>
                  <option value="" disabled>Seleccione el tipo</option>
                  <option value="tronco_comun">Tronco común</option>
                  <option value="especialidad">Especialidad</option>
                </select>
              </div>

              <div class="field full-width">
                <label>Divisiones Académicas (Selecciona una o más)</label>
                <div class="divisiones-checkbox-grid">
                  <label v-for="division in divisiones" :key="division.id" class="checkbox-card-item">
                    <input
                      type="checkbox"
                      :value="division.id"
                      v-model="formMateria.division_ids"
                    />
                    <span>{{ division.nombre }}</span>
                  </label>
                </div>
              </div>

              <div class="field">
                <label>Color Identificador</label>
                <div class="color-picker-wrapper">
                  <input type="color" v-model="formMateria.color_identificador" class="color-pointer" />
                  <span class="color-hex-text">{{ formMateria.color_identificador }}</span>
                </div>
              </div>

              <div class="field">
                <label>Horas Semanales *</label>
                <input type="number" v-model.number="formMateria.horas_semanales" min="0" required />
              </div>

              <div class="field">
                <label>Duración Mínima por Bloque (hrs) *</label>
                <input type="number" v-model.number="formMateria.duracion_bloque_horas_min" min="1" required />
              </div>

              <div class="field">
                <label>Duración Máxima por Bloque (hrs) *</label>
                <input
                  type="number"
                  v-model.number="formMateria.duracion_bloque_horas_max"
                  :min="formMateria.duracion_bloque_horas_min || 1"
                  required
                />
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn-secondary" @click="cerrarFormulario">Cancelar</button>
              <button type="submit" class="btn-primary">
                <i class="fas fa-check"></i>
                {{ modoEdicion ? 'Guardar cambios' : 'Crear registro' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import axios from '../../utils/axios-config'
import Swal from 'sweetalert2'
import '../../assets/styles.css'

const router = useRouter()
const goBack = () => router.back()

const API_URL = `/asignaturas`
const API_DIVISIONES = `/divisiones`

/* ============ ESTADO ============ */
const materias = ref([])
const divisiones = ref([])
const mostrarFormulario = ref(false)
const modoEdicion = ref(false)
const materiaEditando = ref(null)
const tipoFiltro = ref('todos')
const terminoBusqueda = ref('')
const cargando = ref(false)
const cargandoAccion = ref(false)
const fileInputRef = ref(null)

/* ============ PAGINACIÓN ============ */
const paginaActual = ref(1)
const porPagina = ref(15)

/* ============ HELPERS ============ */
const extraerArreglo = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items
  return []
}

const normalizarMateria = (m) => ({
  ...m,
  color_identificador: m.color_identificador ?? m.colorIdentificador ?? '#88B7F3',
  horas_semanales: Number(m.horas_semanales ?? m.horasSemanales ?? 0),
  duracion_bloque_horas_min: Number(m.duracion_bloque_horas_min ?? m.duracionBloqueHorasMin ?? 1),
  duracion_bloque_horas_max: Number(m.duracion_bloque_horas_max ?? m.duracionBloqueHorasMax ?? 2),
})

const escapeHtml = (valor) =>
  String(valor ?? '')
    .replace(/&/g, String.fromCharCode(38) + 'amp;')
    .replace(/</g, String.fromCharCode(38) + 'lt;')
    .replace(/>/g, String.fromCharCode(38) + 'gt;')
    .replace(/"/g, String.fromCharCode(38) + 'quot;')
    .replace(/'/g, String.fromCharCode(38) + '#39;')

const contarPorTipo = (key) => {
  if (key === 'todos') return materias.value.length
  return materias.value.filter(m => m.tipo === key).length
}

const cambiarTipoFiltro = (key) => {
  tipoFiltro.value = key
  paginaActual.value = 1
}

const limpiarBusqueda = () => {
  terminoBusqueda.value = ''
  paginaActual.value = 1
}

const limpiarFiltros = () => {
  terminoBusqueda.value = ''
  tipoFiltro.value = 'todos'
  paginaActual.value = 1
}

/* ============ SWAL ============ */
const swalBase = {
  position: 'center',
  heightAuto: false,
  background: 'var(--bg-card)',
  color: 'var(--text-main)',
  backdrop: 'rgba(15, 23, 42, 0.45)',
  confirmButtonColor: '#3ABEF9',
  cancelButtonColor: '#94a3b8',
}
const mensajeDeError = (err, porDefecto) => {
  const m = err?.response?.data?.message
  return Array.isArray(m) ? m.join(', ') : m || porDefecto
}
const alertaExito = (titulo, texto = '') =>
  Swal.fire({ ...swalBase, icon: 'success', title: titulo, text: texto, timer: 2000, showConfirmButton: false })
const alertaError = (texto, titulo = 'Algo salió mal') =>
  Swal.fire({ ...swalBase, icon: 'error', title: titulo, text: texto, confirmButtonText: 'Entendido' })
const alertaConfirmar = (titulo, texto) =>
  Swal.fire({
    ...swalBase,
    icon: 'warning',
    title: titulo,
    text: texto,
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc2626',
    reverseButtons: true,
  })

/* ============ FORM ============ */
const formMateria = ref({
  nombre: '',
  abreviatura: '',
  tipo: '',
  division_ids: [],
  color_identificador: '#88B7F3',
  horas_semanales: 0,
  duracion_bloque_horas_min: 1,
  duracion_bloque_horas_max: 2
})

/* ============ FILTRADO Y PAGINACIÓN ============ */
const materiasFiltradas = computed(() => {
  let filtradas = materias.value

  if (tipoFiltro.value === 'tronco_comun') {
    filtradas = filtradas.filter(m => m.tipo === 'tronco_comun')
  } else if (tipoFiltro.value === 'especialidad') {
    filtradas = filtradas.filter(m => m.tipo === 'especialidad')
  }

  if (terminoBusqueda.value.trim()) {
    const q = terminoBusqueda.value.toLowerCase().trim()
    filtradas = filtradas.filter(m => {
      const nombreMatch = m.nombre?.toLowerCase().includes(q)
      const abrevMatch = m.abreviatura?.toLowerCase().includes(q)
      const divisionMatch = m.divisiones?.some(d => d.nombre?.toLowerCase().includes(q))
      return nombreMatch || abrevMatch || divisionMatch
    })
  }

  return filtradas
})

const totalRegistros = computed(() => materiasFiltradas.value.length)
const totalPaginas = computed(() => Math.max(1, Math.ceil(totalRegistros.value / porPagina.value)))
const materiasPaginadas = computed(() => {
  const inicio = (paginaActual.value - 1) * porPagina.value
  return materiasFiltradas.value.slice(inicio, inicio + porPagina.value)
})

const rangoInicio = computed(() => totalRegistros.value === 0 ? 0 : (paginaActual.value - 1) * porPagina.value + 1)
const rangoFin = computed(() => Math.min(paginaActual.value * porPagina.value, totalRegistros.value))

const paginasVisibles = computed(() => {
  const total = totalPaginas.value
  const actual = paginaActual.value
  const delta = 1
  const rango = []
  const rangoConElipsis = []

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= actual - delta && i <= actual + delta)) {
      rango.push(i)
    }
  }

  let prev
  for (const page of rango) {
    if (prev) {
      if (page - prev === 2) rangoConElipsis.push(prev + 1)
      else if (page - prev > 2) rangoConElipsis.push('...')
    }
    rangoConElipsis.push(page)
    prev = page
  }
  return rangoConElipsis
})

watch([totalPaginas, porPagina], () => {
  if (paginaActual.value > totalPaginas.value) {
    paginaActual.value = totalPaginas.value
  }
})

/* ============ API ============ */
const obtenerMaterias = async () => {
  cargando.value = true
  try {
    const res = await axios.get(API_URL, { params: { _t: Date.now() } })
    materias.value = extraerArreglo(res.data).map(normalizarMateria)
  } catch (error) {
    console.error(error)
    await alertaError('No se pudieron cargar las materias')
  } finally {
    cargando.value = false
  }
}

const obtenerDivisiones = async () => {
  try {
    const res = await axios.get(API_DIVISIONES)
    divisiones.value = extraerArreglo(res.data)
  } catch (error) {
    console.warn('No se pudieron cargar las divisiones:', error)
  }
}

/* ============ PLANTILLA E IMPORTACIÓN EXCEL ============ */
const triggerFileInput = () => fileInputRef.value?.click()

const descargarPlantilla = async () => {
  cargandoAccion.value = true
  try {
    const res = await axios.get(`${API_URL}/plantilla`, { responseType: 'blob' })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plantilla_asignaturas.xlsx'
    a.click()
    URL.revokeObjectURL(url)
    alertaExito('Plantilla descargada')
  } catch (error) {
    await alertaError(mensajeDeError(error, 'No se pudo descargar la plantilla'))
  } finally {
    cargandoAccion.value = false
  }
}

const procesarArchivoExcel = async (event) => {
  const archivo = event.target.files?.[0]
  if (!archivo) return
  const fd = new FormData()
  fd.append('file', archivo)
  cargandoAccion.value = true

  try {
    const res = await axios.post(`${API_URL}/importar`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    const info = res.data?.data ?? res.data ?? {}
    const detallesErrores = Array.isArray(info.detallesErrores) ? info.detallesErrores : []

    let htmlErrores = ''
    if (detallesErrores.length > 0) {
      htmlErrores = `
        <div style="margin-top: 20px; border-top: 1px solid var(--border-color); padding-top: 15px; max-height: 250px; overflow-y: auto;">
          <h4 style="color: #ef4444; margin-bottom: 10px; font-size: 0.9rem; text-align: left;">Registros fallidos (${detallesErrores.length}):</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 0.8rem; text-align: left;">
            <thead>
              <tr style="background: var(--bg-hover); color: var(--text-muted);">
                <th style="padding: 8px; border: 1px solid var(--border-color);">Fila</th>
                <th style="padding: 8px; border: 1px solid var(--border-color);">Asignatura</th>
                <th style="padding: 8px; border: 1px solid var(--border-color);">Abreviatura</th>
                <th style="padding: 8px; border: 1px solid var(--border-color);">Motivo</th>
              </tr>
            </thead>
            <tbody>
              ${detallesErrores.map(err => `
                <tr>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: var(--text-muted);">${escapeHtml(err.fila)}</td>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: var(--text-main); font-weight: 500;">${escapeHtml(err.nombre)}</td>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: var(--text-main);">${escapeHtml(err.abreviatura)}</td>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: #ef4444;">${escapeHtml(err.motivo)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `
    }

    const filasLeidas = info.totalFilasLeidas ?? info.total ?? 0
    const insertados = info.totalInsertados ?? info.insertados ?? 0
    const duplicados = info.omitidosPorDuplicado ?? info.duplicados ?? 0
    const invalidos = info.omitidosPorDatosInvalidos ?? info.invalidos ?? detallesErrores.length

    await Swal.fire({
      ...swalBase,
      icon: detallesErrores.length > 0 ? 'warning' : 'success',
      title: 'Resumen de importación',
      html: `
        <div style="text-align:left; font-size:0.93rem; line-height:1.9;">
          <p>Filas leídas: <b>${escapeHtml(filasLeidas)}</b></p>
          <p>Agregados con éxito: <b style="color: #16a34a;">${escapeHtml(insertados)}</b></p>
          <p>Duplicados omitidos: <b>${escapeHtml(duplicados)}</b></p>
          <p>Inválidos: <b style="color: #ef4444;">${escapeHtml(invalidos)}</b></p>
          ${htmlErrores}
        </div>
      `,
      confirmButtonText: 'Entendido',
      width: '650px',
    })
    await obtenerMaterias()
  } catch (error) {
    await alertaError(mensajeDeError(error, 'No se pudo procesar el archivo.'), 'Error de importación')
  } finally {
    cargandoAccion.value = false
    event.target.value = ''
  }
}

/* ============ ACCIONES CRUD ============ */
const abrirFormularioNuevo = () => {
  modoEdicion.value = false
  materiaEditando.value = null
  formMateria.value = {
    nombre: '',
    abreviatura: '',
    tipo: tipoFiltro.value === 'especialidad' || tipoFiltro.value === 'tronco_comun' ? tipoFiltro.value : '',
    division_ids: [],
    color_identificador: '#88B7F3',
    horas_semanales: 0,
    duracion_bloque_horas_min: 1,
    duracion_bloque_horas_max: 2
  }
  mostrarFormulario.value = true
}

const editarMateria = (materia) => {
  modoEdicion.value = true
  materiaEditando.value = materia.id
  formMateria.value = {
    nombre: materia.nombre || '',
    abreviatura: materia.abreviatura || '',
    tipo: materia.tipo || '',
    division_ids: materia.divisiones ? materia.divisiones.map(d => d.id) : [],
    color_identificador: materia.color_identificador ?? materia.colorIdentificador ?? '#88B7F3',
    horas_semanales: Number(materia.horas_semanales ?? materia.horasSemanales ?? 0),
    duracion_bloque_horas_min: Number(materia.duracion_bloque_horas_min ?? materia.duracionBloqueHorasMin ?? 1),
    duracion_bloque_horas_max: Number(materia.duracion_bloque_horas_max ?? materia.duracionBloqueHorasMax ?? 2)
  }
  mostrarFormulario.value = true
}

const guardarMateria = async () => {
  const minBloque = Number(formMateria.value.duracion_bloque_horas_min) || 1
  const maxBloque = Number(formMateria.value.duracion_bloque_horas_max) || minBloque

  if (maxBloque < minBloque) {
    await alertaError('La duración máxima por bloque no puede ser menor que la mínima.')
    return
  }

  cargandoAccion.value = true
  const eraEdicion = modoEdicion.value
  const idEditado = materiaEditando.value
  const payload = {
    nombre: formMateria.value.nombre.trim(),
    abreviatura: formMateria.value.abreviatura.trim().toUpperCase(),
    tipo: formMateria.value.tipo,
    division_ids: formMateria.value.division_ids.map(id => Number(id)),
    color_identificador: formMateria.value.color_identificador,
    horas_semanales: Number(formMateria.value.horas_semanales) || 0,
    duracion_bloque_horas_min: minBloque,
    duracion_bloque_horas_max: maxBloque
  }

  try {
    if (eraEdicion) {
      const res = await axios.patch(`${API_URL}/${idEditado}`, payload)
      const actualizada = res.data?.data ?? res.data
      materias.value = materias.value.map(m =>
        m.id === idEditado
          ? normalizarMateria({
              ...m,
              ...payload,
              ...(typeof actualizada === 'object' && actualizada !== null ? actualizada : {}),
            })
          : m
      )
    } else {
      await axios.post(API_URL, payload)
    }
    cerrarFormulario()
    alertaExito(eraEdicion ? 'Actualizado' : 'Agregado')
    await obtenerMaterias()
  } catch (error) {
    await alertaError(mensajeDeError(error, 'Error al guardar la materia'))
  } finally {
    cargandoAccion.value = false
  }
}

const eliminarMateria = async (id) => {
  const confirm = await alertaConfirmar('¿Eliminar materia?', 'Esta acción no se puede deshacer.')
  if (!confirm.isConfirmed) return
  cargandoAccion.value = true
  try {
    await axios.delete(`${API_URL}/${id}`)
    alertaExito('Eliminado')
    await obtenerMaterias()
  } catch (error) {
    await alertaError(mensajeDeError(error, 'No se pudo eliminar la materia'))
  } finally {
    cargandoAccion.value = false
  }
}

const cerrarFormulario = () => {
  mostrarFormulario.value = false
  modoEdicion.value = false
  materiaEditando.value = null
}

onMounted(async () => {
  await obtenerDivisiones()
  await obtenerMaterias()
})
</script>

<style>
.cronos-loading {
  position: fixed; inset: 0;
  background: var(--bg-body);
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  z-index: 2000; color: var(--text-main); font-weight: 600;
  backdrop-filter: blur(4px);
  opacity: 0.9;
}
.cronos-spinner {
  width: 40px; height: 40px;
  border: 3px solid var(--border-color); border-top-color: #3ABEF9;
  border-radius: 50%; animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>

<style scoped>
/* ============ HEADER ============ */
.profesores-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; gap: 16px; }
.btn-back-icon {
  width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center;
  background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-color);
  border-radius: 10px; cursor: pointer; transition: all 0.15s ease; flex-shrink: 0;
}
.btn-back-icon:hover { color: #0284c7; border-color: #3ABEF9; }

.header-text { flex: 1; text-align: center; }
.header-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 0.7rem; font-weight: 700; color: #3ABEF9; letter-spacing: 0.12em; margin-bottom: 10px; }
.header-eyebrow .dot { width: 6px; height: 6px; border-radius: 50%; background: #3ABEF9; box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.2); }

.header-text h1 { font-size: 2rem; font-weight: 800; letter-spacing: -0.03em; color: var(--text-main); margin: 0 0 6px; line-height: 1.1; }
.header-text p { color: var(--text-muted); font-size: 0.92rem; margin: 0; }
.header-spacer { width: 40px; flex-shrink: 0; }

/* ============ TOOLBAR ============ */
.toolbar {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px;
  background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px;
  margin-bottom: 16px; flex-wrap: wrap; box-shadow: var(--shadow-card);
  transition: background-color 0.3s, border-color 0.3s;
}
.tabs { display: flex; gap: 2px; padding: 4px; background: var(--bg-tab); border-radius: 9px; flex-wrap: wrap; }
.tab { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border: none; background: transparent; border-radius: 6px; font-size: 0.85rem; font-weight: 500; color: var(--text-muted); cursor: pointer; transition: all 0.15s ease; font-family: inherit; }
.tab:hover { color: var(--text-main); }
.tab.active { background: var(--bg-card); color: var(--text-main); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06); font-weight: 600; }
.tab-count { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 18px; padding: 0 6px; background: #dbeafe; color: #1e40af; font-size: 0.7rem; font-weight: 700; border-radius: 5px; font-variant-numeric: tabular-nums; }
[data-theme="dark"] .tab-count { background: #1e3a8a; color: #bfdbfe; }
.tab.active .tab-count { background: rgba(58, 190, 249, 0.15); color: #0284c7; }
[data-theme="dark"] .tab.active .tab-count { background: rgba(58, 190, 249, 0.3); color: #7dd3fc; }

.toolbar-actions { display: flex; align-items: center; gap: 6px; padding-right: 4px; }
.btn-icon {
  width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center;
  background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-muted);
  border-radius: 8px; cursor: pointer; transition: all 0.15s ease;
}
.btn-icon:hover { background: var(--bg-hover); color: #0284c7; border-color: #3ABEF9; }
.btn-primary { display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px; background: #3ABEF9; color: #ffffff; border: 1px solid #3ABEF9; border-radius: 8px; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.15s ease; font-family: inherit; }
.btn-primary:hover { background: #0284c7; border-color: #0284c7; }
.btn-secondary { display: inline-flex; align-items: center; gap: 7px; background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-color); padding: 9px 16px; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.15s ease; font-family: inherit; }
.btn-secondary:hover { background: var(--bg-hover); color: var(--text-main); border-color: #3ABEF9; }

/* ============ BUSCADOR ============ */
.search-bar { position: relative; margin-bottom: 20px; }
.search-bar i { position: absolute; top: 50%; left: 16px; transform: translateY(-50%); color: var(--text-light); font-size: 0.9rem; pointer-events: none; }
.search-bar input {
  width: 100%; padding: 12px 44px 12px 44px; border: 1px solid var(--border-color); border-radius: 10px;
  font-size: 0.9rem; background: var(--bg-input); color: var(--text-main); outline: none; transition: all 0.15s ease;
  font-family: inherit; box-shadow: var(--shadow-card);
}
.search-bar input::placeholder { color: var(--text-light); }
.search-bar input:focus { border-color: #3ABEF9; box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.12); }
.clear-search { position: absolute; top: 50%; right: 10px; transform: translateY(-50%); background: transparent; border: none; color: var(--text-light); cursor: pointer; width: 26px; height: 26px; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
.clear-search:hover { background: var(--bg-hover); color: var(--text-main); }

/* ============ TABLA ============ */
.tabla-wrap {
  background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px;
  overflow: hidden; box-shadow: var(--shadow-card); transition: background-color 0.3s, border-color 0.3s;
}
.tabla { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
.tabla thead { background: var(--bg-hover); color: var(--text-muted); }
.tabla th { text-align: left; font-weight: 600; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; padding: 14px 20px; border-bottom: 1px solid var(--border-color); }
.tabla td { padding: 16px 20px; border-bottom: 1px solid var(--border-color); vertical-align: middle; }
.tabla tbody tr:last-child td { border-bottom: none; }
.tabla tbody tr { transition: background 0.12s ease; }
.tabla tbody tr:hover { background: var(--bg-hover); }

.persona { display: flex; align-items: center; gap: 12px; }
.avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 700; color: #ffffff; flex-shrink: 0; letter-spacing: 0.03em; }

.persona-info { display: flex; flex-direction: column; gap: 2px; line-height: 1.3; }
.persona-nombre { font-weight: 600; color: var(--text-main); font-size: 0.9rem; }
.persona-titulo { font-size: 0.76rem; color: var(--text-muted); }

.chip { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
.chip-division { background: #eff6ff; color: #1d4ed8; }
[data-theme="dark"] .chip-division { background: #1e3a8a; color: #bfdbfe; }
.chip-dot { width: 6px; height: 6px; border-radius: 50%; background: #3ABEF9; flex-shrink: 0; }
.chip-turno { background: #e0f2fe; color: #075985; }
[data-theme="dark"] .chip-turno { background: #0c4a6e; color: #bae6fd; }
.chip-prof { background: #f1f5f9; color: #334155; }
[data-theme="dark"] .chip-prof { background: #334155; color: #e2e8f0; }
.chip-psi  { background: #dbeafe; color: #1e40af; }
[data-theme="dark"] .chip-psi { background: #1e3a8a; color: #bfdbfe; }

.col-acciones { text-align: right; }
.acciones { display: inline-flex; gap: 2px; opacity: 0.5; transition: opacity 0.15s ease; }
.tabla tbody tr:hover .acciones { opacity: 1; }
.acciones button { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; background: transparent; border: none; color: var(--text-muted); border-radius: 6px; cursor: pointer; transition: all 0.15s ease; font-size: 0.78rem; }
.acciones button:hover { background: var(--bg-hover); color: #0284c7; }
.acciones button.danger:hover { background: var(--bg-hover); color: #ef4444; }

/* ============ PAGINACIÓN ============ */
.pagination { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 20px; background: var(--bg-card); border-top: 1px solid var(--border-color); flex-wrap: wrap; }
.pagination-info { color: var(--text-muted); font-size: 0.82rem; }
.pagination-info b { color: var(--text-main); font-weight: 700; }
.pagination-controls { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.page-size { display: inline-flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 0.82rem; margin-right: 10px; }
.page-size select { padding: 6px 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-input); color: var(--text-main); font-size: 0.82rem; font-family: inherit; cursor: pointer; outline: none; }
.page-size select:focus { border-color: #3ABEF9; box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.12); }

.page-btn { min-width: 32px; height: 32px; padding: 0 8px; display: inline-flex; align-items: center; justify-content: center; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-muted); border-radius: 6px; cursor: pointer; font-size: 0.82rem; font-weight: 600; font-family: inherit; font-variant-numeric: tabular-nums; transition: all 0.15s ease; }
.page-btn:hover:not(:disabled):not(.active) { background: var(--bg-hover); color: var(--text-main); border-color: var(--border-hover); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-btn.active { background: #3ABEF9; color: #ffffff; border-color: #3ABEF9; }
.page-btn.active:hover { background: #0284c7; border-color: #0284c7; }
.page-dots { padding: 0 4px; color: var(--text-light); font-weight: 700; }

/* ============ EMPTY STATE ============ */
.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 80px 24px; box-shadow: var(--shadow-card); }
.empty-icon { width: 64px; height: 64px; margin-bottom: 20px; background: var(--bg-hover); border-radius: 16px; display: flex; align-items: center; justify-content: center; color: #3ABEF9; font-size: 1.6rem; }
.empty-state h3 { font-size: 1.15rem; color: var(--text-main); margin: 0 0 8px; font-weight: 700; }
.empty-state p { color: var(--text-muted); font-size: 0.9rem; margin: 0 0 24px; max-width: 400px; }
.empty-actions { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }

/* ============ LOADING ============ */
.loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; color: var(--text-muted); font-weight: 500; }
.spinner-modern { width: 34px; height: 34px; border: 3px solid var(--border-color); border-top-color: #3ABEF9; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 12px; }

/* ============ MODAL ============ */
.form-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(6px); display: flex; justify-content: center; align-items: center; z-index: 1000; padding: 20px; }
.form-modal { background: var(--bg-card); width: 100%; max-width: 640px; border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-modal); animation: pop 0.22s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes pop { from { opacity: 0; transform: translateY(8px) scale(0.97); } to { opacity: 1; transform: none; } }
.modal-header { position: relative; padding: 22px 24px 18px; border-bottom: 1px solid var(--border-color); background: var(--bg-card); }
.modal-header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: #3ABEF9; }
.modal-eyebrow { font-size: 0.68rem; font-weight: 700; color: #3ABEF9; letter-spacing: 0.12em; margin-bottom: 6px; }
.modal-header h2 { margin: 0; font-size: 1.15rem; font-weight: 700; color: var(--text-main); letter-spacing: -0.01em; }
.close-btn { position: absolute; top: 16px; right: 18px; background: transparent; border: none; font-size: 1.5rem; line-height: 1; color: var(--text-muted); cursor: pointer; padding: 0 4px; border-radius: 6px; transition: all 0.15s; }
.close-btn:hover { color: var(--text-main); background: var(--bg-hover); }
.modal-body { padding: 22px 24px; max-height: 72vh; overflow-y: auto; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.field { display: flex; flex-direction: column; }
.field.full-width { grid-column: 1 / -1; }
.field label { font-size: 0.78rem; font-weight: 600; color: var(--text-muted); margin-bottom: 6px; letter-spacing: 0.01em; }
.field input, .field select {
  padding: 10px 13px; border: 1px solid var(--border-color); border-radius: 8px; font-size: 0.88rem; outline: none;
  background: var(--bg-input); transition: all 0.15s ease; color: var(--text-main); font-family: inherit;
}
.field input:focus, .field select:focus { border-color: #3ABEF9; box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.12); }

.divisiones-checkbox-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 12px; max-height: 180px; overflow-y: auto; padding: 16px;
  background: var(--bg-hover); border: 1px solid var(--border-color); border-radius: 12px;
}
.checkbox-card-item { display: flex; align-items: center; gap: 10px; font-size: 0.88rem; color: var(--text-main); cursor: pointer; padding: 6px 8px; border-radius: 8px; transition: background 0.15s; }
.checkbox-card-item:hover { background: var(--bg-card); }
.checkbox-card-item input { cursor: pointer; width: 18px; height: 18px; accent-color: #3abef9; }

.color-picker-wrapper {
  display: flex; align-items: center; gap: 12px;
  background: var(--bg-input); padding: 6px 12px;
  border: 1px solid var(--border-color); border-radius: 8px;
}
.color-pointer { width: 40px; height: 32px; cursor: pointer; border: none; background: none; }
.color-hex-text { font-weight: 600; font-size: 0.85rem; color: var(--text-muted); font-family: monospace; }

.modal-footer { padding: 14px 24px; display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); background: var(--bg-card); margin: 22px -24px -22px; }

/* ============ RESPONSIVE ============ */
@media (max-width: 800px) {
  .profesores-main { padding: 24px 16px 48px; }
  .form-grid { grid-template-columns: 1fr; }
  .header-text h1 { font-size: 1.5rem; }
  .toolbar { flex-direction: column; align-items: stretch; }
  .toolbar-actions { justify-content: flex-end; flex-wrap: wrap; }
  .tabla th, .tabla td { padding: 12px 14px; }
  .acciones { opacity: 1; }
  .pagination { flex-direction: column; align-items: stretch; }
  .pagination-controls { justify-content: center; }
}
</style>