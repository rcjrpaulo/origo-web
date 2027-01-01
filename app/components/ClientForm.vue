<template>
  <form action="#" @submit.prevent="save">
    <div v-if="formData" class="card-body">
      <div class="my-2">
        <label for="name">Nome</label>
        <input
          id="name"
          v-model="formData.name"
          required
          type="text"
          class="form-control"
          @invalid="showErrorMessage('Nome obrigatório !')"
        />
      </div>
      <div class="my-2">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="formData.email"
          required
          type="email"
          class="form-control"
          @invalid="showErrorMessage('Email obrigatório !')"
        />
      </div>
      <div class="my-2">
        <label for="phone">Telefone</label>
        <input
          id="phone"
          v-model="formData.phone"
          v-maska="'(##) #########'"
          required
          type="text"
          class="form-control"
          @invalid="showErrorMessage('Telefone obrigatório !')"
        />
      </div>
      <div class="my-2">
        <label for="state">Estado</label>
        <select
          id="state"
          v-model="selectedStateId"
          required
          name="state"
          class="form-control"
          @change="fetchCities(selectedStateId)"
          @invalid="showErrorMessage('Estado obrigatório !')"
        >
          <option v-for="state in states" :key="state.id" :value="state.id">
            {{ state.nome }}
          </option>
        </select>
      </div>
      <div class="my-2">
        <label for="city">Cidade</label>
        <select
          id="city"
          v-model="formData.city"
          required
          name="city"
          class="form-control"
          @invalid="showErrorMessage('Cidade obrigatória !')"
        >
          <option v-for="city in cities" :key="city.id" :value="city.nome">
            {{ city.nome }}
          </option>
        </select>
      </div>
      <div class="my-2">
        <label for="birth_date">Data de Nascimento</label>
        <input
          id="birth_date"
          v-model="formData.birth_date"
          required
          type="date"
          class="form-control"
          @invalid="showErrorMessage('Data de Nascimento obrigatória !')"
        />
      </div>
      <div class="my-2">
        <label for="plans">Planos</label>
        <Multiselect
          id="plans"
          v-model="formData.plans"
          track-by="name"
          label="name"
          :multiple="true"
          :options="plans"
        />
      </div>

      <div class="my-2">
        <NuxtLink class="btn btn-primary" to="/clients">Voltar</NuxtLink>
        <button type="submit" class="btn btn-success">{{ saveLabel }}</button>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import Multiselect from 'vue-multiselect';
import { vMaska } from 'maska/vue';
import { showErrorMessage } from '~/utils/alerts';
import type { ClientData, Plan } from '~/types';

const props = defineProps<{
  /** Initial values. While it is `null` (loading or refused by the API) the fields are not shown. */
  client: ClientData | null;
  plans: Plan[];
  saveLabel: string;
}>();
const emit = defineEmits<{ save: [data: ClientData] }>();

const { states, cities, fetchStates, fetchCities } = useLocations();
const formData = ref<ClientData | null>(null);
// The client stores the name of the state; IBGE needs the id to list the cities.
const selectedStateId = ref<number | null>(null);

watch(() => props.client, fillForm, { immediate: true });

async function fillForm(client: ClientData | null) {
  if (!client) return;

  // a copy: typing here does not change the object of the page
  formData.value = { ...client };
  await fetchStates();

  // when editing, selects the state already stored in the client and loads its cities
  const storedState = states.value.find(state => state.nome === client.state);
  if (storedState) {
    selectedStateId.value = storedState.id;
    await fetchCities(storedState.id);
  }
}

function save() {
  if (!formData.value) return;

  // state missing from the IBGE list: keeps the one already stored
  const chosenState = states.value.find(state => state.id === selectedStateId.value);
  emit('save', { ...formData.value, state: chosenState?.nome ?? formData.value.state });
}
</script>
