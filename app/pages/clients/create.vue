<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Criar cliente</div>
      <ClientForm :client="newClient" :plans="plans" save-label="Criar" @save="createClient" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2';
import { showApiError } from '~/utils/alerts';
import { toApiBody } from '~/utils/clients';
import type { ClientData } from '~/types';

const { $api } = useNuxtApp();
const { plans } = usePlans();

const newClient: ClientData = {
  name: '',
  email: '',
  phone: '',
  state: '',
  city: '',
  birth_date: '',
  plans: [],
};

async function createClient(data: ClientData) {
  try {
    await $api('/clients', { method: 'POST', body: toApiBody(data) });

    Swal.fire('Sucesso !', 'Cliente criado com sucesso !', 'success');

    await navigateTo('/clients');
  } catch (err) {
    showApiError(err);
  }
}
</script>
