import { showApiError } from '~/utils/alerts';
import type { Client } from '~/types';

/** Client of the current address (`/clients/:id/...`). It is `null` until the API answers, or if it refuses. */
export function useClient() {
  const { $api } = useNuxtApp();
  const route = useRoute();
  const client = ref<Client | null>(null);

  onMounted(async () => {
    try {
      const response = await $api<{ data: Client }>(`/clients/${route.params.id}`);
      client.value = response.data;
    } catch (err) {
      showApiError(err);
    }
  });

  return { client };
}
