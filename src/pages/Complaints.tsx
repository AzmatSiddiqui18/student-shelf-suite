import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toast } from "sonner";

const FAQ = [
  ["How long until my complaint is resolved?", "Most complaints are reviewed within 24 hours and resolved within 3 business days."],
  ["Can I attach photos?", "Photo upload is coming soon. For now, please describe the issue clearly."],
  ["I need a refund — what should I select?", "Pick 'Payment' as the type and include your order ID."],
  ["Will my vendor see my complaint?", "Only the admin team reviews complaints. Vendors are notified only if action is required."],
];

export default function Complaints() {
  const { user } = useAuth();
  const [type, setType] = useState("delivery");
  const [orderId, setOrderId] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from("complaints").insert({
      user_id: user?.id ?? null,
      order_id: orderId || null,
      type, subject, description,
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Complaint submitted. We'll get back to you soon.");
    setSubject(""); setDescription(""); setOrderId("");
  };

  return (
    <div className="container-page py-8 grid lg:grid-cols-[1fr_360px] gap-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary mb-1">Raise a Complaint</h1>
        <p className="text-sm text-muted-foreground mb-6">Tell us what went wrong — we'll make it right.</p>
        <form onSubmit={submit} className="card-soft p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Order ID (optional)</Label>
              <Input value={orderId} onChange={e => setOrderId(e.target.value)} placeholder="UUID of your order" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["delivery","product_quality","payment","vendor","other"].map(t =>
                    <SelectItem key={t} value={t}>{t.replace("_"," ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Subject</Label><Input required value={subject} onChange={e => setSubject(e.target.value)} maxLength={200} /></div>
          <div><Label>Description</Label><Textarea required value={description} onChange={e => setDescription(e.target.value)} rows={5} maxLength={1000} /></div>
          <Button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit complaint"}</Button>
        </form>
      </div>
      <aside>
        <h3 className="font-display text-xl font-bold text-primary mb-3">FAQ</h3>
        <Accordion type="single" collapsible className="card-soft p-2">
          {FAQ.map(([q, a], i) => (
            <AccordionItem key={i} value={`i${i}`}>
              <AccordionTrigger className="text-sm text-left px-3">{q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground px-3">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </aside>
    </div>
  );
}
