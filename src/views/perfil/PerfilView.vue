<template>
  <div class="app-layout">
    <!-- SPINNER GLOBAL AL GUARDAR AVATAR -->
    <Teleport to="body">
      <div v-if="cargandoAccion" class="cronos-loading">
        <div class="cronos-spinner"></div>
        <p>Procesando solicitud...</p>
      </div>
    </Teleport>

    <main class="profesores-main">
      <div class="profesores-header">
        <div class="header-text">
          <div class="header-eyebrow">
            <span class="dot"></span> MI CUENTA
          </div>
          <h1>Mi Perfil</h1>
          <p>Gestiona tu información personal y seguridad</p>
        </div>
      </div>

      <div class="perfil-layout">
        <!-- TARJETA DE INFORMACIÓN Y AVATAR -->
        <div class="perfil-card info-card">
          <div class="avatar-large">
            <img
              :src="`/avatares/${usuario.id_avatar || 1}.jpg`"
              alt="Avatar del usuario"
              class="avatar-img-fill"
            />
          </div>

          <h2 class="perfil-nombre">{{ usuario.nombre }} {{ usuario.apellido_paterno }}</h2>
          <p class="perfil-rol">{{ tituloRol }}</p>
          <p class="perfil-correo">{{ usuario.correo_electronico }}</p>

          <div class="info-divider"></div>

          <div v-if="nombreDivision" class="info-row">
            <span class="info-label">División</span>
            <span class="info-value">{{ nombreDivision }}</span>
          </div>
          <div v-if="nombreTurno" class="info-row">
            <span class="info-label">Turno Principal</span>
            <span class="info-value">{{ nombreTurno }}</span>
          </div>

          <div class="info-divider"></div>

          <div class="avatar-selector">
            <p class="selector-title">Elige tu avatar</p>
            <div class="avatar-grid">
              <button
                v-for="i in 8"
                :key="i"
                type="button"
                @click="cambiarAvatar(i)"
                :class="['avatar-option', { active: usuario.id_avatar === i }]"
                :title="`Seleccionar avatar ${i}`"
              >
                <img :src="`/avatares/${i}.jpg`" :alt="`Avatar ${i}`" class="avatar-img-fill" />
              </button>
            </div>
          </div>
        </div>

        <!-- TARJETA DE CAMBIO DE CONTRASEÑA -->
        <div class="perfil-card form-card">
          <h3 class="form-title">Seguridad</h3>
          <p class="form-desc">
            Actualiza tu contraseña periódicamente para mantener tu cuenta segura. Combina mayúsculas, minúsculas, números y signos.
          </p>

          <div v-if="requiereCambioObligatorio" class="alerta-seguridad">
            <i class="fas fa-shield-alt"></i>
            <span>Debes cambiar tu contraseña temporal para poder usar el sistema.</span>
          </div>

          <form @submit.prevent="cambiarContrasena" class="form-pass">
            <div class="field">
              <label for="nueva-password">Nueva Contraseña *</label>
              <div class="password-input-wrap">
                <input
                  id="nueva-password"
                  v-model="nuevaContrasena"
                  :type="mostrarNueva ? 'text' : 'password'"
                  required
                  minlength="8"
                  placeholder="Ej. Cronos#2026"
                />
                <button
                  type="button"
                  class="eye-btn"
                  @click="mostrarNueva = !mostrarNueva"
                  tabindex="-1"
                >
                  <i :class="mostrarNueva ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>

              <!-- MEDIDOR DE SEGURIDAD -->
              <div v-if="nuevaContrasena.length > 0" class="strength-box">
                <div class="strength-header">
                  <span class="strength-label">Seguridad de la contraseña</span>
                  <span :class="['strength-badge', fuerzaPassword.nivel]">
                    <i :class="fuerzaPassword.icono"></i>
                    {{ fuerzaPassword.texto }}
                  </span>
                </div>

                <div class="strength-bars">
                  <span
                    v-for="n in 4"
                    :key="n"
                    :class="['strength-seg', { filled: n <= fuerzaPassword.score }]"
                    :style="n <= fuerzaPassword.score ? { backgroundColor: fuerzaPassword.color } : {}"
                  ></span>
                </div>
              </div>

              <!-- REGLAS DE CONTRASEÑA -->
              <div class="rules-box">
                <p class="rules-title">Requisitos de contraseña:</p>
                <ul class="rules-list">
                  <li :class="{ met: reglas.longitud }">
                    <i :class="reglas.longitud ? 'fas fa-check-circle' : 'far fa-circle'"></i>
                    <span>Mínimo 8 caracteres</span>
                  </li>
                  <li :class="{ met: reglas.mayuscula }">
                    <i :class="reglas.mayuscula ? 'fas fa-check-circle' : 'far fa-circle'"></i>
                    <span>Al menos una letra mayúscula (A-Z)</span>
                  </li>
                  <li :class="{ met: reglas.minuscula }">
                    <i :class="reglas.minuscula ? 'fas fa-check-circle' : 'far fa-circle'"></i>
                    <span>Al menos una letra minúscula (a-z)</span>
                  </li>
                  <li :class="{ met: reglas.numero }">
                    <i :class="reglas.numero ? 'fas fa-check-circle' : 'far fa-circle'"></i>
                    <span>Al menos un número (0-9)</span>
                  </li>
                  <li :class="{ met: reglas.simbolo }">
                    <i :class="reglas.simbolo ? 'fas fa-check-circle' : 'far fa-circle'"></i>
                    <span>Al menos un signo o carácter especial (!@#$%&*...)</span>
                  </li>
                </ul>
              </div>
            </div>

            <div class="field">
              <label for="confirmar-password">Confirmar Contraseña *</label>
              <div class="password-input-wrap">
                <input
                  id="confirmar-password"
                  v-model="confirmarContrasena"
                  :type="mostrarConfirmar ? 'text' : 'password'"
                  required
                  minlength="8"
                  placeholder="Repite tu contraseña"
                />
                <button
                  type="button"
                  class="eye-btn"
                  @click="mostrarConfirmar = !mostrarConfirmar"
                  tabindex="-1"
                >
                  <i :class="mostrarConfirmar ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>
              <small
                v-if="confirmarContrasena.length > 0"
                :class="['match-hint', passwordsCoinciden ? 'ok' : 'err']"
              >
                <i :class="passwordsCoinciden ? 'fas fa-check' : 'fas fa-times'"></i>
                {{ passwordsCoinciden ? 'Las contraseñas coinciden' : 'Las contraseñas aún no coinciden' }}
              </small>
            </div>

            <button type="submit" class="btn-primary" :disabled="cargandoPassword" style="margin-top: 10px;">
              <span v-if="!cargandoPassword"><i class="fas fa-save"></i> Guardar Contraseña</span>
              <span v-else><i class="fas fa-spinner fa-spin"></i> Guardando...</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '../../utils/axios-config'
import Swal from 'sweetalert2'
import '../../assets/styles.css'

const router = useRouter()

const usuario = ref({
  nombre: localStorage.getItem('nombre') || 'Usuario',
  apellido_paterno: '',
  correo_electronico: localStorage.getItem('correo') || 'correo@institucion.edu',
  id_avatar: parseInt(localStorage.getItem('id_avatar'), 10) || 1,
})
const rol = ref(localStorage.getItem('rol') || 'usuario')
const nombreDivision = ref(localStorage.getItem('nombre_division') || '')
const nombreTurno = ref(localStorage.getItem('nombre_turno') || '')

const nuevaContrasena = ref('')
const confirmarContrasena = ref('')
const mostrarNueva = ref(false)
const mostrarConfirmar = ref(false)
const cargandoPassword = ref(false)
const cargandoAccion = ref(false)
const requiereCambioObligatorio = ref(localStorage.getItem('debe_cambiar_contrasena') === 'true')

const tituloRol = computed(() => {
  switch (rol.value) {
    case 'admin':
      return 'Administrador'
    case 'coordinador':
      return 'Coordinador'
    case 'profesor':
      return 'Profesor'
    case 'estudiante':
      return 'Estudiante'
    default:
      return 'Usuario'
  }
})

const reglas = computed(() => {
  const pwd = nuevaContrasena.value || ''
  return {
    longitud: pwd.length >= 8,
    mayuscula: /[A-Z]/.test(pwd),
    minuscula: /[a-z]/.test(pwd),
    numero: /[0-9]/.test(pwd),
    simbolo: /[^A-Za-z0-9]/.test(pwd),
  }
})

const fuerzaPassword = computed(() => {
  const r = reglas.value
  const pwd = nuevaContrasena.value || ''
  const criteriosCumplidos = [r.longitud, r.mayuscula, r.minuscula, r.numero, r.simbolo].filter(Boolean).length
  const bonusLongitud = pwd.length >= 12 ? 1 : 0
  const totalPuntos = criteriosCumplidos + bonusLongitud

  if (totalPuntos <= 2) {
    return {
      nivel: 'weak',
      texto: 'Muy débil',
      score: 1,
      color: '#ef4444',
      icono: 'fas fa-shield-virus',
    }
  }
  if (totalPuntos <= 4) {
    return {
      nivel: 'fair',
      texto: 'Débil',
      score: 2,
      color: '#f97316',
      icono: 'fas fa-exclamation-circle',
    }
  }
  if (totalPuntos === 5) {
    return {
      nivel: 'good',
      texto: 'Buena',
      score: 3,
      color: '#0284c7',
      icono: 'fas fa-shield-alt',
    }
  }
  return {
    nivel: 'strong',
    texto: 'Muy segura',
    score: 4,
    color: '#16a34a',
    icono: 'fas fa-check-shield',
  }
})

const passwordsCoinciden = computed(() => {
  return nuevaContrasena.value.length > 0 && nuevaContrasena.value === confirmarContrasena.value
})

const swalBase = {
  position: 'center',
  heightAuto: false,
  background: 'var(--bg-card)',
  color: 'var(--text-main)',
  backdrop: 'rgba(15, 23, 42, 0.45)',
  confirmButtonColor: '#3ABEF9',
  cancelButtonColor: '#94a3b8',
}

const validarPasswordSegura = (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres.'
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'La contraseña debe incluir al menos una letra mayúscula, una minúscula y un número.'
  }
  return null
}

onMounted(async () => {
  const userId = localStorage.getItem('id')
  if (userId) {
    try {
      const res = await axios.get(`/usuario/perfil/${userId}`)
      if (res.data && res.data.usuario) {
        usuario.value.nombre = res.data.usuario.nombre
        usuario.value.apellido_paterno = res.data.usuario.apellido_paterno || ''
        usuario.value.correo_electronico = res.data.usuario.correo_electronico
        usuario.value.id_avatar = res.data.usuario.id_avatar || 1
        if (typeof res.data.usuario.debe_cambiar_contrasena === 'boolean') {
          requiereCambioObligatorio.value = res.data.usuario.debe_cambiar_contrasena
          localStorage.setItem(
            'debe_cambiar_contrasena',
            res.data.usuario.debe_cambiar_contrasena ? 'true' : 'false',
          )
        }
      }
    } catch (error) {
      console.warn('No se pudo cargar el perfil completo', error)
    }
  }
})

const cambiarAvatar = async (id) => {
  cargandoAccion.value = true
  try {
    const userId = localStorage.getItem('id')
    await axios.patch(`/usuario/avatar/${userId}`, { id_avatar: id })

    usuario.value.id_avatar = id
    localStorage.setItem('id_avatar', String(id))

    window.dispatchEvent(new Event('avatar-actualizado'))

    await Swal.fire({
      ...swalBase,
      icon: 'success',
      title: 'Avatar actualizado',
      text: 'Tu foto de perfil se ha cambiado correctamente.',
      timer: 2000,
      showConfirmButton: false,
    })
  } catch (err) {
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error al cambiar avatar',
      text: err.response?.data?.message || 'Inténtalo de nuevo',
      confirmButtonText: 'Entendido',
    })
  } finally {
    cargandoAccion.value = false
  }
}

const cambiarContrasena = async () => {
  if (nuevaContrasena.value !== confirmarContrasena.value) {
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error',
      text: 'Las contraseñas no coinciden.',
      confirmButtonText: 'Entendido',
    })
    return
  }

  const errorSeguridad = validarPasswordSegura(nuevaContrasena.value)
  if (errorSeguridad) {
    await Swal.fire({
      ...swalBase,
      icon: 'warning',
      title: 'Contraseña poco segura',
      text: errorSeguridad,
      confirmButtonText: 'Entendido',
    })
    return
  }

  cargandoPassword.value = true
  try {
    await axios.patch('/auth/cambiar-contrasena', {
      nueva_contrasena: nuevaContrasena.value,
    })

    localStorage.setItem('debe_cambiar_contrasena', 'false')
    requiereCambioObligatorio.value = false
    nuevaContrasena.value = ''
    confirmarContrasena.value = ''

    await Swal.fire({
      ...swalBase,
      icon: 'success',
      title: '¡Contraseña actualizada!',
      text: 'Tu contraseña ha sido guardada correctamente.',
      confirmButtonText: 'Entendido',
    })

    switch (rol.value) {
      case 'admin':
      case 'coordinador':
        router.push({ name: 'dashboard' })
        break
      case 'profesor':
        router.push({ name: 'profesor-home' })
        break
      case 'estudiante':
        router.push({ name: 'alumno-home' })
        break
      default:
        router.push('/')
        break
    }
  } catch (err) {
    const dataMsg = err.response?.data?.message
    const mensajeError = Array.isArray(dataMsg)
      ? dataMsg.join(', ')
      : dataMsg || 'No se pudo cambiar la contraseña'

    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error',
      text: mensajeError,
      confirmButtonText: 'Entendido',
    })
  } finally {
    cargandoPassword.value = false
  }
}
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
  padding: 40px 24px;
  max-width: 1000px;
  margin: 0 auto;
}
.profesores-header {
  margin-bottom: 32px;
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
  margin-bottom: 10px;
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
  margin: 0 0 6px;
}
.header-text p {
  color: var(--text-muted);
  font-size: 0.92rem;
  margin: 0;
}

.perfil-layout {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 24px;
}
.perfil-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-card);
}

.info-card {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.avatar-large {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  background-color: var(--bg-hover);
  border: 3px solid #3ABEF9;
  margin-bottom: 16px;
  box-shadow: 0 4px 12px rgba(58, 190, 249, 0.2);
}
.avatar-img-fill {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.perfil-nombre {
  font-size: 1.4rem;
  color: var(--text-main);
  font-weight: 700;
  margin: 0 0 4px;
}
.perfil-rol {
  font-size: 0.85rem;
  font-weight: 600;
  color: #3ABEF9;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 8px;
}
.perfil-correo {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 24px;
}
.info-divider {
  width: 100%;
  height: 1px;
  background: var(--border-color);
  margin-bottom: 24px;
}
.info-row {
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}
.info-row:last-child {
  border-bottom: none;
}
.info-label {
  font-weight: 600;
  color: var(--text-muted);
  font-size: 0.9rem;
}
.info-value {
  color: var(--text-main);
  font-size: 0.9rem;
  text-align: right;
}

.avatar-selector {
  width: 100%;
}
.selector-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 12px;
  text-align: left;
}
.avatar-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}
.avatar-option {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  background-color: var(--bg-hover);
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 0;
}
.avatar-option:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
.avatar-option.active {
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.3);
  transform: scale(1.05);
}

.form-title {
  font-size: 1.2rem;
  color: var(--text-main);
  font-weight: 700;
  margin-bottom: 8px;
}
.form-desc {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 24px;
}
.alerta-seguridad {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  padding: 12px 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 20px;
  border: 1px solid rgba(239, 68, 68, 0.2);
}
.form-pass {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}
.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.password-input-wrap input {
  width: 100%;
  padding: 12px 44px 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.95rem;
  background: var(--bg-input);
  color: var(--text-main);
  outline: none;
  transition: all 0.2s;
  box-sizing: border-box;
}
.password-input-wrap input:focus {
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.15);
}
.eye-btn {
  position: absolute;
  right: 10px;
  background: transparent;
  border: none;
  color: var(--text-light);
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.eye-btn:hover {
  color: var(--text-main);
  background: var(--bg-hover);
}

/* MEDIDOR Y REGLAS */
.strength-box {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
}
.strength-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.strength-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
}
.strength-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 20px;
}
.strength-badge.weak {
  background: rgba(239, 68, 68, 0.14);
  color: #ef4444;
}
.strength-badge.fair {
  background: rgba(249, 115, 22, 0.14);
  color: #ea580c;
}
.strength-badge.good {
  background: rgba(2, 132, 199, 0.14);
  color: #0284c7;
}
.strength-badge.strong {
  background: rgba(22, 163, 74, 0.14);
  color: #16a34a;
}
.strength-bars {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.strength-seg {
  height: 6px;
  border-radius: 999px;
  background: var(--border-color);
  transition: background-color 0.2s ease;
}

.rules-box {
  margin-top: 8px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
}
.rules-title {
  margin: 0 0 8px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-main);
}
.rules-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.rules-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--text-muted);
  transition: color 0.2s ease;
}
.rules-list li i {
  font-size: 0.82rem;
  color: var(--text-light);
}
.rules-list li.met {
  color: var(--text-main);
  font-weight: 600;
}
.rules-list li.met i {
  color: #16a34a;
}

.match-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  margin-top: 4px;
}
.match-hint.ok {
  color: #16a34a;
}
.match-hint.err {
  color: #ef4444;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: #3ABEF9;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary:hover:not(:disabled) {
  background: #0284c7;
}
.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 800px) {
  .perfil-layout {
    grid-template-columns: 1fr;
  }
}
</style>