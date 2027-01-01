import { showApiError } from '~/utils/alerts';
import type { Plan } from '~/types';

/** Plans that can be chosen for a client. Fetched when the page mounts. */
export function usePlans() {
  const { $api } = useNuxtApp();
  const plans = ref<Plan[]>([]);

  onMounted(async () => {
    try {
      const response = await $api<{ data: Plan[] }>('/plans');
      plans.value = response.data;
    } catch (err) {
      showApiError(err);
    }
  });

  return { plans };
}
