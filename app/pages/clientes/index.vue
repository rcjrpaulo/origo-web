<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Clientes</div>
      <div class="card-body">
        <NuxtLink class="btn btn-primary" to="/clientes/create">Criar</NuxtLink>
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
              <tr v-for="cliente in clientes" :key="cliente.id">
                <td>{{ cliente.id }}</td>
                <td>{{ cliente.nome }}</td>
                <td>{{ cliente.email }}</td>
                <td>
                  <NuxtLink class="btn btn-primary" :to="`/clientes/${cliente.id}/show`"> Ver </NuxtLink>
                  <NuxtLink class="btn btn-warning" :to="`/clientes/${cliente.id}/edit`"> Editar </NuxtLink>

                  <span
                    v-if="cliente.pode_deletar"
                    class="btn btn-danger"
                    role="button"
                    tabindex="0"
                    @click="deleteUser(cliente.id)"
                    @keydown.enter="deleteUser(cliente.id)"
                    @keydown.space.prevent="deleteUser(cliente.id)"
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
import { mostraErroDaApi } from '~/utils/alerts';
import type { Cliente, Paginado } from '~/types';

const { $api } = useNuxtApp();

const clientes = ref<Cliente[]>([]);
const page = ref(1);
const totalPages = ref(1);

async function fetchClientes(): Promise<void> {
  const response = await $api<Paginado<Cliente>>('/clientes', {
    query: { page: page.value },
  });
  // a página atual deixou de existir (ex.: deletou o último cliente dela)
  if (page.value > 1 && page.value > response.meta.last_page) {
    return updatePage(response.meta.last_page);
  }

  clientes.value = response.data;
  totalPages.value = response.meta.last_page;
}

async function updatePage(selectedPage: number) {
  page.value = selectedPage;
  await fetchClientes();
}

async function deleteUser(id: number) {
  const result = await Swal.fire({
    title: 'Tem certeza ?',
    text: 'Você está preste a deletar um cliente',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sim, deletar !',
    cancelButtonText: 'Não',
  });
  if (!result.isConfirmed) return;

  try {
    await $api(`/clientes/${id}`, { method: 'DELETE' });
    await fetchClientes();

    Swal.fire('Sucesso !', 'O cliente foi deletado com sucesso !', 'success');
  } catch (err) {
    mostraErroDaApi(err);
  }
}

onMounted(() => fetchClientes().catch(mostraErroDaApi));
</script>
