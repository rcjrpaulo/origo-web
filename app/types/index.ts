export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Plano {
  id: number;
  nome: string;
}

export interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  estado: string;
  cidade: string;
  data_de_nascimento: string;
  pode_deletar?: boolean;
  planos: Plano[];
}

/** Resposta paginada do Laravel (ResourceCollection + paginate) */
export interface Paginado<T> {
  data: T[];
  meta: { last_page: number };
}

/** Estado e município da API de localidades do IBGE */
export interface Localidade {
  id: number;
  nome: string;
}
