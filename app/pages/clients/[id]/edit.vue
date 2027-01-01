<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Editar cliente</div>
      <ClientForm :client="client" :plans="plans" save-label="Salvar" @save="updateClient" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2';
import { showApiError } from '~/utils/alerts';
import { toApiBody } from '~/utils/clients';
import type { ClientData } from '~/types';

const { $api } = useNuxtApp();
const route = useRoute();
const { client } = useClient();
const { plans } = usePlans();

async function updateClient(data: ClientData) {
  try {
    await $api(`/clients/${route.params.id}`, { method: 'PUT', body: toApiBody(data) });

    Swal.fire('Sucesso !', 'Cliente atualizado com sucesso !', 'success');

    await navigateTo('/clients');
  } catch (err) {
    showApiError(err);
  }
}
</script>
