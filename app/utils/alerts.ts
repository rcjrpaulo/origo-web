import Swal from 'sweetalert2';

interface ErroDaApi {
  response?: { status?: number };
  data?: { error?: string; errors?: string[] };
}

/** Alerta de erro com o status e a mensagem devolvidos pela origo-api */
export function mostraErroDaApi(err: unknown) {
  const { response, data } = err as ErroDaApi;
  const statusCode = response?.status || 500;
  const message = data?.error || data?.errors?.[0] || 'Houve um erro inesperado';

  return Swal.fire(`Erro ${statusCode}`, message, 'error');
}

export function mostraMsgDeErro(msg: string) {
  return Swal.fire('Erro', msg, 'error');
}
