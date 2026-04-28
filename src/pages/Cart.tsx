import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { discountedPrice, formatINR, DELIVERY_FEE } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Trash2, Minus, Plus, ShoppingBag, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Cart() {
  const { items, update, remove, subtotal, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container-page py-16 text-center">
        <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground" />
        <h1 className="font-display text-2xl font-bold mt-4">Sign in to view your cart</h1>
        <Button asChild className="mt-4"><Link to="/login">Sign in</Link></Button>
      </div>
    );
  }

  if (loading) return <div className="container-page py-12"><div className="h-32 skeleton rounded-xl" /></div>;

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="font-display text-2xl font-bold text-primary">Your cart is empty</h1>
        <p className="text-muted-foreground mt-2">Start shopping and load up on hostel essentials.</p>
        <Button asChild className="mt-5"><Link to="/shop">Start Shopping</Link></Button>
      </div>
    );
  }

  const delivery = DELIVERY_FEE;
  const total = subtotal + delivery;

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold text-primary mb-6">Your Cart ({items.length})</h1>

      {items.length >= 2 && (
        <div className="card-soft p-4 mb-6 bg-primary-dark text-primary-foreground flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 text-gold" />
            <div>
              <div className="font-semibold text-gold">Convert to a Group Order?</div>
              <div className="text-xs text-primary-foreground/80">Split delivery cost — pay ₹0 fee.</div>
            </div>
          </div>
          <Button asChild size="sm" className="bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground">
            <Link to="/group-orders">Start Group Order</Link>
          </Button>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-3">
          {items.map(item => {
            const p = item.product!;
            const eff = discountedPrice(p.price, p.discount_percent);
            return (
              <div key={item.id} className="card-soft p-4 flex gap-4 items-center">
                <Link to={`/product/${p.slug}`} className="h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-muted">
                  <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${p.slug}`} className="font-medium text-primary hover:underline line-clamp-1">{p.name}</Link>
                  <div className="text-xs text-muted-foreground">{p.vendor?.shop_name}</div>
                  <div className="font-semibold mt-1">{formatINR(eff)} <span className="text-xs text-muted-foreground font-normal">× {item.quantity}</span></div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="font-display font-bold text-primary">{formatINR(eff * item.quantity)}</div>
                  <div className="inline-flex items-center border rounded-lg overflow-hidden">
                    <button onClick={() => update(p.id, item.quantity - 1)} className="px-2 py-1.5 hover:bg-secondary"><Minus className="h-3 w-3" /></button>
                    <span className="px-3 text-sm">{item.quantity}</span>
                    <button onClick={() => update(p.id, item.quantity + 1)} className="px-2 py-1.5 hover:bg-secondary"><Plus className="h-3 w-3" /></button>
                  </div>
                  <button onClick={() => remove(p.id)} className="text-xs text-destructive inline-flex items-center gap-1 hover:underline"><Trash2 className="h-3 w-3" /> Remove</button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="card-soft p-5 h-fit sticky top-20">
          <h3 className="font-display text-lg font-bold text-primary mb-3">Order Summary</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-medium">{formatINR(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd className="font-medium">{formatINR(delivery)}</dd></div>
            <div className="border-t pt-3 flex justify-between text-base">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display font-bold text-primary text-lg">{formatINR(total)}</dd>
            </div>
          </dl>
          <Button onClick={() => navigate("/checkout")} className="w-full mt-4 bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground" size="lg">
            Proceed to Checkout
          </Button>
          <Link to="/shop" className="block text-center text-xs text-muted-foreground hover:text-primary mt-3">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
