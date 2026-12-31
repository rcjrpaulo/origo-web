import type { DadosDoCliente } from '~/types';

/** Corpo que a origo-api espera ao salvar: os planos vão como lista de ids. */
export function paraApi<T extends DadosDoCliente>(cliente: T) {
  return { ...cliente, planos: cliente.planos.map(plano => plano.id) };
}
