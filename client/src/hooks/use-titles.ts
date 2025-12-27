import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertTitle } from "@shared/routes";

export function useTitles() {
  return useQuery({
    queryKey: [api.titles.list.path],
    queryFn: async () => {
      const res = await fetch(api.titles.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch titles");
      return api.titles.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTitle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertTitle) => {
      const res = await fetch(api.titles.create.path, {
        method: api.titles.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create title");
      return api.titles.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.titles.list.path] });
    },
  });
}

export function useUpdateTitle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertTitle>) => {
      const url = buildUrl(api.titles.update.path, { id });
      const res = await fetch(url, {
        method: api.titles.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update title");
      return api.titles.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.titles.list.path] });
    },
  });
}
