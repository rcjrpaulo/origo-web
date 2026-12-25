<template>
  <div class="container">
    <div class="card mt-3">
      <div class="card-header">Editar cliente</div>
      <form action="#" @submit.prevent="atualizarCliente">
        <div v-if="cliente" class="card-body">
          <div class="my-2">
            <label for="nome">Nome</label>
            <input
              id="nome"
              v-model="cliente.nome"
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
              v-model="cliente.email"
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
              v-model="cliente.telefone"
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
              v-model="cliente.cidade"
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
              v-model="cliente.data_de_nascimento"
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
              v-model="cliente.planos"
              track-by="nome"
              label="nome"
              :multiple="true"
              :options="planos"
            />
          </div>

          <div class="my-2">
            <NuxtLink class="btn btn-primary" to="/clientes">Voltar</NuxtLink>
            <button type="submit" class="btn btn-success">Salvar</button>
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
import type { Cliente, Localidade, Plano } from '~/types'

const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades'

const { $api } = useNuxtApp()
const route = useRoute()

const cliente = ref<Cliente | null>(null)
const estadoSelecionado = ref<number | null>(null)
const planos = ref<Plano[]>([])
const estados = ref<Localidade[]>([])
const cidades = ref<Localidade[]>([])

async function atualizarCliente() {
  if (!cliente.value) return

  try {
    const estado = estados.value.find((e) => e.id === estadoSelecionado.value)
    if (estado) {
      cliente.value.estado = estado.nome
    }

    await $api(`/clientes/${cliente.value.id}`, {
      method: 'PUT',
      body: {
        ...cliente.value,
        planos: cliente.value.planos.map((plano) => plano.id),
      },
    })
    Swal.fire('Sucesso !', 'Cliente atualizado com sucesso !', 'success')

    await navigateTo('/clientes')
  } catch (err) {
    mostraErroDaApi(err)
  }
}

async function fetchCliente() {
  try {
    const response = await $api<{ data: Cliente }>(
      `/clientes/${route.params.id}`,
    )
    cliente.value = response.data

    await fetchEstados()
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
    return
  }

  // seleciona o estado já gravado no cliente e carrega as cidades dele
  const atual = estados.value.find((e) => e.nome === cliente.value?.estado)
  if (atual) {
    estadoSelecionado.value = atual.id
    await fetchCidades()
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
  fetchCliente()
  fetchPlanos()
})
</script>
