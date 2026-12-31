import type { Cliente, Localidade, Plano, User } from '~/types';

export const usuario: User = {
  id: 1,
  name: 'Administrator',
  email: 'admin@admin.com',
};

export const planos: Plano[] = [
  { id: 1, nome: 'Free' },
  { id: 2, nome: 'Basic' },
  { id: 3, nome: 'Plus' },
];

export const estados: Localidade[] = [
  { id: 31, nome: 'Minas Gerais' },
  { id: 35, nome: 'São Paulo' },
];

export const cidadesSP: Localidade[] = [
  { id: 3503208, nome: 'Araraquara' },
  { id: 3526902, nome: 'Limeira' },
];

export const cidadesMG: Localidade[] = [
  { id: 3102605, nome: 'Areado' },
  { id: 3106200, nome: 'Belo Horizonte' },
];

/** Cliente de São Paulo com plano Free: a API não deixa deletar */
export const clienteSpFree: Cliente = {
  id: 1,
  nome: 'Claudianus Boast',
  email: 'cboast0@fastcompany.com',
  telefone: '(19) 957645371',
  estado: 'São Paulo',
  cidade: 'Araraquara',
  data_de_nascimento: '1993-03-07',
  pode_deletar: false,
  planos: [planos[0]!],
};

export const clienteMg: Cliente = {
  id: 7,
  nome: 'Laurice Liger',
  email: 'lliger0@php.net',
  telefone: '(35) 971740954',
  estado: 'Minas Gerais',
  cidade: 'Areado',
  data_de_nascimento: '1992-10-25',
  pode_deletar: true,
  planos: [planos[1]!, planos[2]!],
};

/** Resposta de `GET /clientes` (ResourceCollection paginada do Laravel) */
export function paginaDeClientes(data: Cliente[], lastPage = 1) {
  return { data, links: { self: 'link-value' }, meta: { last_page: lastPage } };
}
