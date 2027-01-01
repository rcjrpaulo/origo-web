import { afterEach, beforeEach, vi } from 'vitest';
import Swal from 'sweetalert2';
import { logOut } from './helpers/session';

// Every test starts as a visitor, on the home page, with the SweetAlert alerts
// replaced by a spy (by default the user "confirms" the alert).
beforeEach(async () => {
  logOut();
  await useRouter().replace('/');
  vi.spyOn(Swal, 'fire').mockResolvedValue({ isConfirmed: true } as never);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
