import { describe, expect, it } from 'vitest';
import Swal from 'sweetalert2';
import { fakeApi } from './helpers/fakeApi';

/** Makes a real call through `$api` and returns the error it raised */
async function errorFrom(method: 'POST' | 'DELETE', url: string) {
  return useNuxtApp()
    .$api(url, { method })
    .then(
      () => {
        throw new Error('the call should have failed');
      },
      (err: unknown) => err
    );
}

describe('error alerts', () => {
  it('shows the status and the `error` message returned by the API', async () => {
    const api = fakeApi();
    api.on('POST', '/clients', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    });

    showApiError(await errorFrom('POST', '/clients'));

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The email has already been taken. ', 'error');
  });

  it('shows the first message of `errors` (format of the delete error)', async () => {
    const api = fakeApi();
    const reason = 'Impossível deletar um cliente de plano Free do estado de São Paulo';
    api.on('DELETE', '/clients/1', { status: 403, body: { errors: [reason] } });

    showApiError(await errorFrom('DELETE', '/clients/1'));

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 403', reason, 'error');
  });

  it('error response without a message: uses the default text', async () => {
    const api = fakeApi();
    api.on('DELETE', '/clients/1', { status: 403, body: {} });

    showApiError(await errorFrom('DELETE', '/clients/1'));

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 403', 'Houve um erro inesperado', 'error');
  });

  it('API down (no response): Erro 500 with the default text', async () => {
    const api = fakeApi();
    api.offline('POST', '/clients');

    showApiError(await errorFrom('POST', '/clients'));

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 500', 'Houve um erro inesperado', 'error');
  });

  it('showErrorMessage shows the validation message of the form', () => {
    showErrorMessage('Nome obrigatório !');

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro', 'Nome obrigatório !', 'error');
  });
});
