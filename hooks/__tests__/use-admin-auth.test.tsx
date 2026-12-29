import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { authApi } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  authApi: {
    login: jest.fn(),
    logout: jest.fn(),
    getMe: jest.fn(),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('useAdminAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (window.localStorage.getItem as jest.Mock).mockReturnValue(null);
  });

  it('is not authenticated when there is no token', async () => {
    const { result } = renderHook(() => useAdminAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('is authenticated only once getMe resolves with an admin user', async () => {
    (window.localStorage.getItem as jest.Mock).mockReturnValue('a-token');
    (authApi.getMe as jest.Mock).mockResolvedValue({ id: '1', isAdmin: true });

    const { result } = renderHook(() => useAdminAuth(), { wrapper });

    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    expect(result.current.user?.isAdmin).toBe(true);
  });

  it('treats a non-admin user with a valid token as unauthenticated', async () => {
    (window.localStorage.getItem as jest.Mock).mockReturnValue('a-token');
    (authApi.getMe as jest.Mock).mockResolvedValue({ id: '1', isAdmin: false });

    const { result } = renderHook(() => useAdminAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('login rejects and clears the token when the logged-in user is not an admin', async () => {
    (authApi.login as jest.Mock).mockResolvedValue({
      accessToken: 'tok',
      user: { id: '1', isAdmin: false },
    });

    const { result } = renderHook(() => useAdminAuth(), { wrapper });

    await act(async () => {
      await expect(
        result.current.login({ email: 'x@example.com', password: 'secret' })
      ).rejects.toThrow('User is not an admin');
    });

    expect(window.localStorage.removeItem).toHaveBeenCalledWith('admin_token');
  });
});
