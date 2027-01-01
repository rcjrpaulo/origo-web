<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Clientes</div>
      <div class="card-body">
        <NuxtLink class="btn btn-primary" to="/clients/create">Criar</NuxtLink>
        <div class="table-responsive">
          <table class="table table-striped table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="client in clients" :key="client.id">
                <td>{{ client.id }}</td>
                <td>{{ client.name }}</td>
                <td>{{ client.email }}</td>
                <td>
                  <NuxtLink class="btn btn-primary" :to="`/clients/${client.id}/show`"> Ver </NuxtLink>
                  <NuxtLink class="btn btn-warning" :to="`/clients/${client.id}/edit`"> Editar </NuxtLink>

                  <span
                    v-if="client.can_delete"
                    class="btn btn-danger"
                    role="button"
                    tabindex="0"
                    @click="deleteUser(client.id)"
                    @keydown.enter="deleteUser(client.id)"
                    @keydown.space.prevent="deleteUser(client.id)"
                  >
                    Deletar
                  </span>
                </td>
              </tr>
            </tbody>
          </table>

          <div>
            <span
              v-for="pageNumber in totalPages"
              :key="pageNumber"
              class="btn"
              :class="pageNumber === page ? 'btn-primary' : 'btn-default'"
              role="button"
              tabindex="0"
              :aria-label="`Página ${pageNumber}`"
              :aria-current="pageNumber === page ? 'page' : undefined"
              @click="updatePage(pageNumber)"
              @keydown.enter="updatePage(pageNumber)"
              @keydown.space.prevent="updatePage(pageNumber)"
              >{{ pageNumber }}</span
            >
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import Swal from 'sweetalert2';
import { showApiError } from '~/utils/alerts';
import type { Client, Paginated } from '~/types';

const { $api } = useNuxtApp();

const clients = ref<Client[]>([]);
const page = ref(1);
const totalPages = ref(1);

async function fetchClients(): Promise<void> {
  const response = await $api<Paginated<Client>>('/clients', {
    query: { page: page.value },
  });
  // the current page no longer exists (e.g. its last client was deleted)
  if (page.value > 1 && page.value > response.meta.last_page) {
    return updatePage(response.meta.last_page);
  }

  clients.value = response.data;
  totalPages.value = response.meta.last_page;
}

async function updatePage(selectedPage: number) {
  page.value = selectedPage;
  await fetchClients();
}

async function deleteUser(id: number) {
  const result = await Swal.fire({
    title: 'Tem certeza ?',
    text: 'Você está prestes a deletar um cliente',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sim, deletar !',
    cancelButtonText: 'Não',
  });
  if (!result.isConfirmed) return;

  try {
    await $api(`/clients/${id}`, { method: 'DELETE' });
    await fetchClients();

    Swal.fire('Sucesso !', 'O cliente foi deletado com sucesso !', 'success');
  } catch (err) {
    showApiError(err);
  }
}

onMounted(() => fetchClients().catch(showApiError));
</script>
