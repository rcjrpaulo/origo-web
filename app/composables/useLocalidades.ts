import Swal from 'sweetalert2';
import type { Localidade } from '~/types';

const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades';

/** Estados e cidades da API pública do IBGE. Em caso de falha avisa e mantém a lista que já estava. */
export function useLocalidades() {
  const estados = ref<Localidade[]>([]);
  const cidades = ref<Localidade[]>([]);

  async function busca(lista: Ref<Localidade[]>, caminho: string) {
    try {
      lista.value = await $fetch<Localidade[]>(`${IBGE}/${caminho}`);
    } catch (error) {
      Swal.fire('Erro !', String(error), 'error');
    }
  }

  const fetchEstados = () => busca(estados, 'estados');
  const fetchCidades = (estadoId: number | null) => busca(cidades, `estados/${estadoId}/municipios`);

  return { estados, cidades, fetchEstados, fetchCidades };
}
