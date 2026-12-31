<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Registrar</div>
      <div class="card-body">
        <form action="#" @submit.prevent="register">
          <p class="card-text">Faça seu cadastro</p>

          <input
            v-model="name"
            required
            type="text"
            class="form-control"
            @invalid="mostraMsgDeErro('Nome obrigatório !')"
          />
          <input
            v-model="email"
            required
            type="email"
            class="form-control"
            @invalid="mostraMsgDeErro('Email obrigatório !')"
          />
          <input
            v-model="password"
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

const name = ref('teste');
const email = ref('teste@teste.com');
const password = ref('admin');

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
