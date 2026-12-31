<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Ver cliente</div>
      <div v-if="cliente" class="card-body">
        <div class="my-2">
          <label for="nome">Nome</label>
          <input id="nome" :value="cliente.nome" disabled type="text" class="form-control" />
        </div>
        <div class="my-2">
          <label for="email">Email</label>
          <input id="email" :value="cliente.email" disabled type="email" class="form-control" />
        </div>
        <div class="my-2">
          <label for="telefone">Telefone</label>
          <input
            id="telefone"
            v-maska="'(##) #########'"
            :value="cliente.telefone"
            disabled
            type="text"
            class="form-control"
          />
        </div>
        <div class="my-2">
          <label for="estado">Estado</label>
          <input id="estado" :value="cliente.estado" disabled type="text" class="form-control" />
        </div>
        <div class="my-2">
          <label for="cidade">Cidade</label>
          <input id="cidade" :value="cliente.cidade" disabled type="text" class="form-control" />
        </div>
        <div class="my-2">
          <label for="data_de_nascimento">Data de Nascimento</label>
          <input
            id="data_de_nascimento"
            :value="cliente.data_de_nascimento"
            disabled
            type="date"
            class="form-control"
          />
        </div>
        <div class="my-2">
          <label for="planos">Planos</label>
          <Multiselect
            id="planos"
            :model-value="cliente.planos"
            disabled
            track-by="nome"
            label="nome"
            :multiple="true"
            :options="planos"
          />
        </div>

        <div class="my-2">
          <NuxtLink class="btn btn-primary" to="/clientes">Voltar</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Multiselect from 'vue-multiselect';
import { vMaska } from 'maska/vue';

const { cliente } = useCliente();
const { planos } = usePlanos();
</script>
