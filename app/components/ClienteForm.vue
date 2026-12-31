<template>
  <form action="#" @submit.prevent="salvar">
    <div v-if="dados" class="card-body">
      <div class="my-2">
        <label for="nome">Nome</label>
        <input
          id="nome"
          v-model="dados.nome"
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
          v-model="dados.email"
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
          v-model="dados.telefone"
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
          @change="fetchCidades(estadoSelecionado)"
          @invalid="mostraMsgDeErro('Estado obrigatória !')"
        >
          <option v-for="estado in estados" :key="estado.id" :value="estado.id">
            {{ estado.nome }}
          </option>
        </select>
      </div>
      <div class="my-2">
        <label for="cidade">Cidade</label>
        <select
          id="cidade"
          v-model="dados.cidade"
          required
          name="cidade"
          class="form-control"
          @invalid="mostraMsgDeErro('Cidade obrigatória !')"
        >
          <option v-for="cidade in cidades" :key="cidade.id" :value="cidade.nome">
            {{ cidade.nome }}
          </option>
        </select>
      </div>
      <div class="my-2">
        <label for="data_de_nascimento">Data de Nascimento</label>
        <input
          id="data_de_nascimento"
          v-model="dados.data_de_nascimento"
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
          v-model="dados.planos"
          track-by="nome"
          label="nome"
          :multiple="true"
          :options="planos"
        />
      </div>

      <div class="my-2">
        <NuxtLink class="btn btn-primary" to="/clientes">Voltar</NuxtLink>
        <button type="submit" class="btn btn-success">{{ rotuloSalvar }}</button>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import Multiselect from 'vue-multiselect';
import { vMaska } from 'maska/vue';
import { mostraMsgDeErro } from '~/utils/alerts';
import type { DadosDoCliente, Plano } from '~/types';

const props = defineProps<{
  /** Valores iniciais. Enquanto for `null` (carregando ou recusado pela API) os campos não aparecem. */
  cliente: DadosDoCliente | null;
  planos: Plano[];
  rotuloSalvar: string;
}>();
const emit = defineEmits<{ salvar: [dados: DadosDoCliente] }>();

const { estados, cidades, fetchEstados, fetchCidades } = useLocalidades();
const dados = ref<DadosDoCliente | null>(null);
// O cliente guarda o nome do estado; o IBGE pede o id para listar as cidades.
const estadoSelecionado = ref<number | null>(null);

watch(() => props.cliente, preenche, { immediate: true });

async function preenche(cliente: DadosDoCliente | null) {
  if (!cliente) return;

  // cópia: digitar aqui não altera o objeto da página
  dados.value = { ...cliente };
  await fetchEstados();

  // na edição, seleciona o estado já gravado no cliente e carrega as cidades dele
  const gravado = estados.value.find(e => e.nome === cliente.estado);
  if (gravado) {
    estadoSelecionado.value = gravado.id;
    await fetchCidades(gravado.id);
  }
}

function salvar() {
  if (!dados.value) return;

  // estado fora da lista do IBGE: mantém o que já estava gravado
  const escolhido = estados.value.find(e => e.id === estadoSelecionado.value);
  emit('salvar', { ...dados.value, estado: escolhido?.nome ?? dados.value.estado });
}
</script>
