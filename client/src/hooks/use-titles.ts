import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Title, InsertTitle, TitleHistory, InsertTitleHistory } from "@shared/routes";

export function useTitles() {
  return useQuery<Title[]>({
    queryKey: ["/api/titles"],
  });
}

export function useTitle(id: number) {
  return useQuery<Title>({
    queryKey: ["/api/titles", id],
    enabled: !!id,
  });
}

export function useCreateTitle() {
  return useMutation({
    mutationFn: async (data: InsertTitle) => {
      const res = await apiRequest("POST", "/api/titles", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/titles"] });
    },
  });
}

export function useUpdateTitle() {
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertTitle> }) => {
      const res = await apiRequest("PUT", `/api/titles/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/titles"] });
    },
  });
}

export function useDeleteTitle() {
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/titles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/titles"] });
    },
  });
}

export function useTitleHistory(titleId: number) {
  return useQuery<TitleHistory[]>({
    queryKey: ["/api/titles", titleId, "history"],
    queryFn: async () => {
      const res = await fetch(`/api/titles/${titleId}/history`);
      if (!res.ok) throw new Error("Failed to fetch title history");
      return res.json();
    },
    enabled: !!titleId,
  });
}

export function useCreateTitleHistory() {
  return useMutation({
    mutationFn: async ({ titleId, data }: { titleId: number; data: InsertTitleHistory }) => {
      const res = await apiRequest("POST", `/api/titles/${titleId}/history`, data);
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/titles", variables.titleId, "history"] });
    },
  });
}
