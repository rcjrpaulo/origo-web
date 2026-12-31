import { afterEach, beforeEach, vi } from 'vitest';
import Swal from 'sweetalert2';
import { sair } from './helpers/sessao';

// Cada teste começa como visitante, na home, com os alertas do SweetAlert
// trocados por um espião (por padrão o usuário "confirma" o alerta).
beforeEach(async () => {
  sair();
  await useRouter().replace('/');
  vi.spyOn(Swal, 'fire').mockResolvedValue({ isConfirmed: true } as never);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
