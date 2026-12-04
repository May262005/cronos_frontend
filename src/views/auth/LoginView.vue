<template>
  <div class="login-wrapper">
    <div class="login-split-card">
      <!-- PANEL INFORMATIVO / MARCA -->
      <aside class="brand-panel">
        <div class="brand-top">
          <span class="brand-badge">
            <i class="fas fa-university"></i> UTEQ
          </span>
          <h1 class="brand-title">CRONOS</h1>
          <p class="brand-desc">
            Plataforma académica para consultar horarios, gestionar asesorías y agendar citas de apoyo estudiantil.
          </p>
        </div>

        <ul class="brand-features">
          <li>
            <span class="feat-icon"><i class="fas fa-calendar-week"></i></span>
            <div>
              <strong>Horarios actualizados</strong>
              <small>Consulta tu carga académica y descárgala en PDF o PNG.</small>
            </div>
          </li>
          <li>
            <span class="feat-icon"><i class="fas fa-chalkboard-teacher"></i></span>
            <div>
              <strong>Asesorías académicas</strong>
              <small>Coordina sesiones de apoyo con tus docentes.</small>
            </div>
          </li>
          <li>
            <span class="feat-icon"><i class="fas fa-brain"></i></span>
            <div>
              <strong>Orientación psicológica</strong>
              <small>Accede a citas confidenciales de bienestar estudiantil.</small>
            </div>
          </li>
        </ul>

        <div class="brand-footer">
          <span>Gestión académica y estudiantil</span>
        </div>
      </aside>

      <!-- PANEL DE INICIO DE SESIÓN -->
      <section class="form-panel">
        <div class="logo-section">
          <div class="login-eyebrow">
            <span class="dot"></span> PORTAL INSTITUCIONAL
          </div>
          <img src="../../imagenes/logo1.png" class="img-lo-reg" alt="Logo Cronos" />
          <h2 class="welcome-text">Bienvenido de nuevo</h2>
          <p class="subtitle-text">Ingresa tus credenciales para acceder al sistema.</p>
        </div>

        <form @submit.prevent="handleSubmit" class="form-lg">
          <div class="input-group">
            <label for="correo">Correo Electrónico</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope"></i>
              <input
                id="correo"
                v-model.trim="correo_electronico"
                type="email"
                placeholder="correo@institucion.edu"
                autocomplete="email"
                :disabled="cargando"
                required
              />
            </div>
          </div>

          <div class="input-group">
            <label for="contrasena">Contraseña</label>
            <div class="input-wrapper">
              <i class="fas fa-lock"></i>
              <input
                id="contrasena"
                v-model="contrasena"
                :type="mostrarPassword ? 'text' : 'password'"
                placeholder="••••••••"
                autocomplete="current-password"
                :disabled="cargando"
                required
              />
              <button
                type="button"
                class="toggle-pass-btn"
                @click="mostrarPassword = !mostrarPassword"
                :title="mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                tabindex="-1"
              >
                <i :class="mostrarPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
          </div>

          <div class="btn-container">
            <button type="submit" class="btn-primary-login" :disabled="cargando">
              <span>{{ cargando ? 'Ingresando...' : 'Iniciar Sesión' }}</span>
              <i v-if="!cargando" class="fas fa-arrow-right"></i>
              <i v-else class="fas fa-spinner fa-spin"></i>
            </button>
          </div>

          <p class="login-help-note">
            <i class="fas fa-shield-alt"></i>
            Si cuentas con contraseña temporal, se te pedirá actualizarla al entrar.
          </p>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup>
import axios from '../../utils/axios-config'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const router = useRouter()
const correo_electronico = ref('')
const contrasena = ref('')
const mostrarPassword = ref(false)
const cargando = ref(false)

const swalBase = {
  background: 'var(--bg-card)',
  color: 'var(--text-main)',
  confirmButtonColor: '#3ABEF9',
  width: '400px',
}

const obtenerRutaPerfilPorRol = (rol) => {
  if (rol === 'profesor') return '/profesor/perfil'
  if (rol === 'estudiante') return '/alumno/perfil'
  return '/perfil'
}

const obtenerRutaInicioPorRol = (rol) => {
  switch (rol) {
    case 'estudiante':
      return { name: 'alumno-home' }
    case 'admin':
    case 'coordinador':
      return { name: 'dashboard' }
    case 'profesor':
      return { name: 'profesor-home' }
    default:
      return { name: 'login' }
  }
}

const handleSubmit = () => {
  if (!cargando.value) {
    login()
  }
}

const login = async () => {
  const correoLimpio = correo_electronico.value.trim().toLowerCase()

  if (!correoLimpio || !contrasena.value) {
    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Campos incompletos',
      text: 'Por favor, ingresa tu correo y contraseña.',
      confirmButtonText: 'OK',
      iconColor: '#E54848',
    })
    return
  }

  cargando.value = true
  try {
    const res = await axios.post('/auth/login', {
      correo_electronico: correoLimpio,
      contrasena: contrasena.value,
    })

    const debeCambiar = Boolean(res.data.debe_cambiar_contrasena)

    // Guardamos los datos en localStorage
    localStorage.setItem('access_token', res.data.token)
    localStorage.setItem('id', res.data.id)
    localStorage.setItem('id_rol', res.data.id_rol ?? '')
    localStorage.setItem('nombre', res.data.nombre)
    localStorage.setItem('rol', res.data.rol)
    localStorage.setItem('id_avatar', res.data.id_avatar || 1)
    localStorage.setItem('debe_cambiar_contrasena', debeCambiar ? 'true' : 'false')

    // División y turno para cualquier rol
    localStorage.setItem('id_division', res.data.id_division ?? '')
    localStorage.setItem('id_turno', res.data.id_turno ?? '')
    localStorage.setItem('nombre_division', res.data.nombre_division ?? '')
    localStorage.setItem('abreviatura_division', res.data.abreviatura_division ?? '')
    localStorage.setItem('nombre_turno', res.data.nombre_turno ?? '')

    if (debeCambiar) {
      await Swal.fire({
        ...swalBase,
        icon: 'warning',
        title: 'Cambio de contraseña obligatorio',
        text: 'Por seguridad, debes establecer una contraseña nueva y segura en tu primer inicio de sesión.',
        confirmButtonText: 'Ir a cambiar contraseña',
      })
      router.push(obtenerRutaPerfilPorRol(res.data.rol))
      return
    }

    await Swal.fire({
      ...swalBase,
      icon: 'success',
      title: '¡Bienvenido!',
      text: `Hola ${res.data.nombre}`,
      showConfirmButton: false,
      timer: 1500,
      iconColor: '#3ABEF9',
    })

    router.push(obtenerRutaInicioPorRol(res.data.rol))
  } catch (err) {
    const dataMsg = err.response?.data?.message
    const mensajeError = Array.isArray(dataMsg)
      ? dataMsg.join(', ')
      : dataMsg || 'Error al iniciar sesión'

    await Swal.fire({
      ...swalBase,
      icon: 'error',
      title: 'Error de inicio de sesión',
      text: mensajeError,
      confirmButtonText: 'OK',
      iconColor: '#E54848',
    })
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
.login-wrapper {
  min-height: calc(100vh - 72px);
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 12% 18%, rgba(58, 190, 249, 0.14), transparent 42%),
    radial-gradient(circle at 88% 82%, rgba(2, 132, 199, 0.12), transparent 45%),
    var(--bg-body);
  padding: 36px 20px;
  transition: background-color 0.3s ease;
}

.login-split-card {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  width: 100%;
  max-width: 920px;
  background: var(--bg-card);
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
  transition: background-color 0.3s, border-color 0.3s;
}

/* PANEL IZQUIERDO */
.brand-panel {
  background: linear-gradient(155deg, #1e3a5f 0%, #0284c7 62%, #3ABEF9 100%);
  color: #ffffff;
  padding: 40px 34px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 28px;
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin-bottom: 14px;
}

.brand-title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  margin: 0 0 10px;
}

.brand-desc {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.9);
}

.brand-features {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.brand-features li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.feat-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.16);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.92rem;
  flex-shrink: 0;
  margin-top: 2px;
}

.brand-features strong {
  display: block;
  font-size: 0.88rem;
  font-weight: 700;
}

.brand-features small {
  display: block;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.82);
  margin-top: 2px;
  line-height: 1.35;
}

.brand-footer {
  font-size: 0.76rem;
  color: rgba(255, 255, 255, 0.75);
  border-top: 1px solid rgba(255, 255, 255, 0.18);
  padding-top: 14px;
}

/* PANEL DERECHO */
.form-panel {
  padding: 42px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.logo-section {
  text-align: center;
  margin-bottom: 26px;
}

.login-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.68rem;
  font-weight: 700;
  color: #0284c7;
  background: rgba(58, 190, 249, 0.13);
  padding: 4px 11px;
  border-radius: 999px;
  letter-spacing: 0.1em;
  margin-bottom: 12px;
}

.login-eyebrow .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3ABEF9;
}

.img-lo-reg {
  height: 68px;
  margin-bottom: 12px;
  filter: brightness(0) saturate(100%) invert(18%) sepia(60%) saturate(2000%) hue-rotate(190deg) brightness(90%) contrast(90%);
  transition: filter 0.3s ease;
}

[data-theme="dark"] .img-lo-reg {
  filter: brightness(0) invert(1);
}

.welcome-text {
  color: var(--text-main);
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0 0 6px;
}

.subtitle-text {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin: 0;
}

.form-lg {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.input-group label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-muted);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper i.fa-envelope,
.input-wrapper i.fa-lock {
  position: absolute;
  left: 15px;
  color: var(--text-light);
  font-size: 0.92rem;
  pointer-events: none;
}

.input-wrapper input {
  width: 100%;
  padding: 13px 44px 13px 42px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  font-size: 0.94rem;
  background: var(--bg-input);
  color: var(--text-main);
  transition: all 0.2s ease;
  outline: none;
}

.input-wrapper input::placeholder {
  color: var(--text-light);
}

.input-wrapper input:focus {
  border-color: #3ABEF9;
  box-shadow: 0 0 0 3px rgba(58, 190, 249, 0.15);
}

.toggle-pass-btn {
  position: absolute;
  right: 12px;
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
  transition: color 0.15s ease, background-color 0.15s ease;
}

.toggle-pass-btn:hover {
  color: var(--text-main);
  background: var(--bg-hover);
}

.btn-container {
  margin-top: 6px;
}

.btn-primary-login {
  width: 100%;
  background: #3ABEF9;
  color: white;
  border: none;
  padding: 14px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s ease;
}

.btn-primary-login:hover:not(:disabled) {
  background: #0284c7;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(58, 190, 249, 0.3);
}

.btn-primary-login:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.login-help-note {
  margin: 4px 0 0;
  font-size: 0.78rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
}

.login-help-note i {
  color: #3ABEF9;
}

@media (max-width: 860px) {
  .login-split-card {
    grid-template-columns: 1fr;
    max-width: 460px;
  }

  .brand-panel {
    padding: 26px 24px;
    gap: 18px;
  }

  .brand-title {
    font-size: 1.6rem;
  }

  .brand-features {
    gap: 12px;
  }

  .form-panel {
    padding: 32px 24px;
  }
}

@media (max-width: 480px) {
  .login-wrapper {
    padding: 20px 14px;
  }

  .welcome-text {
    font-size: 1.3rem;
  }
}
</style>