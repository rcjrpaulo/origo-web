import type { Client, IbgeLocation, Plan, User } from '~/types';

export const user: User = {
  id: 1,
  name: 'Administrator',
  email: 'admin@admin.com',
};

export const plans: Plan[] = [
  { id: 1, name: 'Free' },
  { id: 2, name: 'Basic' },
  { id: 3, name: 'Plus' },
];

export const states: IbgeLocation[] = [
  { id: 31, nome: 'Minas Gerais' },
  { id: 35, nome: 'São Paulo' },
];

export const citiesSp: IbgeLocation[] = [
  { id: 3503208, nome: 'Araraquara' },
  { id: 3526902, nome: 'Limeira' },
];

export const citiesMg: IbgeLocation[] = [
  { id: 3102605, nome: 'Areado' },
  { id: 3106200, nome: 'Belo Horizonte' },
];

/** Client from São Paulo with the Free plan: the API does not allow deleting it */
export const clientSpFree: Client = {
  id: 1,
  name: 'Claudianus Boast',
  email: 'cboast0@fastcompany.com',
  phone: '(19) 957645371',
  state: 'São Paulo',
  city: 'Araraquara',
  birth_date: '1993-03-07',
  can_delete: false,
  plans: [plans[0]!],
};

export const clientMg: Client = {
  id: 7,
  name: 'Laurice Liger',
  email: 'lliger0@php.net',
  phone: '(35) 971740954',
  state: 'Minas Gerais',
  city: 'Areado',
  birth_date: '1992-10-25',
  can_delete: true,
  plans: [plans[1]!, plans[2]!],
};

/** Response of `GET /clients` (Laravel paginated ResourceCollection) */
export function clientsPage(data: Client[], lastPage = 1) {
  return { data, links: { self: 'link-value' }, meta: { last_page: lastPage } };
}
