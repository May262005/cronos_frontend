<template>
  <div class="cronos-asignaciones-page">
    <!-- OVERLAY DE CARGA DE ACCIÓN -->
    <Transition name="fade">
      <div v-if="cargandoAccion" class="action-loading-overlay">
        <div class="loading-box">
          <div class="cronos-spinner"></div>
          <p>{{ mensajeAccion }}</p>
        </div>
      </div>
    </Transition>

    <!-- INPUT OCULTO PARA IMPORTAR EXCEL -->
    <input
      ref="inputArchivoRef"
      type="file"
      accept=".xlsx,.xls"
      class="hidden-file-input"
      @change="procesarArchivoImportado"
    />

    <!-- HEADER PRINCIPAL -->
    <header class="page-header">
      <button type="button" @click="goBack" class="btn-back-cronos" title="Volver">
        <i class="fas fa-arrow-left"></i>
      </button>

      <div class="header-titles">
        <span class="header-eyebrow">Gestión Académica</span>
        <h1>Asignación Académica</h1>
        <p>Administra profesores, materias, turnos, grados, grupos, edificios y aulas</p>
      </div>

      <div class="header-counter" v-if="!cargando">
        <span class="counter-badge">
          <i class="fas fa-layer-group"></i>
          {{ asignacionesFiltradas.length }} {{ asignacionesFiltradas.length === 1 ? 'registro' : 'registros' }}
        </span>
      </div>
      <div v-else class="header-right-spacer"></div>
    </header>

    <!-- ESTADO DE CARGA INICIAL -->
    <div v-if="cargando" class="card-panel loading-panel">
      <div class="cronos-spinner"></div>
      <p>Cargando asignaciones académicas...</p>
    </div>

    <!-- CONTENEDOR PRINCIPAL -->
    <div v-else class="card-panel">
      <!-- BARRA DE ACCIONES Y BÚSQUEDA -->
      <div class="toolbar-row">
        <div class="actions-left">
          <button type="button" class="btn-cronos-primary" @click="abrirFormularioNuevo">
            <i class="fas fa-plus"></i>
            <span>Nueva Asignación</span>
          </button>

          <button type="button" class="btn-cronos-outline" @click="descargarPlantillaExcel">
            <i class="fas fa-file-excel"></i>
            <span>Descargar plantilla</span>
          </button>

          <button type="button" class="btn-cronos-outline" @click="abrirSelectorImportar">
            <i class="fas fa-file-import"></i>
            <span>Importar</span>
          </button>

          <button
            type="button"
            class="btn-cronos-danger"
            @click="eliminarTodasAsignaciones"
            :disabled="asignaciones.length === 0"
          >
            <i class="fas fa-trash-alt"></i>
            <span>Eliminar Todo</span>
          </button>
        </div>

        <div class="search-box">
          <i class="fas fa-search search-icon-left"></i>
          <input
            type="text"
            v-model="filtroBusqueda"
            placeholder="Buscar profesor, materia, turno, grado, grupo, aula..."
            class="cronos-search-input"
          />
          <button
            v-if="filtroBusqueda"
            type="button"
            @click="filtroBusqueda = ''"
            class="btn-clear-search"
            title="Limpiar búsqueda"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- TABLA / VISTA RESPONSIVA DE ASIGNACIONES -->
      <div v-if="asignaciones.length > 0" class="table-wrapper">
        <table class="cronos-table">
          <thead>
            <tr>
              <th>Profesor</th>
              <th>Materia</th>
              <th>Turno / Grado</th>
              <th>Grupos</th>
              <th>Edificio / Aula</th>
              <th>Periodo</th>
              <th class="col-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="asig in asignacionesFiltradas" :key="'asig-' + asig.id">
              <td data-label="Profesor">
                <div class="cell-with-avatar">
                  <div class="mini-avatar">
                    {{ (asig.nombreProfesor || 'P').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <div class="cell-primary">{{ asig.nombreProfesor }}</div>
                    <div class="cell-secondary" v-if="asig.division !== '-'">{{ asig.division }}</div>
                  </div>
                </div>
              </td>

              <td data-label="Materia">
                <span class="cell-primary">{{ asig.asignatura || '-' }}</span>
              </td>

              <td data-label="Turno / Grado">
                <div class="badges-inline">
                  <span class="badge-turno">{{ asig.turno || 'Sin turno' }}</span>
                  <span class="badge-grado" v-if="asig.grado && asig.grado !== '-'">{{ asig.grado }}</span>
                </div>
              </td>

              <td data-label="Grupos">
                <span class="badge-grupo">{{ asig.grupos || '-' }}</span>
              </td>

              <td data-label="Edificio / Aula">
                <div class="cell-primary">
                  <span :class="['badge-aula', { 'sin-aula': asig.aula === 'Sin aula' }]">
                    <i class="fas fa-door-open"></i>
                    {{ asig.aula || 'Sin aula' }}
                  </span>
                </div>
                <div class="cell-secondary">{{ asig.edificio || 'Sin edificio' }}</div>
              </td>

              <td data-label="Periodo">
                <span class="badge-periodo">{{ asig.periodo || '-' }}</span>
              </td>

              <td data-label="Acciones" class="col-acciones">
                <div class="actions-cell-group">
                  <button
                    type="button"
                    class="btn-icon-action edit"
                    @click="editarAsignacion(asig)"
                    title="Editar asignación"
                  >
                    <i class="fas fa-pen"></i>
                  </button>
                  <button
                    type="button"
                    class="btn-icon-action delete"
                    @click="eliminarAsignacion(asig)"
                    title="Eliminar asignación"
                  >
                    <i class="fas fa-trash-alt"></i>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="asignacionesFiltradas.length === 0">
              <td colspan="7" class="empty-filter-row">
                <i class="fas fa-search"></i>
                No se encontraron asignaciones para "<strong>{{ filtroBusqueda }}</strong>".
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ESTADO VACÍO -->
      <div v-else class="empty-state-box">
        <div class="empty-icon-circle">
          <i class="fas fa-chalkboard-teacher"></i>
        </div>
        <h3>No hay asignaciones registradas</h3>
        <p>Registra una asignación manualmente o importa tu plantilla Excel con la hoja de catálogos incluida.</p>
        <div class="empty-actions">
          <button type="button" class="btn-cronos-primary" @click="abrirFormularioNuevo">
            <i class="fas fa-plus"></i>
            <span>Nueva Asignación</span>
          </button>
          <button type="button" class="btn-cronos-outline" @click="descargarPlantillaExcel">
            <i class="fas fa-file-excel"></i>
            <span>Descargar plantilla</span>
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL DE CREAR / EDITAR -->
    <Transition name="modal-fade">
      <div v-if="mostrarFormulario" class="cronos-modal-backdrop" @click.self="cerrarFormulario">
        <div class="cronos-modal-card">
          <div class="modal-top">
            <div class="modal-title-group">
              <span class="modal-badge-icon">
                <i class="fas fa-chalkboard-user"></i>
              </span>
              <div>
                <h2>{{ modoEdicion ? 'Editar Asignación Académica' : 'Nueva Asignación Académica' }}</h2>
                <p class="modal-subtitle">Completa los datos de profesor, materia, periodo y grupos</p>
              </div>
            </div>
            <button type="button" class="btn-close-modal" @click="cerrarFormulario" aria-label="Cerrar">
              ×
            </button>
          </div>

          <form @submit.prevent="guardarAsignacion" class="modal-content-form">
            <div class="form-grid">
              <!-- BUSCADOR / AUTOCOMPLETADO PROFESOR -->
              <div class="field-group">
                <label>Profesor <span class="req">*</span></label>
                <div class="input-with-icon">
                  <i class="fas fa-user-tie field-icon"></i>
                  <input
                    type="text"
                    v-model="busquedaProfesor"
                    placeholder="Escribe para buscar profesor..."
                    class="cronos-input has-icon"
                    @focus="mostrarDropdownProfesor = true"
                    @blur="ocultarDropdownConRetraso('profesor')"
                    required
                  />
                </div>
                <div v-if="mostrarDropdownProfesor && profesoresFiltrados.length > 0" class="cronos-dropdown">
                  <div
                    v-for="prof in profesoresFiltrados"
                    :key="prof.id"
                    class="cronos-dropdown-option"
                    @mousedown.prevent="seleccionarProfesor(prof)"
                  >
                    {{ obtenerNombreProfesor(prof) }}
                  </div>
                </div>
              </div>

              <!-- BUSCADOR / AUTOCOMPLETADO MATERIA -->
              <div class="field-group">
                <label>Materia <span class="req">*</span></label>
                <div class="input-with-icon">
                  <i class="fas fa-book field-icon"></i>
                  <input
                    type="text"
                    v-model="busquedaAsignatura"
                    :placeholder="form.id_profesor ? 'Escribe para buscar materia...' : 'Selecciona primero un profesor...'"
                    :disabled="!form.id_profesor"
                    class="cronos-input has-icon"
                    @focus="mostrarDropdownAsignatura = true"
                    @blur="ocultarDropdownConRetraso('asignatura')"
                    required
                  />
                </div>
                <div v-if="mostrarDropdownAsignatura && asignaturasFiltradasPorProfesor.length > 0" class="cronos-dropdown">
                  <div
                    v-for="asig in asignaturasFiltradasPorProfesor"
                    :key="asig.id"
                    class="cronos-dropdown-option"
                    @mousedown.prevent="seleccionarAsignatura(asig)"
                  >
                    {{ asig.nombre }}
                  </div>
                </div>
              </div>

              <!-- AULA (CON EDIFICIO) -->
              <div class="field-group">
                <label>Aula / Edificio <span class="opt">(opcional)</span></label>
                <select v-model="form.id_aula" class="cronos-select">
                  <option value="">Sin aula asignada</option>
                  <option v-for="aula in aulas" :key="aula.id" :value="aula.id">
                    {{ aula.nombre }} — {{ aula.edificio?.nombre || 'Sin edificio' }}
                  </option>
                </select>
              </div>

              <!-- PERIODO -->
              <div class="field-group">
                <label>Periodo <span class="req">*</span></label>
                <select v-model="form.id_periodo" required class="cronos-select">
                  <option disabled value="">Selecciona un periodo</option>
                  <option v-for="per in periodos" :key="per.id" :value="per.id">
                    {{ per.nombre }}
                  </option>
                </select>
              </div>

              <!-- GRUPOS MÚLTIPLES CON TURNO Y GRADO -->
              <div class="field-group full-span">
                <div class="label-row-between">
                  <label>Grupos Asociados <span class="req">*</span></label>
                  <span class="selected-count" v-if="form.id_grupos.length > 0">
                    {{ form.id_grupos.length }} {{ form.id_grupos.length === 1 ? 'seleccionado' : 'seleccionados' }}
                  </span>
                </div>
                <div class="grupos-checklist">
                  <label
                    v-for="grupo in grupos"
                    :key="grupo.id"
                    :for="'grupo-check-' + grupo.id"
                    :class="['grupo-check-item', { 'is-checked': form.id_grupos.includes(grupo.id) }]"
                  >
                    <input
                      type="checkbox"
                      :id="'grupo-check-' + grupo.id"
                      :value="grupo.id"
                      v-model="form.id_grupos"
                    />
                    <span class="grupo-check-title">{{ grupo.nombre }}</span>
                    <span class="grupo-check-meta" v-if="grupo.turno?.nombre || grupo.grado">
                      {{ [grupo.grado ? `${grupo.grado}°` : '', grupo.turno?.nombre || ''].filter(Boolean).join(' · ') }}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-cronos-secondary" @click="cerrarFormulario">
                Cancelar
              </button>
              <button type="submit" class="btn-cronos-primary">
                <i class="fas fa-check"></i>
                <span>{{ modoEdicion ? 'Guardar Cambios' : 'Crear Asignación' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'

const router = useRouter()

const goBack = () => {
  router.back()
}

const API_BASE = 'http://localhost:3000'
const API_ASIGNACIONES = `${API_BASE}/asignacion-academica`
const API_PROFESORES = `${API_BASE}/profesores`
const API_ASIGNATURAS = `${API_BASE}/asignaturas`
const API_PERIODOS = `${API_BASE}/periodos`
const API_GRUPOS = `${API_BASE}/grupos`
const API_AULAS = `${API_BASE}/aulas`

const asignaciones = ref([])
const profesores = ref([])
const asignaturas = ref([])
const periodos = ref([])
const grupos = ref([])
const aulas = ref([])

const inputArchivoRef = ref(null)

const filtroBusqueda = ref('')
const busquedaProfesor = ref('')
const busquedaAsignatura = ref('')
const mostrarDropdownProfesor = ref(false)
const mostrarDropdownAsignatura = ref(false)

const mostrarFormulario = ref(false)
const modoEdicion = ref(false)
const itemEditando = ref(null)

const cargando = ref(false)
const cargandoAccion = ref(false)
const mensajeAccion = ref('Procesando solicitud...')

const form = ref({
  id_profesor: '',
  id_asignatura: '',
  id_aula: '',
  id_periodo: '',
  id_grupos: []
})

const obtenerNombreProfesor = (prof) => {
  const u = prof?.usuario
  if (!u) return prof?.abreviatura_nombre || `Profesor #${prof?.id || ''}`
  return [
    prof?.titulo,
    u.nombre,
    u.apellido_paterno || u.apellidoPaterno,
    u.apellido_materno || u.apellidoMaterno
  ]
    .filter(Boolean)
    .join(' ')
}

const ocultarDropdownConRetraso = (tipo) => {
  setTimeout(() => {
    if (tipo === 'profesor') mostrarDropdownProfesor.value = false
    if (tipo === 'asignatura') mostrarDropdownAsignatura.value = false
  }, 150)
}

const profesoresFiltrados = computed(() => {
  if (!busquedaProfesor.value) return profesores.value
  const query = busquedaProfesor.value.toLowerCase().trim()
  return profesores.value.filter(p =>
    obtenerNombreProfesor(p).toLowerCase().includes(query)
  )
})

const asignaturasFiltradasPorProfesor = computed(() => {
  let lista = asignaturas.value
  if (busquedaAsignatura.value) {
    const query = busquedaAsignatura.value.toLowerCase().trim()
    lista = lista.filter(asig =>
      (asig.nombre || '').toLowerCase().includes(query)
    )
  }
  return lista
})

const seleccionarProfesor = (prof) => {
  form.value.id_profesor = prof.id
  busquedaProfesor.value = obtenerNombreProfesor(prof)
  mostrarDropdownProfesor.value = false
  form.value.id_asignatura = ''
  busquedaAsignatura.value = ''
}

const seleccionarAsignatura = (asig) => {
  form.value.id_asignatura = asig.id
  busquedaAsignatura.value = asig.nombre
  mostrarDropdownAsignatura.value = false
}

const asignacionesFiltradas = computed(() => {
  if (!filtroBusqueda.value) return asignaciones.value
  const query = filtroBusqueda.value.toLowerCase().trim()
  return asignaciones.value.filter(asig => {
    return (
      (asig.nombreProfesor || '').toLowerCase().includes(query) ||
      (asig.asignatura || '').toLowerCase().includes(query) ||
      (asig.division || '').toLowerCase().includes(query) ||
      (asig.turno || '').toLowerCase().includes(query) ||
      (asig.grado || '').toLowerCase().includes(query) ||
      (asig.aula || '').toLowerCase().includes(query) ||
      (asig.edificio || '').toLowerCase().includes(query) ||
      (asig.periodo || '').toLowerCase().includes(query) ||
      (asig.grupos || '').toLowerCase().includes(query)
    )
  })
})

const cargarCatalogos = async () => {
  try {
    const [profRes, asigRes, perRes, gruposRes, aulasRes] = await Promise.all([
      axios.get(API_PROFESORES),
      axios.get(API_ASIGNATURAS),
      axios.get(API_PERIODOS),
      axios.get(API_GRUPOS),
      axios.get(API_AULAS)
    ])
    profesores.value = Array.isArray(profRes.data) ? profRes.data : []
    asignaturas.value = Array.isArray(asigRes.data) ? asigRes.data : []
    periodos.value = Array.isArray(perRes.data) ? perRes.data : []
    grupos.value = Array.isArray(gruposRes.data) ? gruposRes.data : []
    aulas.value = Array.isArray(aulasRes.data) ? aulasRes.data : []
  } catch (err) {
    console.error('Error cargando catálogos:', err)
  }
}

const cargarAsignaciones = async () => {
  cargando.value = true
  try {
    const res = await axios.get(API_ASIGNACIONES)
    const listaBase = Array.isArray(res.data) ? res.data : []

    asignaciones.value = listaBase.map(item => {
      const grupoObj = item.grupo || null
      const aulaObj = item.aula || null
      const asigObj = item.asignatura || null

      const nombreProfesor =
        item.nombre_profesor ||
        (item.profesor ? obtenerNombreProfesor(item.profesor) : 'N/A')

      const divisionesTexto =
        asigObj?.divisiones?.length > 0
          ? asigObj.divisiones.map(d => d.nombre).join(', ')
          : asigObj?.division?.nombre || '-'

      const turnoTexto = item.turno_nombre || grupoObj?.turno?.nombre || '-'
      const gradoTexto = grupoObj?.grado ? `${grupoObj.grado}°` : '-'
      const gruposTexto =
        grupoObj?.nombre || (item.id_grupo ? `Grupo #${item.id_grupo}` : '-')
      const nombreAula = item.aula_nombre || aulaObj?.nombre || 'Sin aula'
      const nombreEdificio =
        item.edificio_nombre || aulaObj?.edificio?.nombre || 'Sin edificio'

      return {
        id: item.id,
        nombreProfesor,
        asignatura: asigObj?.nombre || '-',
        division: divisionesTexto,
        turno: turnoTexto,
        grado: gradoTexto,
        aula: nombreAula,
        edificio: nombreEdificio,
        periodo: item.periodo?.nombre || '-',
        grupos: gruposTexto,
        datosOriginales: item
      }
    })
  } catch (err) {
    console.error('Error cargando asignaciones:', err)
  } finally {
    cargando.value = false
  }
}

/* ===== DESCARGAR E IMPORTAR PLANTILLA EXCEL (.xlsx) DESDE BACKEND ===== */
const descargarPlantillaExcel = async () => {
  mensajeAccion.value = 'Descargando plantilla Excel...'
  cargandoAccion.value = true
  try {
    const res = await axios.get(`${API_ASIGNACIONES}/plantilla`, {
      responseType: 'blob'
    })
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'plantilla_asignacion_academica.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (err) {
    console.error('Error descargando plantilla:', err)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'No se pudo descargar la plantilla Excel desde el servidor.'
    })
  } finally {
    cargandoAccion.value = false
    mensajeAccion.value = 'Procesando solicitud...'
  }
}

const abrirSelectorImportar = () => {
  if (inputArchivoRef.value) {
    inputArchivoRef.value.value = ''
    inputArchivoRef.value.click()
  }
}

const procesarArchivoImportado = async (event) => {
  const file = event.target?.files?.[0]
  if (!file) return

  mensajeAccion.value = 'Importando asignaciones desde Excel...'
  cargandoAccion.value = true

  try {
    const formData = new FormData()
    formData.append('file', file)

    const res = await axios.post(`${API_ASIGNACIONES}/importar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    const payload = res.data?.data ?? res.data ?? {}
    const totalLeidas = Number(payload.totalFilasLeidas ?? 0)
    const insertados = Number(payload.totalInsertados ?? 0)
    const duplicados = Number(payload.omitidosPorDuplicado ?? 0)
    const invalidos = Number(payload.omitidosPorDatosInvalidos ?? 0)
    const detallesErrores = Array.isArray(payload.detallesErrores)
      ? payload.detallesErrores
      : []

    await cargarAsignaciones()
    cargandoAccion.value = false

    const listaErroresHtml =
      detallesErrores.length > 0
        ? `<div style="margin-top:10px;text-align:left;max-height:140px;overflow:auto;font-size:12px;border-top:1px solid #e2e8f0;padding-top:8px;">
            ${detallesErrores
              .slice(0, 8)
              .map(
                e =>
                  `<div style="margin-bottom:4px;"><strong>Fila ${e.fila}:</strong> ${e.motivo}</div>`
              )
              .join('')}
          </div>`
        : ''

    await Swal.fire({
      icon: insertados > 0 ? 'success' : 'warning',
      title: res.data?.message || 'Importación finalizada',
      html: `
        <p><strong>Filas leídas:</strong> ${totalLeidas}</p>
        <p><strong>Insertadas:</strong> ${insertados}</p>
        <p><strong>Omitidas por duplicado:</strong> ${duplicados}</p>
        <p><strong>Omitidas por datos inválidos:</strong> ${invalidos}</p>
        ${listaErroresHtml}
      `
    })
  } catch (err) {
    cargandoAccion.value = false
    const msg =
      err.response?.data?.message ||
      err.message ||
      'No se pudo importar el archivo Excel.'
    await Swal.fire({
      icon: 'error',
      title: 'Error al importar',
      text: Array.isArray(msg) ? msg.join(', ') : msg
    })
  } finally {
    cargandoAccion.value = false
    mensajeAccion.value = 'Procesando solicitud...'
  }
}

const abrirFormularioNuevo = () => {
  modoEdicion.value = false
  itemEditando.value = null
  form.value = {
    id_profesor: '',
    id_asignatura: '',
    id_aula: '',
    id_periodo: '',
    id_grupos: []
  }
  busquedaProfesor.value = ''
  busquedaAsignatura.value = ''
  mostrarFormulario.value = true
}

const editarAsignacion = (asig) => {
  modoEdicion.value = true
  itemEditando.value = asig.id

  const orig = asig.datosOriginales || {}
  const idProf = orig.id_profesor ?? orig.profesor?.id ?? ''
  const idAsig = orig.id_asignatura ?? orig.asignatura?.id ?? ''
  const idPer = orig.id_periodo ?? orig.periodo?.id ?? ''
  const idAula = orig.id_aula ?? orig.aula?.id ?? ''
  const idGrupo = orig.id_grupo ?? orig.grupo?.id ?? null

  form.value = {
    id_profesor: idProf,
    id_asignatura: idAsig,
    id_aula: idAula !== null ? idAula : '',
    id_periodo: idPer,
    id_grupos: idGrupo ? [Number(idGrupo)] : []
  }

  const profEncontrado = profesores.value.find(
    p => Number(p.id) === Number(idProf)
  )
  busquedaProfesor.value = profEncontrado
    ? obtenerNombreProfesor(profEncontrado)
    : asig.nombreProfesor || ''

  const asigEncontrada = asignaturas.value.find(
    a => Number(a.id) === Number(idAsig)
  )
  busquedaAsignatura.value = asigEncontrada
    ? asigEncontrada.nombre
    : asig.asignatura || ''

  mostrarFormulario.value = true
}

const guardarAsignacion = async () => {
  if (!form.value.id_profesor) {
    await Swal.fire({
      icon: 'warning',
      title: 'Selecciona un profesor',
      text: 'Elige un profesor de la lista desplegable.'
    })
    return
  }

  if (!form.value.id_asignatura) {
    await Swal.fire({
      icon: 'warning',
      title: 'Selecciona una materia',
      text: 'Elige una asignatura de la lista desplegable.'
    })
    return
  }

  if (!form.value.id_grupos || form.value.id_grupos.length === 0) {
    await Swal.fire({
      icon: 'warning',
      title: 'Selecciona al menos un grupo',
      text: 'Debes marcar al menos un grupo asociado.'
    })
    return
  }

  mensajeAccion.value = 'Guardando asignación...'
  cargandoAccion.value = true
  try {
    const idAulaFinal =
      form.value.id_aula !== '' && form.value.id_aula !== null
        ? Number(form.value.id_aula)
        : null

    if (modoEdicion.value) {
      const payloadUpdate = {
        id_profesor: Number(form.value.id_profesor),
        id_asignatura: Number(form.value.id_asignatura),
        id_periodo: Number(form.value.id_periodo),
        id_grupo: Number(form.value.id_grupos[0]),
        id_aula: idAulaFinal
      }
      await axios.patch(`${API_ASIGNACIONES}/${itemEditando.value}`, payloadUpdate)
    } else {
      const payloadCreate = {
        id_profesor: Number(form.value.id_profesor),
        id_asignatura: Number(form.value.id_asignatura),
        id_periodo: Number(form.value.id_periodo),
        id_grupos: form.value.id_grupos.map(id => Number(id)),
        id_aula: idAulaFinal
      }
      await axios.post(API_ASIGNACIONES, payloadCreate)
    }

    await cargarAsignaciones()
    cargandoAccion.value = false
    await Swal.fire({
      icon: 'success',
      title: modoEdicion.value ? '¡Actualizado!' : '¡Agregado!',
      showConfirmButton: false,
      timer: 1500
    })
    cerrarFormulario()
  } catch (err) {
    cargandoAccion.value = false
    const msg = err.response?.data?.message
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: Array.isArray(msg) ? msg.join(', ') : msg || 'Error guardando asignación'
    })
  } finally {
    cargandoAccion.value = false
    mensajeAccion.value = 'Procesando solicitud...'
  }
}

const eliminarAsignacion = async (item) => {
  const idAsignacion = typeof item === 'object' ? item.id : item

  const confirm = await Swal.fire({
    title: '¿Eliminar asignación?',
    text: 'Se eliminará esta asignación académica de la base de datos.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#ef4444'
  })

  if (confirm.isConfirmed) {
    mensajeAccion.value = 'Eliminando asignación...'
    cargandoAccion.value = true
    try {
      await axios.delete(`${API_ASIGNACIONES}/${idAsignacion}`)
      await cargarAsignaciones()
      cargandoAccion.value = false
      await Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        showConfirmButton: false,
        timer: 1500
      })
    } catch (err) {
      cargandoAccion.value = false
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo eliminar de la base de datos'
      })
    } finally {
      cargandoAccion.value = false
      mensajeAccion.value = 'Procesando solicitud...'
    }
  }
}

const eliminarTodasAsignaciones = async () => {
  const confirm = await Swal.fire({
    title: '¿Estás completamente seguro?',
    text: 'Se eliminarán TODAS las asignaciones registradas. Esta acción no se puede deshacer.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar todo',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#ef4444'
  })

  if (confirm.isConfirmed) {
    mensajeAccion.value = 'Eliminando registros...'
    cargandoAccion.value = true
    try {
      await axios.delete(`${API_ASIGNACIONES}/eliminar/todos`)
      await cargarAsignaciones()
      cargandoAccion.value = false
      await Swal.fire({
        icon: 'success',
        title: '¡Eliminado todo!',
        text: 'Se han borrado todos los registros correctamente.',
        showConfirmButton: false,
        timer: 1800
      })
    } catch (err) {
      cargandoAccion.value = false
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron eliminar todos los registros.'
      })
    } finally {
      cargandoAccion.value = false
      mensajeAccion.value = 'Procesando solicitud...'
    }
  }
}

const cerrarFormulario = () => {
  mostrarFormulario.value = false
  modoEdicion.value = false
  itemEditando.value = null
  busquedaProfesor.value = ''
  busquedaAsignatura.value = ''
  mostrarDropdownProfesor.value = false
  mostrarDropdownAsignatura.value = false
}

onMounted(async () => {
  await cargarCatalogos()
  await cargarAsignaciones()
})
</script>

<style scoped>
.cronos-asignaciones-page {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 8px 4px 32px;
  color: var(--text-main);
}

.hidden-file-input {
  display: none;
}

/* ===== HEADER ===== */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  padding: 20px 24px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  box-shadow: var(--shadow-card, 0 8px 24px rgba(33, 52, 72, 0.05));
}

.btn-back-cronos {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-body);
  color: #3ABEF9;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.btn-back-cronos:hover {
  background: linear-gradient(135deg, #3ABEF9 0%, #0284C7 100%);
  color: #ffffff;
  border-color: transparent;
  transform: translateX(-2px);
  box-shadow: 0 6px 14px rgba(58, 190, 249, 0.28);
}

.header-titles {
  flex: 1;
}

.header-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #0284C7;
  background: rgba(58, 190, 249, 0.14);
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 6px;
}

[data-theme="dark"] .header-eyebrow {
  color: #7DD3FC;
}

.header-titles h1 {
  margin: 0 0 4px;
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
}

.header-titles p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.header-counter {
  flex-shrink: 0;
}

.counter-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 12px;
  background: var(--bg-body);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  font-size: 0.84rem;
  font-weight: 700;
}

.counter-badge i {
  color: #3ABEF9;
}

.header-right-spacer {
  width: 44px;
  flex-shrink: 0;
}

/* ===== TARJETA CONTENEDORA ===== */
.card-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 24px;
  box-shadow: var(--shadow-card, 0 8px 24px rgba(33, 52, 72, 0.06));
  transition: background-color 0.25s ease, border-color 0.25s ease;
}

.loading-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  color: var(--text-muted);
  font-weight: 600;
}

/* ===== BARRA DE ACCIONES Y BÚSQUEDA ===== */
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
  flex-wrap: wrap;
}

.actions-left {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-cronos-primary {
  background: linear-gradient(135deg, #3ABEF9 0%, #0284C7 100%);
  color: #ffffff;
  border: none;
  padding: 10px 18px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.88rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(58, 190, 249, 0.24);
}

.btn-cronos-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(58, 190, 249, 0.38);
}

.btn-cronos-outline {
  background: var(--bg-body);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 10px 16px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.88rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cronos-outline:hover {
  border-color: #3ABEF9;
  color: #0284C7;
  background: var(--bg-hover);
  transform: translateY(-1px);
}

[data-theme="dark"] .btn-cronos-outline:hover {
  color: #7DD3FC;
}

.btn-cronos-secondary {
  background: var(--bg-body);
  color: var(--text-muted);
  border: 1px solid var(--border-color);
  padding: 10px 18px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cronos-secondary:hover {
  background: var(--bg-hover);
  color: var(--text-main);
}

.btn-cronos-danger {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.28);
  padding: 10px 16px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.88rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cronos-danger:hover:not(:disabled) {
  background: #ef4444;
  color: #ffffff;
  border-color: #ef4444;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);
}

.btn-cronos-danger:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.search-box {
  position: relative;
  width: 100%;
  max-width: 370px;
}

.search-icon-left {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 0.85rem;
}

.cronos-search-input {
  width: 100%;
  padding: 10px 36px 10px 38px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-body);
  color: var(--text-main);
  font-size: 0.88rem;
  outline: none;
  transition: all 0.2s ease;
}

.cronos-search-input:focus {
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.16);
}

.btn-clear-search {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px;
}

.btn-clear-search:hover {
  color: #ef4444;
}

/* ===== TABLA ===== */
.table-wrapper {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--border-color);
  border-radius: 16px;
}

.cronos-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.cronos-table thead th {
  background: #213448;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 14px 16px;
  text-align: left;
  white-space: nowrap;
}

.cronos-table thead th.col-center {
  text-align: center;
}

.cronos-table tbody td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
  vertical-align: middle;
}

.cronos-table tbody tr:last-child td {
  border-bottom: none;
}

.cronos-table tbody tr {
  transition: background-color 0.15s ease;
}

.cronos-table tbody tr:hover {
  background: var(--bg-hover);
}

.cell-with-avatar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mini-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(58, 190, 249, 0.2), rgba(2, 132, 199, 0.14));
  color: #0284C7;
  font-weight: 800;
  font-size: 0.85rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

[data-theme="dark"] .mini-avatar {
  color: #7DD3FC;
}

.cell-primary {
  font-weight: 600;
  color: var(--text-main);
}

.cell-secondary {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.badges-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.badge-turno {
  background: rgba(58, 190, 249, 0.16);
  color: #0284C7;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

[data-theme="dark"] .badge-turno {
  color: #7DD3FC;
}

.badge-grado {
  background: var(--bg-body);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

.badge-grupo {
  display: inline-block;
  background: rgba(33, 52, 72, 0.08);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
}

[data-theme="dark"] .badge-grupo {
  background: rgba(148, 163, 184, 0.14);
}

.badge-aula {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
}

.badge-aula.sin-aula {
  background: var(--bg-body);
  color: var(--text-muted);
  border: 1px solid var(--border-color);
}

[data-theme="dark"] .badge-aula:not(.sin-aula) {
  color: #6EE7B7;
}

.badge-periodo {
  font-weight: 600;
  color: var(--text-muted);
  font-size: 0.84rem;
}

.actions-cell-group {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.btn-icon-action {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-body);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-icon-action.edit {
  color: #0284C7;
}

.btn-icon-action.edit:hover {
  background: rgba(58, 190, 249, 0.16);
  border-color: #3ABEF9;
  transform: translateY(-1px);
}

.btn-icon-action.delete {
  color: #ef4444;
}

.btn-icon-action.delete:hover {
  background: rgba(239, 68, 68, 0.16);
  border-color: #ef4444;
  transform: translateY(-1px);
}

.empty-filter-row {
  text-align: center;
  padding: 32px 16px;
  color: var(--text-muted);
}

.empty-filter-row i {
  margin-right: 6px;
  color: #3ABEF9;
}

.empty-state-box {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon-circle {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  margin: 0 auto 16px;
  background: linear-gradient(135deg, rgba(58, 190, 249, 0.18), rgba(2, 132, 199, 0.1));
  color: #3ABEF9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.85rem;
}

.empty-state-box h3 {
  margin: 0 0 8px;
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--text-main);
}

.empty-state-box p {
  margin: 0 auto 20px;
  max-width: 440px;
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
}

.empty-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* ===== MODAL ===== */
.cronos-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 2000;
}

.cronos-modal-card {
  width: 100%;
  max-width: 740px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: var(--shadow-modal, 0 24px 48px rgba(0, 0, 0, 0.28));
}

.modal-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-body);
}

.modal-title-group {
  display: flex;
  align-items: center;
  gap: 14px;
}

.modal-badge-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(58, 190, 249, 0.22), rgba(2, 132, 199, 0.14));
  color: #0284C7;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}

[data-theme="dark"] .modal-badge-icon {
  color: #7DD3FC;
}

.modal-top h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-main);
}

.modal-subtitle {
  margin: 2px 0 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.btn-close-modal {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  font-size: 1.35rem;
  line-height: 1;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.btn-close-modal:hover {
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
}

.modal-content-form {
  padding: 24px;
  max-height: 78vh;
  overflow-y: auto;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  position: relative;
}

.field-group.full-span {
  grid-column: 1 / -1;
}

.field-group label {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 6px;
}

.field-group .req {
  color: #ef4444;
}

.field-group .opt {
  font-weight: 500;
  color: var(--text-muted);
}

.label-row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.label-row-between label {
  margin-bottom: 0;
}

.selected-count {
  font-size: 0.76rem;
  font-weight: 700;
  color: #0284C7;
  background: rgba(58, 190, 249, 0.14);
  padding: 2px 9px;
  border-radius: 999px;
}

[data-theme="dark"] .selected-count {
  color: #7DD3FC;
}

.input-with-icon {
  position: relative;
}

.field-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 0.84rem;
  pointer-events: none;
}

.cronos-input,
.cronos-select {
  width: 100%;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-body);
  color: var(--text-main);
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s ease;
}

.cronos-input.has-icon {
  padding-left: 36px;
}

.cronos-input:focus,
.cronos-select:focus {
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.16);
}

.cronos-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cronos-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  max-height: 195px;
  overflow-y: auto;
  z-index: 50;
  box-shadow: var(--shadow-modal, 0 12px 28px rgba(0, 0, 0, 0.18));
}

.cronos-dropdown-option {
  padding: 10px 14px;
  font-size: 0.86rem;
  color: var(--text-main);
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.15s ease;
}

.cronos-dropdown-option:last-child {
  border-bottom: none;
}

.cronos-dropdown-option:hover {
  background: var(--bg-hover);
  color: #3ABEF9;
  font-weight: 600;
}

.grupos-checklist {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
  max-height: 190px;
  overflow-y: auto;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--bg-body);
}

.grupo-check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  cursor: pointer;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  transition: all 0.2s ease;
}

.grupo-check-item:hover {
  border-color: #3ABEF9;
}

.grupo-check-item.is-checked {
  border-color: #3ABEF9;
  background: rgba(58, 190, 249, 0.1);
}

.grupo-check-item input[type="checkbox"] {
  accent-color: #3ABEF9;
  cursor: pointer;
}

.grupo-check-title {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-main);
}

.grupo-check-meta {
  font-size: 0.74rem;
  color: var(--text-muted);
  margin-left: auto;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

/* ===== LOADING ===== */
.action-loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

.loading-box {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  padding: 24px 32px;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--text-main);
  font-weight: 600;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
}

.cronos-spinner {
  width: 42px;
  height: 42px;
  border: 4px solid rgba(58, 190, 249, 0.22);
  border-top-color: #3ABEF9;
  border-radius: 50%;
  animation: spinCronos 0.8s linear infinite;
  margin-bottom: 12px;
}

@keyframes spinCronos {
  to { transform: rotate(360deg); }
}

/* ===== TRANSICIONES ===== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.22s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* ===== RESPONSIVO MÓVIL ===== */
@media (max-width: 768px) {
  .page-header {
    padding: 16px;
    margin-bottom: 16px;
    border-radius: 16px;
  }

  .header-titles h1 {
    font-size: 1.35rem;
  }

  .header-counter,
  .header-right-spacer {
    display: none;
  }

  .card-panel {
    padding: 16px;
    border-radius: 16px;
  }

  .actions-left,
  .actions-left button,
  .search-box {
    width: 100%;
    max-width: 100%;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .cronos-table thead {
    display: none;
  }

  .cronos-table tbody tr {
    display: block;
    border: 1px solid var(--border-color);
    border-radius: 14px;
    margin-bottom: 12px;
    padding: 12px 14px;
    background: var(--bg-card);
  }

  .cronos-table tbody td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px dashed var(--border-color);
    text-align: right;
  }

  .cronos-table tbody td::before {
    content: attr(data-label);
    font-weight: 700;
    font-size: 0.78rem;
    color: var(--text-muted);
    text-align: left;
    flex-shrink: 0;
  }

  .cronos-table tbody td:last-child {
    border-bottom: none;
  }

  .actions-cell-group {
    justify-content: flex-end;
  }
}
</style>