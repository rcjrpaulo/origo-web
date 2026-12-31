import { expect, vi } from 'vitest';

export const caminhoAtual = () => useRouter().currentRoute.value.path;

/** Espera a navegação terminar em `caminho` (as páginas carregam sob demanda) */
export async function esperaRota(caminho: string) {
  await vi.waitFor(() => expect(caminhoAtual()).toBe(caminho), {
    timeout: 15_000,
  });
}
