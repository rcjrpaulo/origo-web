<template>
  <div>
    <nav class="navbar navbar-expand-lg navbar-light bg-light">
      <div class="container-fluid">
        <a class="navbar-brand" href="#">origo-web</a>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="navbarSupportedContent"
          aria-label="Abrir menu"
          :aria-expanded="menuAberto"
          @click="menuAberto = !menuAberto"
        >
          <span class="navbar-toggler-icon" />
        </button>
        <div
          id="navbarSupportedContent"
          class="collapse navbar-collapse"
          :class="{ show: menuAberto }"
        >
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li v-if="auth.loggedIn" class="nav-item">
              <span class="nav-link"
                ><b>Olá, {{ auth.user?.name }}</b></span
              >
            </li>
            <li class="nav-item">
              <NuxtLink class="nav-link" to="/">Home</NuxtLink>
            </li>

            <li>
              <NuxtLink v-if="!auth.loggedIn" class="nav-link" to="/login"
                >Login</NuxtLink
              >
            </li>

            <li>
              <a
                v-if="auth.loggedIn"
                href="#"
                class="nav-link"
                @click.prevent="logout"
                >Logout</a
              >
            </li>

            <li>
              <NuxtLink v-if="!auth.loggedIn" class="nav-link" to="/register"
                >Cadastrar</NuxtLink
              >
            </li>

            <li>
              <NuxtLink v-if="auth.loggedIn" class="nav-link" to="/clientes"
                >Clientes</NuxtLink
              >
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <slot />
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore()

// em telas pequenas o menu fica recolhido e abre por este botão
const menuAberto = ref(false)

async function logout() {
  await auth.logout()

  await navigateTo('/login')
}
</script>
