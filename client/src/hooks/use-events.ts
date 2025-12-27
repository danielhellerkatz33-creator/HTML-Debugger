import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertEvent } from "@shared/routes";

export function useEvents() {
  return useQuery({
    queryKey: [api.events.list.path],
    queryFn: async () => {
      const res = await fetch(api.events.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch events");
      const data = await res.json();
      // Date coercion is handled by Zod in the response schema automatically if we use z.coerce
      // But since we are using z.custom without coerce in routes manifest, let's manually fix dates
      return api.events.list.responses[200].parse(data).map(e => ({
        ...e,
        date: new Date(e.date)
      }));
    },
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertEvent) => {
      const res = await fetch(api.events.create.path, {
        method: api.events.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create event");
      return api.events.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.events.list.path] });
    },
  });
}
