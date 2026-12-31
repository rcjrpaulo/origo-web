<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Registrar</div>
      <div class="card-body">
        <form action="#" @submit.prevent="register">
          <p class="card-text">Faça seu cadastro</p>

          <input
            v-model="name"
            aria-label="Nome"
            placeholder="Nome"
            required
            type="text"
            class="form-control"
            @invalid="mostraMsgDeErro('Nome obrigatório !')"
          />
          <input
            v-model="email"
            aria-label="Email"
            placeholder="Email"
            required
            type="email"
            class="form-control"
            @invalid="mostraMsgDeErro('Email obrigatório !')"
          />
          <input
            v-model="password"
            aria-label="Senha"
            placeholder="Senha"
            required
            type="password"
            class="form-control"
            @invalid="mostraMsgDeErro('Senha obrigatória !')"
          />

          <button type="submit" class="btn btn-primary mt-3">Cadastrar</button>
        </form>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { mostraErroDaApi, mostraMsgDeErro } from '~/utils/alerts';

const { $api } = useNuxtApp();
const auth = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');

async function register() {
  try {
    await $api('/auth/register', {
      method: 'POST',
      body: { name: name.value, email: email.value, password: password.value },
    });

    await auth.login({ email: email.value, password: password.value });

    await navigateTo('/clientes');
  } catch (err) {
    mostraErroDaApi(err);
  }
}
</script>
