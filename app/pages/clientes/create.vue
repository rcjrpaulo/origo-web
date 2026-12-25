<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Criar cliente</div>
      <form action="#" @submit.prevent="criarCliente">
        <div class="card-body">
          <div class="my-2">
            <label for="nome">Nome</label>
            <input
              id="nome"
              v-model="form.nome"
              required
              type="text"
              class="form-control"
              @invalid="mostraMsgDeErro('Nome obrigatório !')"
            />
          </div>
          <div class="my-2">
            <label for="email">Email</label>
            <input
              id="email"
              v-model="form.email"
              required
              type="email"
              class="form-control"
              @invalid="mostraMsgDeErro('Email obrigatório !')"
            />
          </div>
          <div class="my-2">
            <label for="telefone">Telefone</label>
            <input
              id="telefone"
              v-model="form.telefone"
              v-maska="'(##) #########'"
              required
              type="text"
              class="form-control"
              @invalid="mostraMsgDeErro('Telefone obrigatório !')"
            />
          </div>
          <div class="my-2">
            <label for="estado">Estado</label>
            <select
              id="estado"
              v-model="estadoSelecionado"
              required
              name="estado"
              class="form-control"
              @change="fetchCidades"
              @invalid="mostraMsgDeErro('Estado obrigatória !')"
            >
              <option
                v-for="estado in estados"
                :key="estado.id"
                :value="estado.id"
              >
                {{ estado.nome }}
              </option>
            </select>
          </div>
          <div class="my-2">
            <label for="cidade">Cidade</label>
            <select
              id="cidade"
              v-model="form.cidade"
              required
              name="cidade"
              class="form-control"
              @invalid="mostraMsgDeErro('Cidade obrigatória !')"
            >
              <option
                v-for="cidade in cidades"
                :key="cidade.id"
                :value="cidade.nome"
              >
                {{ cidade.nome }}
              </option>
            </select>
          </div>
          <div class="my-2">
            <label for="data_de_nascimento">Data de Nascimento</label>
            <input
              id="data_de_nascimento"
              v-model="form.data_de_nascimento"
              required
              type="date"
              class="form-control"
              @invalid="mostraMsgDeErro('Data de Nascimento obrigatória !')"
            />
          </div>
          <div class="my-2">
            <label for="planos">Planos</label>
            <Multiselect
              id="planos"
              v-model="form.planos"
              track-by="nome"
              label="nome"
              :multiple="true"
              :options="planos"
            />
          </div>

          <div class="my-2">
            <NuxtLink class="btn btn-primary" to="/clientes">Voltar</NuxtLink>
            <button type="submit" class="btn btn-success">Criar</button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'
import Multiselect from 'vue-multiselect'
import { vMaska } from 'maska/vue'
import { mostraErroDaApi, mostraMsgDeErro } from '~/utils/alerts'
import type { Localidade, Plano } from '~/types'

const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades'

const { $api } = useNuxtApp()

const form = reactive({
  nome: '',
  email: '',
  telefone: '',
  estado: '',
  cidade: '',
  data_de_nascimento: '',
  planos: [] as Plano[],
})
const estadoSelecionado = ref<number | null>(null)
const planos = ref<Plano[]>([])
const estados = ref<Localidade[]>([])
const cidades = ref<Localidade[]>([])

async function criarCliente() {
  try {
    const estado = estados.value.find((e) => e.id === estadoSelecionado.value)
    if (estado) {
      form.estado = estado.nome
    }

    await $api('/clientes', {
      method: 'POST',
      body: { ...form, planos: form.planos.map((plano) => plano.id) },
    })

    Swal.fire('Sucesso !', 'Cliente criado com sucesso !', 'success')

    await navigateTo('/clientes')
  } catch (err) {
    mostraErroDaApi(err)
  }
}

async function fetchPlanos() {
  try {
    const response = await $api<{ data: Plano[] }>('/planos')
    planos.value = response.data
  } catch (err) {
    mostraErroDaApi(err)
  }
}

async function fetchEstados() {
  try {
    estados.value = await $fetch<Localidade[]>(`${IBGE}/estados`)
  } catch (error) {
    Swal.fire('Erro !', String(error), 'error')
  }
}

async function fetchCidades() {
  try {
    cidades.value = await $fetch<Localidade[]>(
      `${IBGE}/estados/${estadoSelecionado.value}/municipios`,
    )
  } catch (error) {
    Swal.fire('Erro !', String(error), 'error')
  }
}

onMounted(() => {
  fetchPlanos()
  fetchEstados()
})
</script>
