import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/lib/types";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!id) return;
    supabase.from("orders")
      .select("*, delivery_slot:delivery_slots(*)")
      .eq("id", id).maybeSingle()
      .then(({ data }) => setOrder((data as any) ?? null));
  }, [id]);

  return (
    <div className="container-page py-16">
      <div className="max-w-xl mx-auto text-center card-soft p-10 animate-fade-in">
        <div className="h-16 w-16 mx-auto rounded-full bg-success/15 flex items-center justify-center">
          <CheckCircle2 className="h-9 w-9 text-success" />
        </div>
        <h1 className="font-display text-3xl font-bold text-primary mt-4">Order Placed!</h1>
        <p className="text-muted-foreground mt-2">Thanks for ordering with HostelKart. We're packing it now.</p>
        {order && (
          <div className="mt-6 text-left card-soft p-5 bg-background-alt">
            <div className="text-xs text-muted-foreground">Order ID</div>
            <div className="font-mono text-sm">{order.id}</div>
            <div className="mt-3 text-xs text-muted-foreground">Estimated delivery</div>
            <div className="font-medium">{order.delivery_slot?.label ?? "Today"}</div>
            <div className="mt-3 text-xs text-muted-foreground">Total</div>
            <div className="font-display font-bold text-primary text-lg">{formatINR(order.total_amount)}</div>
          </div>
        )}
        <div className="flex gap-2 justify-center mt-6">
          <Button asChild variant="outline"><Link to="/orders">View Orders</Link></Button>
          <Button asChild><Link to="/shop">Continue Shopping</Link></Button>
        </div>
      </div>
    </div>
  );
}
