<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Ver cliente</div>
      <div v-if="client" class="card-body">
        <div class="my-2">
          <label for="name">Nome</label>
          <input id="name" :value="client.name" disabled type="text" class="form-control" />
        </div>
        <div class="my-2">
          <label for="email">Email</label>
          <input id="email" :value="client.email" disabled type="email" class="form-control" />
        </div>
        <div class="my-2">
          <label for="phone">Telefone</label>
          <input
            id="phone"
            v-maska="'(##) #########'"
            :value="client.phone"
            disabled
            type="text"
            class="form-control"
          />
        </div>
        <div class="my-2">
          <label for="state">Estado</label>
          <input id="state" :value="client.state" disabled type="text" class="form-control" />
        </div>
        <div class="my-2">
          <label for="city">Cidade</label>
          <input id="city" :value="client.city" disabled type="text" class="form-control" />
        </div>
        <div class="my-2">
          <label for="birth_date">Data de Nascimento</label>
          <input id="birth_date" :value="client.birth_date" disabled type="date" class="form-control" />
        </div>
        <div class="my-2">
          <label for="plans">Planos</label>
          <Multiselect
            id="plans"
            :model-value="client.plans"
            disabled
            track-by="name"
            label="name"
            :multiple="true"
            :options="plans"
          />
        </div>

        <div class="my-2">
          <NuxtLink class="btn btn-primary" to="/clients">Voltar</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Multiselect from 'vue-multiselect';
import { vMaska } from 'maska/vue';

const { client } = useClient();
const { plans } = usePlans();
</script>
