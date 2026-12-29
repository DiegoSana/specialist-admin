import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUpdateUserStatus } from '@/hooks/use-users';
import { adminApi } from '@/lib/api/admin';

jest.mock('@/lib/api/admin', () => ({
  adminApi: {
    updateUserStatus: jest.fn(),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('useUpdateUserStatus', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls adminApi.updateUserStatus with SUSPENDED when blocking a user', async () => {
    (adminApi.updateUserStatus as jest.Mock).mockResolvedValue({
      id: 'u1',
      status: 'SUSPENDED',
    });

    const { result } = renderHook(() => useUpdateUserStatus(), { wrapper });

    result.current.mutate({ id: 'u1', status: 'SUSPENDED' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(adminApi.updateUserStatus).toHaveBeenCalledWith('u1', 'SUSPENDED');
  });

  it('calls adminApi.updateUserStatus with BANNED when banning a user', async () => {
    (adminApi.updateUserStatus as jest.Mock).mockResolvedValue({
      id: 'u1',
      status: 'BANNED',
    });

    const { result } = renderHook(() => useUpdateUserStatus(), { wrapper });

    result.current.mutate({ id: 'u1', status: 'BANNED' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(adminApi.updateUserStatus).toHaveBeenCalledWith('u1', 'BANNED');
  });

  it('calls adminApi.updateUserStatus with ACTIVE when reactivating a user', async () => {
    (adminApi.updateUserStatus as jest.Mock).mockResolvedValue({
      id: 'u1',
      status: 'ACTIVE',
    });

    const { result } = renderHook(() => useUpdateUserStatus(), { wrapper });

    result.current.mutate({ id: 'u1', status: 'ACTIVE' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(adminApi.updateUserStatus).toHaveBeenCalledWith('u1', 'ACTIVE');
  });
});
