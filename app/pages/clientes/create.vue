<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Criar cliente</div>
      <ClienteForm :cliente="novoCliente" :planos="planos" rotulo-salvar="Criar" @salvar="criarCliente" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2';
import { mostraErroDaApi } from '~/utils/alerts';
import { paraApi } from '~/utils/clientes';
import type { DadosDoCliente } from '~/types';

const { $api } = useNuxtApp();
const { planos } = usePlanos();

const novoCliente: DadosDoCliente = {
  nome: '',
  email: '',
  telefone: '',
  estado: '',
  cidade: '',
  data_de_nascimento: '',
  planos: [],
};

async function criarCliente(dados: DadosDoCliente) {
  try {
    await $api('/clientes', { method: 'POST', body: paraApi(dados) });

    Swal.fire('Sucesso !', 'Cliente criado com sucesso !', 'success');

    await navigateTo('/clientes');
  } catch (err) {
    mostraErroDaApi(err);
  }
}
</script>
