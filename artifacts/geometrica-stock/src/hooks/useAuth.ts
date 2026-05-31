import { useGetMe, useLogin, useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export function useAuth() {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useGetMe({
    query: { retry: false, refetchOnWindowFocus: false },
  });
  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  const isAuthenticated = data?.authenticated === true;
  const isLoading = isPending && !isError;

  async function login(username: string, password: string) {
    const result = await loginMutation.mutateAsync({ data: { username, password } });
    await queryClient.invalidateQueries();
    return result;
  }

  async function logout() {
    await logoutMutation.mutateAsync({});
    queryClient.clear();
  }

  return { isAuthenticated, isLoading, login, logout, username: data?.username };
}
