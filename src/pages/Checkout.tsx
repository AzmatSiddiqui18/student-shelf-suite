import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { DeliverySlot, PaymentMethod } from "@/lib/types";
import { discountedPrice, formatINR, DELIVERY_FEE } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [slotId, setSlotId] = useState<string>("");
  const [name, setName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [hostel, setHostel] = useState(profile?.hostel_name ?? "");
  const [room, setRoom] = useState(profile?.room_number ?? "");
  const [pm, setPm] = useState<PaymentMethod>("mock_upi");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    supabase.from("delivery_slots").select("*").eq("is_active", true).order("start_time").then(({ data }) => {
      setSlots(data ?? []);
      if (data?.[0]) setSlotId(data[0].id);
    });
  }, []);

  useEffect(() => {
    if (profile) {
      setName(profile.full_name ?? "");
      setPhone(profile.phone ?? "");
      setHostel(profile.hostel_name ?? "");
      setRoom(profile.room_number ?? "");
    }
  }, [profile]);

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
        <Button onClick={() => navigate("/shop")} className="mt-4">Continue shopping</Button>
      </div>
    );
  }

  const total = subtotal + DELIVERY_FEE;

  const placeOrder = async () => {
    if (!user) return;
    if (!name || !phone || !hostel || !room) { toast.error("Please fill all delivery details"); setStep(1); return; }
    setPlacing(true);
    try {
      const { data: order, error: oErr } = await supabase.from("orders").insert({
        user_id: user.id,
        status: "confirmed",
        total_amount: total,
        delivery_address: { name, phone, hostel_name: hostel, room_number: room },
        delivery_slot_id: slotId || null,
        payment_method: pm,
        payment_status: pm === "cash_on_delivery" ? "pending" : "paid",
      }).select().single();
      if (oErr) throw oErr;

      const orderItems = items.map(i => {
        const eff = discountedPrice(i.product!.price, i.product!.discount_percent);
        return {
          order_id: order.id,
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: eff,
          subtotal: eff * i.quantity,
        };
      });
      const { error: oiErr } = await supabase.from("order_items").insert(orderItems);
      if (oiErr) throw oiErr;

      await clear();
      toast.success("Order placed successfully!");
      navigate(`/order-confirmation/${order.id}`);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  const StepDot = ({ n, label }: { n: number; label: string }) => (
    <div className="flex items-center gap-2">
      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= n ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
        {step > n ? <CheckCircle2 className="h-4 w-4" /> : n}
      </div>
      <span className={`text-sm font-medium ${step >= n ? "text-primary" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold text-primary mb-6">Checkout</h1>

      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <StepDot n={1} label="Delivery" /><span className="text-muted-foreground">→</span>
        <StepDot n={2} label="Slot" /><span className="text-muted-foreground">→</span>
        <StepDot n={3} label="Payment" /><span className="text-muted-foreground">→</span>
        <StepDot n={4} label="Review" />
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="card-soft p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-primary">Delivery Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><Label>Full name</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
                <div><Label>Phone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} /></div>
                <div><Label>Hostel</Label><Input value={hostel} onChange={e => setHostel(e.target.value)} /></div>
                <div><Label>Room number</Label><Input value={room} onChange={e => setRoom(e.target.value)} /></div>
              </div>
              <Button onClick={() => setStep(2)} className="mt-2">Continue</Button>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-primary">Choose Delivery Slot</h2>
              <RadioGroup value={slotId} onValueChange={setSlotId} className="grid sm:grid-cols-3 gap-3">
                {slots.map(s => (
                  <label key={s.id} htmlFor={s.id} className={`card-soft p-4 cursor-pointer ${slotId === s.id ? "ring-2 ring-primary" : ""}`}>
                    <RadioGroupItem value={s.id} id={s.id} className="sr-only" />
                    <div className="font-semibold text-primary">{s.label}</div>
                    <div className="text-xs text-muted-foreground mt-1">Capacity: {s.capacity} orders</div>
                  </label>
                ))}
              </RadioGroup>
              <div className="flex gap-2"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button onClick={() => setStep(3)}>Continue</Button></div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-primary">Payment Method</h2>
              <RadioGroup value={pm} onValueChange={(v) => setPm(v as PaymentMethod)} className="grid sm:grid-cols-3 gap-3">
                {[
                  { v: "mock_upi", l: "UPI", d: "Pay via mock QR" },
                  { v: "mock_card", l: "Card", d: "Mock card form" },
                  { v: "cash_on_delivery", l: "Cash on Delivery", d: "Pay on arrival" },
                ].map(o => (
                  <label key={o.v} className={`card-soft p-4 cursor-pointer ${pm === o.v ? "ring-2 ring-primary" : ""}`}>
                    <RadioGroupItem value={o.v} className="sr-only" />
                    <div className="font-semibold text-primary">{o.l}</div>
                    <div className="text-xs text-muted-foreground">{o.d}</div>
                  </label>
                ))}
              </RadioGroup>
              {pm === "mock_upi" && (
                <div className="card-soft p-6 text-center bg-background-alt">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/200px-QR_code_for_mobile_English_Wikipedia.svg.png" alt="Mock UPI QR" className="mx-auto h-40 w-40" />
                  <p className="text-xs text-muted-foreground mt-3">Mock QR — scan & pay (this is a demo).</p>
                </div>
              )}
              {pm === "mock_card" && (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2"><Label>Card number</Label><Input placeholder="4242 4242 4242 4242" /></div>
                  <div><Label>Expiry</Label><Input placeholder="MM/YY" /></div>
                  <div><Label>CVV</Label><Input placeholder="123" /></div>
                </div>
              )}
              <div className="flex gap-2"><Button variant="outline" onClick={() => setStep(2)}>Back</Button><Button onClick={() => setStep(4)}>Continue</Button></div>
            </div>
          )}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-primary">Review &amp; Confirm</h2>
              <div className="card-soft bg-background-alt p-4 text-sm">
                <div className="font-semibold text-primary mb-1">Deliver to</div>
                <div>{name} · {phone}</div>
                <div className="text-muted-foreground">{hostel}, Room {room}</div>
                <div className="mt-2 text-xs text-muted-foreground">Slot: {slots.find(s => s.id === slotId)?.label} · Payment: {pm.replace("_"," ").toUpperCase()}</div>
              </div>
              <div className="space-y-2">
                {items.map(i => {
                  const eff = discountedPrice(i.product!.price, i.product!.discount_percent);
                  return (
                    <div key={i.id} className="flex justify-between text-sm">
                      <span>{i.product!.name} × {i.quantity}</span>
                      <span className="font-medium">{formatINR(eff * i.quantity)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(3)} disabled={placing}>Back</Button>
                <Button onClick={placeOrder} disabled={placing} className="bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground" size="lg">
                  {placing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Place Order ({formatINR(total)})
                </Button>
              </div>
            </div>
          )}
        </div>

        <aside className="card-soft p-5 h-fit">
          <h3 className="font-display font-bold text-primary mb-3">Summary</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{formatINR(DELIVERY_FEE)}</dd></div>
            <div className="border-t pt-3 flex justify-between text-base"><dt className="font-semibold">Total</dt><dd className="font-display font-bold text-primary">{formatINR(total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
