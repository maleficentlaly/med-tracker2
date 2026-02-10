import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type DailyLog, type Category } from "@shared/schema";
import { format } from "date-fns";

export function useLogs() {
  return useQuery<DailyLog[]>({
    queryKey: [api.logs.list.path],
    queryFn: async () => {
      const res = await fetch(api.logs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch logs");
      return res.json();
    },
  });
}

export function useToggleLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ date, color, note, isActive }: { date: Date; color: string; note: string; isActive: boolean }) => {
      const dateStr = format(date, "yyyy-MM-dd");
      if (isActive) {
        const url = `/api/logs/${dateStr}/${encodeURIComponent(color)}`;
        const res = await fetch(url, {
          method: "DELETE",
          credentials: "include",
        });
        if (!res.ok && res.status !== 404) throw new Error("Failed to remove log");
      } else {
        const res = await fetch(api.logs.create.path, {
          method: api.logs.create.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: dateStr, completed: true, color, note }),
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to add log");
        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
    },
  });
}

export function useClearDate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (date: Date) => {
      const dateStr = format(date, "yyyy-MM-dd");
      const url = buildUrl(api.logs.clear.path, { date: dateStr });
      const res = await fetch(url, {
        method: api.logs.clear.method,
        credentials: "include",
      });
      if (!res.ok && res.status !== 404) throw new Error("Failed to clear date");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
    },
  });
}

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: [api.categories.list.path],
    queryFn: async () => {
      const res = await fetch(api.categories.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, color }: { name: string; color: string }) => {
      const res = await fetch(api.categories.create.path, {
        method: api.categories.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create category");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.categories.list.path] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name, color }: { id: number; name?: string; color?: string }) => {
      const url = buildUrl(api.categories.update.path, { id });
      const body: Record<string, string> = {};
      if (name !== undefined) body.name = name;
      if (color !== undefined) body.color = color;
      const res = await fetch(url, {
        method: api.categories.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update category");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.categories.list.path] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.categories.delete.path, { id });
      const res = await fetch(url, {
        method: api.categories.delete.method,
        credentials: "include",
      });
      if (!res.ok && res.status !== 404) throw new Error("Failed to delete category");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.categories.list.path] });
    },
  });
}
