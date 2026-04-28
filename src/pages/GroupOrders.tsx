import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { GroupOrder, GroupOrderMember, DeliverySlot } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateJoinCode } from "@/lib/format";
import { toast } from "sonner";
import { Users, Copy, Lock, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function GroupOrders() {
  const { user, profile } = useAuth();
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [slotId, setSlotId] = useState("");
  const [maxMembers, setMaxMembers] = useState(5);
  const [active, setActive] = useState<(GroupOrder & { members: GroupOrderMember[] }) | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [mine, setMine] = useState<GroupOrder[]>([]);

  useEffect(() => {
    supabase.from("delivery_slots").select("*").eq("is_active", true).order("start_time").then(({ data }) => {
      setSlots(data ?? []); if (data?.[0]) setSlotId(data[0].id);
    });
  }, []);

  const loadActive = async (id: string) => {
    const { data } = await supabase.from("group_orders")
      .select("*, members:group_order_members(*, profile:profiles(*))")
      .eq("id", id).maybeSingle();
    setActive((data as any) ?? null);
  };

  useEffect(() => {
    if (!user) return;
    supabase.from("group_orders").select("*").eq("leader_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setMine((data as any) ?? []));
  }, [user, active?.status]);

  // Realtime subscription on active group
  useEffect(() => {
    if (!active) return;
    const ch = supabase.channel(`go-${active.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "group_order_members", filter: `group_order_id=eq.${active.id}` },
        () => loadActive(active.id))
      .on("postgres_changes", { event: "*", schema: "public", table: "group_orders", filter: `id=eq.${active.id}` },
        () => loadActive(active.id))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [active?.id]);

  const create = async () => {
    if (!user) return toast.error("Sign in first");
    const code = generateJoinCode();
    const { data, error } = await supabase.from("group_orders").insert({
      leader_id: user.id, join_code: code, status: "open",
      max_members: maxMembers, split_delivery_cost: true,
      delivery_slot_id: slotId || null,
      expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    }).select().single();
    if (error) return toast.error(error.message);
    await supabase.from("group_order_members").insert({ group_order_id: data.id, user_id: user.id, status: "confirmed" });
    toast.success(`Group created — share code ${code}`);
    loadActive(data.id);
  };

  const join = async () => {
    if (!user) return toast.error("Sign in first");
    if (!joinCode) return;
    const { data: g } = await supabase.from("group_orders").select("*").eq("join_code", joinCode.toUpperCase()).maybeSingle();
    if (!g) return toast.error("Invalid code");
    if ((g as any).status !== "open") return toast.error("Group is no longer open");
    const { error } = await supabase.from("group_order_members").insert({ group_order_id: (g as any).id, user_id: user.id, status: "confirmed" });
    if (error && !error.message.includes("duplicate")) return toast.error(error.message);
    toast.success("Joined!");
    loadActive((g as any).id);
  };

  const lock = async () => {
    if (!active) return;
    const { error } = await supabase.from("group_orders").update({ status: "locked" }).eq("id", active.id);
    if (error) return toast.error(error.message);
    toast.success("Group locked. Leader can now check out.");
  };

  const copyCode = (code: string) => { navigator.clipboard.writeText(code); toast.success("Code copied"); };

  return (
    <div className="container-page py-8">
      <section className="rounded-2xl bg-hero text-primary-foreground p-8 md:p-12 mb-8">
        <span className="chip border-gold/40 text-gold mb-3"><Sparkles className="h-3 w-3" /> Better together</span>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-balance">Group Orders — Split delivery, save more</h1>
        <p className="text-primary-foreground/80 mt-2 max-w-2xl">Start a group, share the code with your floor, everyone shops on their own. One delivery, ₹0 extra fee.</p>
      </section>

      {!user ? (
        <div className="card-soft p-8 text-center">
          <p>Sign in to create or join a group order.</p>
          <Button asChild className="mt-3"><Link to="/login">Sign in</Link></Button>
        </div>
      ) : (
        <Tabs defaultValue="create">
          <TabsList>
            <TabsTrigger value="create">Create</TabsTrigger>
            <TabsTrigger value="join">Join</TabsTrigger>
            <TabsTrigger value="mine">My Group Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-4">
            {!active ? (
              <div className="card-soft p-6 max-w-xl space-y-4">
                <h3 className="font-display text-xl font-bold text-primary">Start a new group</h3>
                <div>
                  <Label>Delivery slot</Label>
                  <Select value={slotId} onValueChange={setSlotId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{slots.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Max members</Label>
                  <Input type="number" min={2} max={10} value={maxMembers} onChange={e => setMaxMembers(+e.target.value)} />
                </div>
                <Button onClick={create} className="bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground"><Users className="h-4 w-4 mr-2" />Create Group</Button>
              </div>
            ) : (
              <div className="card-soft p-6 max-w-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-muted-foreground">Join code</div>
                    <div className="font-display text-3xl font-bold text-primary tracking-widest">{active.join_code}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => copyCode(active.join_code)}><Copy className="h-4 w-4 mr-2" />Copy</Button>
                    {active.status === "open" && active.leader_id === user.id && (
                      <Button onClick={lock} className="bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground"><Lock className="h-4 w-4 mr-2" />Lock & Checkout</Button>
                    )}
                  </div>
                </div>
                <div className="mt-4 text-sm">
                  <span className="chip">{active.status}</span>
                  <span className="ml-2 text-muted-foreground">{active.members?.length ?? 0}/{active.max_members} members</span>
                </div>
                <div className="mt-4 space-y-2">
                  {active.members?.map(m => (
                    <div key={m.id} className="flex items-center gap-3 p-3 rounded-lg bg-background-alt">
                      <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">{m.profile?.full_name?.[0]}</div>
                      <div className="text-sm">
                        <div className="font-medium">{m.profile?.full_name}{m.user_id === active.leader_id && <span className="ml-2 chip text-gold">Leader</span>}</div>
                        <div className="text-xs text-muted-foreground">{m.profile?.hostel_name} · {m.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4">Updates live via Supabase Realtime ⚡</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="join" className="mt-4">
            <div className="card-soft p-6 max-w-md space-y-4">
              <h3 className="font-display text-xl font-bold text-primary">Join a group</h3>
              <div>
                <Label>6-character join code</Label>
                <Input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="HK4D2X" maxLength={6} className="font-mono text-lg tracking-widest" />
              </div>
              <Button onClick={join}>Join Group</Button>
            </div>
          </TabsContent>

          <TabsContent value="mine" className="mt-4 space-y-3">
            {mine.length === 0 ? <div className="card-soft p-6 text-muted-foreground text-sm">No group orders yet.</div> :
              mine.map(g => (
                <button key={g.id} onClick={() => loadActive(g.id)} className="card-soft p-4 w-full text-left hover:shadow-elev transition flex justify-between items-center">
                  <div>
                    <div className="font-mono font-bold text-primary">{g.join_code}</div>
                    <div className="text-xs text-muted-foreground">{new Date(g.created_at).toLocaleDateString()}</div>
                  </div>
                  <span className="chip">{g.status}</span>
                </button>
              ))
            }
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
