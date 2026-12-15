import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { api } from "./client.js";

// ---- auth
export const useMe = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        return await api("/auth/me");
      } catch (e) {
        if (e.status === 401) return null; // nobody is logged in: normal
        throw e;
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  });

export function useAuthActions() {
  const qc = useQueryClient();
  const setUser = (user) => qc.setQueryData(["me"], user);
  return {
    login: useMutation({ mutationFn: (b) => api("/auth/login", { method: "POST", body: b }), onSuccess: setUser }),
    register: useMutation({ mutationFn: (b) => api("/auth/register", { method: "POST", body: b }), onSuccess: setUser }),
    logout: useMutation({
      mutationFn: () => api("/auth/logout", { method: "POST" }),
      onSuccess: () => {
        setUser(null);
        qc.removeQueries({ queryKey: ["orders"] });
      },
    }),
  };
}

// ---- categories
export const useCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: () => api("/categories"), select: (r) => r.data, staleTime: 60_000 });

export function useCategoryMutations() {
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: ["categories"] });
  return {
    create: useMutation({ mutationFn: (name) => api("/categories", { method: "POST", body: { name } }), onSuccess: done }),
    rename: useMutation({ mutationFn: ({ id, name }) => api(`/categories/${id}`, { method: "PATCH", body: { name } }), onSuccess: done }),
    remove: useMutation({ mutationFn: (id) => api(`/categories/${id}`, { method: "DELETE" }), onSuccess: done }),
  };
}

// ---- products
export const useProducts = (query) =>
  useQuery({ queryKey: ["products", query], queryFn: () => api("/products", { query }), placeholderData: keepPreviousData });

export const useProduct = (id) =>
  useQuery({ queryKey: ["product", id], queryFn: () => api(`/products/${id}`), enabled: Boolean(id), retry: (n, e) => e.status !== 404 && n < 2 });

// Fresh data for the cart lines. One request for each product.
export function useCartProducts(ids) {
  const sorted = [...new Set(ids)].sort();
  return useQuery({
    queryKey: ["cart-products", sorted],
    enabled: sorted.length > 0,
    queryFn: async () => {
      const entries = await Promise.all(
        sorted.map(async (id) => {
          try {
            return [id, await api(`/products/${id}`)];
          } catch (e) {
            if (e.status === 404 || e.status === 400) return [id, null]; // deleted
            throw e;
          }
        })
      );
      return Object.fromEntries(entries.filter(([, p]) => p));
    },
    staleTime: 0,
  });
}

export function useProductMutations() {
  const qc = useQueryClient();
  const done = () => {
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["product"] });
    qc.invalidateQueries({ queryKey: ["cart-products"] });
  };
  return {
    create: useMutation({ mutationFn: (b) => api("/products", { method: "POST", body: b }), onSuccess: done }),
    update: useMutation({ mutationFn: ({ id, body }) => api(`/products/${id}`, { method: "PATCH", body }), onSuccess: done }),
    remove: useMutation({ mutationFn: (id) => api(`/products/${id}`, { method: "DELETE" }), onSuccess: done }),
  };
}

// ---- orders
export const useMyOrders = (query) =>
  useQuery({ queryKey: ["orders", "mine", query], queryFn: () => api("/orders/mine", { query }), placeholderData: keepPreviousData });

export const useAllOrders = (query) =>
  useQuery({ queryKey: ["orders", "all", query], queryFn: () => api("/orders", { query }), placeholderData: keepPreviousData });

export const useOrder = (id) =>
  useQuery({ queryKey: ["orders", "one", id], queryFn: () => api(`/orders/${id}`), retry: (n, e) => e.status !== 404 && n < 2 });

export const useStats = () => useQuery({ queryKey: ["orders", "stats"], queryFn: () => api("/orders/stats") });

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body) => api("/orders", { method: "POST", body }),
    onSuccess: (order) => {
      qc.setQueryData(["orders", "one", order.id], order);
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product"] });
    },
  });
}

export function useUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => api(`/orders/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: (order) => {
      qc.setQueryData(["orders", "one", order.id], order);
      qc.invalidateQueries({ queryKey: ["orders"] });
      // Cancelling returns the stock, so product data is out of date
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product"] });
    },
  });
}
