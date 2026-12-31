import { mostraErroDaApi } from '~/utils/alerts';
import type { Plano } from '~/types';

/** Planos que podem ser escolhidos para um cliente. Busca ao montar a página. */
export function usePlanos() {
  const { $api } = useNuxtApp();
  const planos = ref<Plano[]>([]);

  onMounted(async () => {
    try {
      const response = await $api<{ data: Plano[] }>('/planos');
      planos.value = response.data;
    } catch (err) {
      mostraErroDaApi(err);
    }
  });

  return { planos };
}
