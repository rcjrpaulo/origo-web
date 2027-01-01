import type { ClientData } from '~/types';

/** Body origo-api expects when saving: the plans go as a list of ids. */
export function toApiBody<T extends ClientData>(client: T) {
  return { ...client, plans: client.plans.map(plan => plan.id) };
}
