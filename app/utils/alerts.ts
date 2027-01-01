import Swal from 'sweetalert2';

interface ApiError {
  response?: { status?: number };
  data?: { error?: string; errors?: string[] };
}

/** Error alert with the status and the message returned by origo-api */
export function showApiError(err: unknown) {
  const { response, data } = err as ApiError;
  const statusCode = response?.status || 500;
  const message = data?.error || data?.errors?.[0] || 'Houve um erro inesperado';

  return Swal.fire(`Erro ${statusCode}`, message, 'error');
}

export function showErrorMessage(msg: string) {
  return Swal.fire('Erro', msg, 'error');
}
