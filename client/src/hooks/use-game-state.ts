import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useGameState() {
  return useQuery({
    queryKey: [api.gameState.get.path],
    queryFn: async () => {
      const res = await fetch(api.gameState.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch game state");
      return res.json();
    },
  });
}

export function useSimDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.gameState.simDay.path, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to simulate day");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.gameState.get.path] });
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
    },
  });
}
