import Swal from 'sweetalert2';
import type { IbgeLocation } from '~/types';

const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades';

/** States and cities from the public API of IBGE (the Brazilian statistics bureau). On failure it warns and keeps the current list. */
export function useLocations() {
  const states = ref<IbgeLocation[]>([]);
  const cities = ref<IbgeLocation[]>([]);

  async function load(target: Ref<IbgeLocation[]>, path: string) {
    try {
      target.value = await $fetch<IbgeLocation[]>(`${IBGE}/${path}`);
    } catch (error) {
      Swal.fire('Erro !', String(error), 'error');
    }
  }

  const fetchStates = () => load(states, 'estados');
  const fetchCities = (stateId: number | null) => load(cities, `estados/${stateId}/municipios`);

  return { states, cities, fetchStates, fetchCities };
}
