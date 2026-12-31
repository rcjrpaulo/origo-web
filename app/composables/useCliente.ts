import { mostraErroDaApi } from '~/utils/alerts';
import type { Cliente } from '~/types';

/** Cliente do endereço atual (`/clientes/:id/...`). Fica `null` até a API responder ou se ela recusar. */
export function useCliente() {
  const { $api } = useNuxtApp();
  const route = useRoute();
  const cliente = ref<Cliente | null>(null);

  onMounted(async () => {
    try {
      const response = await $api<{ data: Cliente }>(`/clientes/${route.params.id}`);
      cliente.value = response.data;
    } catch (err) {
      mostraErroDaApi(err);
    }
  });

  return { cliente };
}
