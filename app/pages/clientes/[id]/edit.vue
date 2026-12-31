<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Editar cliente</div>
      <ClienteForm :cliente="cliente" :planos="planos" rotulo-salvar="Salvar" @salvar="atualizarCliente" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2';
import { mostraErroDaApi } from '~/utils/alerts';
import { paraApi } from '~/utils/clientes';
import type { DadosDoCliente } from '~/types';

const { $api } = useNuxtApp();
const route = useRoute();
const { cliente } = useCliente();
const { planos } = usePlanos();

async function atualizarCliente(dados: DadosDoCliente) {
  try {
    await $api(`/clientes/${route.params.id}`, { method: 'PUT', body: paraApi(dados) });

    Swal.fire('Sucesso !', 'Cliente atualizado com sucesso !', 'success');

    await navigateTo('/clientes');
  } catch (err) {
    mostraErroDaApi(err);
  }
}
</script>
