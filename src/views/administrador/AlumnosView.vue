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
            <span class="dot"></span> DIRECTORIO ESTUDIANTIL
          </div>
          <h1>Gestión de Alumnos</h1>
          <p>{{ alumnosFiltrados.length }} {{ alumnosFiltrados.length === 1 ? 'alumno' : 'alumnos' }} · Administración de estudiantes</p>
        </div>
        <div class="header-spacer"></div>
      </div>

      <!-- TOOLBAR -->
      <div class="toolbar">
        <div class="tabs">
          <button type="button" class="tab active">
            <i class="fas fa-users"></i>
            <span>Todos los alumnos</span>
            <span class="tab-count">{{ alumnos.length }}</span>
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
            <i class="fas fa-plus"></i> Nuevo alumno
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
          placeholder="Buscar por nombre, correo, matrícula o grupo…"
        />
        <button v-if="terminoBusqueda" type="button" @click="limpiarBusqueda" class="clear-search">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <!-- LOADING -->
      <div v-if="cargando" class="loading-container">
        <div class="spinner-modern"></div>
        <p>Cargando registros…</p>
      </div>

      <!-- TABLA -->
      <div class="tabla-wrap" v-else-if="alumnosFiltrados.length > 0">
        <table class="tabla">
          <thead>
            <tr>
              <th>Nombre completo</th>
              <th>Contacto</th>
              <th>Matrícula</th>
              <th>Grupo</th>
              <th class="col-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="alumno in alumnosPaginados" :key="alumno.id_estudiante ?? alumno.id">
              <td data-label="Nombre">
                <div class="persona">
                  <div class="avatar av-prof">
                    {{ iniciales(alumno) }}
                  </div>
                  <div class="persona-info">
                    <span class="persona-nombre">{{ nombreCompleto(alumno) }}</span>
                    <span class="persona-titulo">Estudiante activo</span>
                  </div>
                </div>
              </td>
              <td data-label="Contacto">
                <div class="contacto">
                  <span class="contacto-mail">{{ obtenerCorreo(alumno) || '—' }}</span>
                </div>
              </td>
              <td data-label="Matrícula">
                <span class="chip chip-turno">{{ alumno.matricula || '—' }}</span>
              </td>
              <td data-label="Grupo">
                <span class="chip chip-division">
                  <span class="chip-dot"></span>
                  {{ obtenerNombreGrupo(alumno.id_grupo ?? alumno.grupo?.id) }}
                </span>
              </td>
              <td data-label="Acciones" class="col-acciones">
                <div class="acciones">
                  <button type="button" @click="editarAlumno(alumno)" title="Editar">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button
                    type="button"
                    @click="eliminarAlumno(alumno.id_estudiante ?? alumno.id)"
                    title="Eliminar"
                    class="danger"
                  >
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
            {{ totalRegistros === 1 ? 'registro' : 'registros' }}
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

            <button
              type="button"
              class="page-btn"
              :disabled="paginaActual === 1"
              @click="paginaActual = 1"
              title="Primera"
            >
              <i class="fas fa-angle-double-left"></i>
            </button>
            <button
              type="button"
              class="page-btn"
              :disabled="paginaActual === 1"
              @click="paginaActual--"
              title="Anterior"
            >
              <i class="fas fa-angle-left"></i>
            </button>

            <template v-for="(p, idx) in paginasVisibles" :key="idx">
              <span v-if="p === '...'" class="page-dots">…</span>
              <button
                v-else
                type="button"
                :class="['page-btn', { active: p === paginaActual }]"
                @click="paginaActual = p"
              >
                {{ p }}
              </button>
            </template>

            <button
              type="button"
              class="page-btn"
              :disabled="paginaActual === totalPaginas"
              @click="paginaActual++"
              title="Siguiente"
            >
              <i class="fas fa-angle-right"></i>
            </button>
            <button
              type="button"
              class="page-btn"
              :disabled="paginaActual === totalPaginas"
              @click="paginaActual = totalPaginas"
              title="Última"
            >
              <i class="fas fa-angle-double-right"></i>
            </button>
          </div>
        </footer>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-inbox"></i>
        </div>
        <h3>{{ terminoBusqueda ? 'Sin coincidencias' : 'Sin registros aún' }}</h3>
        <p>
          {{
            terminoBusqueda
              ? 'No hay alumnos que coincidan con la búsqueda actual.'
              : 'Comienza agregando tu primer alumno o importa un archivo de Excel.'
          }}
        </p>
        <div class="empty-actions">
          <button v-if="terminoBusqueda" type="button" class="btn-secondary" @click="limpiarBusqueda">
            <i class="fas fa-rotate-left"></i> Limpiar búsqueda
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
          <h2>{{ modoEdicion ? 'Actualizar' : 'Registrar' }} alumno</h2>
          <button type="button" class="close-btn" @click="cerrarFormulario">×</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="guardarAlumno">
            <div class="form-grid">
              <div class="field">
                <label>Nombre(s) *</label>
                <input v-model="formAlumno.nombre" type="text" placeholder="Ej. Carlos" required />
              </div>
              <div class="field">
                <label>Apellido paterno *</label>
                <input v-model="formAlumno.apellido_paterno" type="text" placeholder="Ej. Pérez" required />
              </div>
              <div class="field">
                <label>Apellido materno</label>
                <input v-model="formAlumno.apellido_materno" type="text" placeholder="Ej. Gómez" />
              </div>
              <div class="field">
                <label>Correo electrónico *</label>
                <input v-model="formAlumno.correo_electronico" type="email" placeholder="correo@institucion.edu" required />
              </div>
              <div class="field">
                <label>Matrícula *</label>
                <input v-model="formAlumno.matricula" type="text" placeholder="Ej. 20231234" required />
              </div>
              <div class="field">
                <label>Grupo *</label>
                <select v-model="formAlumno.id_grupo" required>
                  <option disabled value="">Selecciona un grupo</option>
                  <option v-for="g in grupos" :key="g.id" :value="g.id">
                    {{ g.nombre }}
                  </option>
                </select>
              </div>

              <!-- CONTRASEÑA Y NOTA -->
              <div class="field full-width">
                <label for="passwordAlumno">
                  Contraseña {{ modoEdicion ? '(opcional — solo si se va a restablecer)' : '(opcional)' }}
                </label>
                <div class="password-input-wrap">
                  <input
                    id="passwordAlumno"
                    v-model="formAlumno.password"
                    :type="mostrarPassword ? 'text' : 'password'"
                    :placeholder="
                      modoEdicion
                        ? 'Déjala en blanco para mantener la contraseña actual'
                        : 'Déjala en blanco para asignar la contraseña por defecto'
                    "
                    autocomplete="new-password"
                  />
                  <button
                    type="button"
                    class="btn-eye"
                    @click="mostrarPassword = !mostrarPassword"
                    title="Mostrar u ocultar contraseña"
                  >
                    <i :class="mostrarPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                  </button>
                </div>

                <div class="password-note">
                  <i class="fas fa-circle-info"></i>
                  <div>
                    <strong>Nota:</strong> Todo alumno nuevo registrado desde el dashboard que no
                    lleve contraseña personalizada recibe la <strong>contraseña por defecto</strong>
                    configurada en el sistema (verifica con tu backend si es la matrícula o clave
                    inicial). Si algún alumno olvida su contraseña, el <strong>Administrador</strong>
                    o <strong>Coordinador</strong> puede editar su registro y escribir aquí una nueva
                    para cambiársela.
                  </div>
                </div>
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
import '../../assets/styles.css'
import Swal from 'sweetalert2'

const router = useRouter()
const goBack = () => router.back()

const API_ALUMNOS = `/estudiantes`
const API_GRUPOS = `/grupos`

/* ============ ESTADO ============ */
const alumnos = ref([])
const grupos = ref([])
const mostrarFormulario = ref(false)
const modoEdicion = ref(false)
const alumnoEditando = ref(null)
const mostrarPassword = ref(false)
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

const escapeHtml = (valor) =>
  String(valor ?? '')
    .replace(/&/g, String.fromCharCode(38) + 'amp;')
    .replace(/</g, String.fromCharCode(38) + 'lt;')
    .replace(/>/g, String.fromCharCode(38) + 'gt;')
    .replace(/"/g, String.fromCharCode(38) + 'quot;')
    .replace(/'/g, String.fromCharCode(38) + '#39;')

const nombreCompleto = (a) => {
  if (a?.usuario) {
    return [a.usuario.nombre, a.usuario.apellido_paterno, a.usuario.apellido_materno]
      .filter(Boolean)
      .join(' ')
  }
  return [a?.nombre, a?.apellido_paterno, a?.apellido_materno].filter(Boolean).join(' ') || 'Sin nombre'
}

const obtenerCorreo = (a) => a?.correo || a?.correo_electronico || a?.usuario?.correo_electronico || ''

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
const formAlumno = ref({
  nombre: '',
  apellido_paterno: '',
  apellido_materno: '',
  correo_electronico: '',
  id_grupo: '',
  matricula: '',
  password: '',
})

/* ============ FILTRADO Y PAGINACIÓN ============ */
const alumnosFiltrados = computed(() => {
  let filtrados = alumnos.value
  if (terminoBusqueda.value.trim()) {
    const q = terminoBusqueda.value.toLowerCase().trim()
    filtrados = filtrados.filter(a => {
      const idGrupo = a.id_grupo ?? a.grupo?.id
      const campos = [
        nombreCompleto(a),
        obtenerCorreo(a),
        a.matricula,
        obtenerNombreGrupo(idGrupo),
      ]
      return campos.some(v => (v || '').toString().toLowerCase().includes(q))
    })
  }
  return filtrados
})

const totalRegistros = computed(() => alumnosFiltrados.value.length)
const totalPaginas = computed(() => Math.max(1, Math.ceil(totalRegistros.value / porPagina.value)))
const alumnosPaginados = computed(() => {
  const inicio = (paginaActual.value - 1) * porPagina.value
  return alumnosFiltrados.value.slice(inicio, inicio + porPagina.value)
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

/* ============ HELPERS DE VISTA ============ */
const iniciales = (a) => {
  const partes = nombreCompleto(a).trim().split(/\s+/)
  const n = partes[0]?.charAt(0) || ''
  const ap = partes[1]?.charAt(0) || ''
  return (n + ap).toUpperCase() || '?'
}

const obtenerNombreGrupo = (id) => {
  if (id === null || id === undefined || id === '') return 'Sin grupo'
  const grupo = grupos.value.find((g) => Number(g.id) === Number(id))
  return grupo ? grupo.nombre : 'Sin grupo'
}

const limpiarBusqueda = () => {
  terminoBusqueda.value = ''
  paginaActual.value = 1
}

/* ============ API ============ */
const obtenerAlumnos = async () => {
  cargando.value = true
  try {
    const res = await axios.get(API_ALUMNOS)
    alumnos.value = extraerArreglo(res.data)
  } catch (err) {
    console.error(err)
    await alertaError('No se pudieron cargar los alumnos')
  } finally {
    cargando.value = false
  }
}

const obtenerGrupos = async () => {
  try {
    const res = await axios.get(API_GRUPOS)
    grupos.value = extraerArreglo(res.data)
  } catch (err) {
    console.error(err)
    console.warn('No se pudieron cargar los grupos')
  }
}

/* ============ PLANTILLA E IMPORTACIÓN EXCEL ============ */
const triggerFileInput = () => fileInputRef.value?.click()

const descargarPlantilla = async () => {
  cargandoAccion.value = true
  try {
    const res = await axios.get(`${API_ALUMNOS}/plantilla`, { responseType: 'blob' })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plantilla_alumnos.xlsx'
    a.click()
    URL.revokeObjectURL(url)
    alertaExito('Plantilla descargada')
  } catch (err) {
    let mensaje = mensajeDeError(err, 'No se pudo descargar la plantilla')
    if (err?.response?.data instanceof Blob) {
      try {
        const texto = await err.response.data.text()
        const json = JSON.parse(texto)
        mensaje = Array.isArray(json.message) ? json.message.join(', ') : (json.message || mensaje)
      } catch {
        // Si no es JSON, mantener mensaje por defecto
      }
    }
    await alertaError(mensaje)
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
    const res = await axios.post(`${API_ALUMNOS}/importar`, fd, {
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
                <th style="padding: 8px; border: 1px solid var(--border-color);">Nombre</th>
                <th style="padding: 8px; border: 1px solid var(--border-color);">Matrícula / Correo</th>
                <th style="padding: 8px; border: 1px solid var(--border-color);">Motivo</th>
              </tr>
            </thead>
            <tbody>
              ${detallesErrores.map(err => `
                <tr>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: var(--text-muted);">${escapeHtml(err.fila)}</td>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: var(--text-main); font-weight: 500;">${escapeHtml(err.nombre)}</td>
                  <td style="padding: 8px; border: 1px solid var(--border-color); color: var(--text-main);">${escapeHtml(err.matricula || err.correo)}</td>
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
    const duplicados = info.omitidosPorDuplicado ?? info.omitidosPorMatriculaDuplicada ?? info.duplicados ?? 0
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
    await obtenerAlumnos()
  } catch (err) {
    await alertaError(mensajeDeError(err, 'No se pudo procesar el archivo.'), 'Error de importación')
  } finally {
    cargandoAccion.value = false
    event.target.value = ''
  }
}

/* ============ ACCIONES CRUD ============ */
const abrirFormularioNuevo = () => {
  modoEdicion.value = false
  alumnoEditando.value = null
  mostrarPassword.value = false
  formAlumno.value = {
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    correo_electronico: '',
    id_grupo: '',
    matricula: '',
    password: '',
  }
  mostrarFormulario.value = true
}

const editarAlumno = (alumno) => {
  modoEdicion.value = true
  alumnoEditando.value = alumno.id_estudiante ?? alumno.id
  mostrarPassword.value = false

  const tieneCamposSeparados = Boolean(alumno.apellido_paterno || alumno.apellido_materno || alumno.usuario)
  let nombre = alumno.nombre || ''
  let apellidoPaterno = alumno.apellido_paterno || ''
  let apellidoMaterno = alumno.apellido_materno || ''

  if (alumno.usuario) {
    nombre = alumno.usuario.nombre || ''
    apellidoPaterno = alumno.usuario.apellido_paterno || ''
    apellidoMaterno = alumno.usuario.apellido_materno || ''
  } else if (!tieneCamposSeparados && nombre.trim()) {
    const partes = nombre.trim().split(/\s+/)
    nombre = partes[0] || ''
    apellidoPaterno = partes[1] || ''
    apellidoMaterno = partes.slice(2).join(' ') || ''
  }

  formAlumno.value = {
    nombre,
    apellido_paterno: apellidoPaterno,
    apellido_materno: apellidoMaterno,
    correo_electronico: obtenerCorreo(alumno),
    id_grupo: alumno.id_grupo ?? alumno.grupo?.id ?? '',
    matricula: alumno.matricula || '',
    password: '',
  }
  mostrarFormulario.value = true
}

const guardarAlumno = async () => {
  cargandoAccion.value = true
  const eraEdicion = modoEdicion.value
  const passwordLimpio = formAlumno.value.password.trim()

  const payload = {
    nombre: formAlumno.value.nombre.trim(),
    apellido_paterno: formAlumno.value.apellido_paterno.trim(),
    apellido_materno: formAlumno.value.apellido_materno.trim(),
    correo_electronico: formAlumno.value.correo_electronico.trim(),
    matricula: formAlumno.value.matricula.trim(),
    id_grupo: formAlumno.value.id_grupo !== '' ? Number(formAlumno.value.id_grupo) : null,
  }

  if (passwordLimpio) {
    payload.password = passwordLimpio
  }

  try {
    if (eraEdicion) {
      await axios.patch(`${API_ALUMNOS}/${alumnoEditando.value}`, payload)
    } else {
      await axios.post(API_ALUMNOS, payload)
    }
    cerrarFormulario()
    alertaExito(eraEdicion ? 'Actualizado' : 'Agregado')
    await obtenerAlumnos()
  } catch (err) {
    await alertaError(mensajeDeError(err, 'Error al guardar'))
  } finally {
    cargandoAccion.value = false
  }
}

const cerrarFormulario = () => {
  mostrarFormulario.value = false
  modoEdicion.value = false
  alumnoEditando.value = null
  mostrarPassword.value = false
}

const eliminarAlumno = async (id) => {
  const confirm = await alertaConfirmar('¿Eliminar alumno?', 'Esto también eliminará su usuario. Esta acción no se puede deshacer.')
  if (!confirm.isConfirmed) return
  cargandoAccion.value = true
  try {
    await axios.delete(`${API_ALUMNOS}/${id}`)
    alertaExito('Eliminado')
    await obtenerAlumnos()
  } catch (err) {
    await alertaError(mensajeDeError(err, 'No se pudo eliminar'))
  } finally {
    cargandoAccion.value = false
  }
}

onMounted(async () => {
  await obtenerGrupos()
  await obtenerAlumnos()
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
.tabs { display: flex; gap: 2px; padding: 4px; background: var(--bg-tab); border-radius: 9px; }
.tab { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border: none; background: transparent; border-radius: 6px; font-size: 0.85rem; font-weight: 500; color: var(--text-muted); cursor: default; font-family: inherit; }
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
.avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; color: #ffffff; flex-shrink: 0; letter-spacing: 0.03em; }
.av-prof { background: #3ABEF9; }

.persona-info { display: flex; flex-direction: column; gap: 2px; line-height: 1.3; }
.persona-nombre { font-weight: 600; color: var(--text-main); font-size: 0.9rem; }
.persona-titulo { font-size: 0.76rem; color: var(--text-muted); }

.contacto { display: flex; flex-direction: column; gap: 3px; }
.contacto-mail { color: var(--text-muted); font-size: 0.85rem; }

.chip { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
.chip-division { background: #eff6ff; color: #1d4ed8; }
[data-theme="dark"] .chip-division { background: #1e3a8a; color: #bfdbfe; }
.chip-dot { width: 6px; height: 6px; border-radius: 50%; background: #3ABEF9; flex-shrink: 0; }
.chip-turno { background: #e0f2fe; color: #075985; }
[data-theme="dark"] .chip-turno { background: #0c4a6e; color: #bae6fd; }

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
  width: 100%; box-sizing: border-box;
}
.field input:focus, .field select:focus { border-color: #3ABEF9; box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.12); }

.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.password-input-wrap input {
  padding-right: 42px;
}
.btn-eye {
  position: absolute;
  right: 8px;
  width: 30px;
  height: 30px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-eye:hover {
  background: var(--bg-hover);
  color: var(--text-main);
}

.password-note {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--text-muted);
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.password-note i {
  color: #3ABEF9;
  margin-top: 2px;
  flex-shrink: 0;
}
.password-note strong {
  color: var(--text-main);
}

.modal-footer { padding: 14px 24px; display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); background: var(--bg-card); margin: 22px -24px -22px; }

/* ============ RESPONSIVE ============ */
@media (max-width: 800px) {
  .profesores-main { padding: 24px 16px 48px; }
  .form-grid { grid-template-columns: 1fr; }
  .header-text h1 { font-size: 1.5rem; }
  .toolbar { flex-direction: column; align-items: stretch; }
  .toolbar-actions { justify-content: flex-end; flex-wrap: wrap; }
  .tabla th:nth-child(3),
  .tabla td:nth-child(3) { display: none; }
  .tabla th, .tabla td { padding: 12px 14px; }
  .acciones { opacity: 1; }
  .pagination { flex-direction: column; align-items: stretch; }
  .pagination-controls { justify-content: center; }
}
</style>