import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { CartItem } from "@/lib/types";
import { toast } from "sonner";

interface CartCtx {
  items: CartItem[];
  loading: boolean;
  count: number;
  subtotal: number;
  add: (productId: string, qty?: number) => Promise<void>;
  update: (productId: string, qty: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<CartCtx | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    const { data } = await supabase
      .from("cart_items")
      .select("*, product:products(*)")
      .eq("user_id", user.id)
      .order("added_at", { ascending: false });
    setItems((data as any) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const add: CartCtx["add"] = async (productId, qty = 1) => {
    if (!user) {
      toast.error("Please sign in to add items to cart");
      return;
    }
    const existing = items.find(i => i.product_id === productId);
    if (existing) {
      await update(productId, existing.quantity + qty);
    } else {
      const { error } = await supabase
        .from("cart_items")
        .insert({ user_id: user.id, product_id: productId, quantity: qty });
      if (error) { toast.error(error.message); return; }
      toast.success("Added to cart");
      refresh();
    }
  };

  const update: CartCtx["update"] = async (productId, qty) => {
    if (!user) return;
    if (qty <= 0) return remove(productId);
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: qty })
      .eq("user_id", user.id)
      .eq("product_id", productId);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const remove: CartCtx["remove"] = async (productId) => {
    if (!user) return;
    const { error } = await supabase
      .from("cart_items").delete()
      .eq("user_id", user.id).eq("product_id", productId);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const clear = async () => {
    if (!user) return;
    await supabase.from("cart_items").delete().eq("user_id", user.id);
    setItems([]);
  };

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => {
    const p = i.product;
    if (!p) return s;
    const eff = Math.round(p.price - (p.price * p.discount_percent) / 100);
    return s + eff * i.quantity;
  }, 0);

  return (
    <Ctx.Provider value={{ items, loading, count, subtotal, add, update, remove, clear, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
