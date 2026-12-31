<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Login</div>
      <div class="card-body">
        <form action="#" @submit.prevent="login">
          <p class="card-text">Entre com suas credenciais</p>

          <input
            v-model="email"
            aria-label="Email"
            placeholder="Email"
            type="email"
            required
            class="form-control"
            @invalid="mostraMsgDeErro('Email obrigatório !')"
          />
          <input
            v-model="password"
            aria-label="Senha"
            placeholder="Senha"
            type="password"
            required
            class="form-control"
            @invalid="mostraMsgDeErro('Senha obrigatória !')"
          />

          <button class="btn btn-primary mt-3" type="submit">Fazer Login</button>
        </form>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { mostraErroDaApi, mostraMsgDeErro } from '~/utils/alerts';

const auth = useAuthStore();

const email = ref('');
const password = ref('');

async function login() {
  try {
    await auth.login({ email: email.value, password: password.value });

    await navigateTo('/clientes');
  } catch (err) {
    mostraErroDaApi(err);
  }
}
</script>
