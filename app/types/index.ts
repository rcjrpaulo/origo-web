export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Plan {
  id: number;
  name: string;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  birth_date: string;
  can_delete?: boolean;
  plans: Plan[];
}

/** What the form fills in: the client without what only the API decides */
export type ClientData = Omit<Client, 'id' | 'can_delete'>;

/** Laravel paginated response (ResourceCollection + paginate) */
export interface Paginated<T> {
  data: T[];
  meta: { last_page: number };
}

/** State and municipality from the IBGE locations API (`nome` is the field name of that API) */
export interface IbgeLocation {
  id: number;
  nome: string;
}
