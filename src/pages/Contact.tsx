import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, Clock, Instagram, Twitter, Facebook } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from("contact_messages").insert({ ...form, phone: form.phone || null });
    setSending(false);
    if (error) return toast.error(error.message);
    toast.success("Message sent! We'll get back within 24 hours.");
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold text-primary mb-1">Contact Us</h1>
      <p className="text-muted-foreground mb-8">We're here to help — drop us a message.</p>

      <div className="grid lg:grid-cols-2 gap-8">
        <form onSubmit={submit} className="card-soft p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>Name</Label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>Email</Label><Input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          <div><Label>Phone (optional)</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Subject</Label><Input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} /></div>
          <div><Label>Message</Label><Textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></div>
          <Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</Button>
        </form>

        <div className="space-y-4">
          <div className="card-soft p-6 space-y-3">
            <div className="flex items-start gap-3"><MapPin className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-semibold">Office</div><div className="text-sm text-muted-foreground">MIT Art Design & Technology University, Loni Kalbhor, Pune (MH) PIN 412201</div></div></div>
            <div className="flex items-start gap-3"><Phone className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-semibold">Phone</div><div className="text-sm text-muted-foreground">+91 98765 43210</div></div></div>
            <div className="flex items-start gap-3"><Mail className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-semibold">Email</div><div className="text-sm text-muted-foreground">hello@hostelkart.app</div></div></div>
            <div className="flex items-start gap-3"><Clock className="h-5 w-5 text-primary mt-0.5" /><div><div className="font-semibold">Hours</div><div className="text-sm text-muted-foreground">Mon–Sat · 8 AM – 10 PM</div></div></div>
          </div>
          <div className="card-soft p-6">
            <div className="aspect-video rounded-lg bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-primary-foreground">
              <div className="text-center"><MapPin className="h-10 w-10 mx-auto mb-2 text-gold" /><div className="font-display font-bold">Map preview</div><div className="text-xs text-primary-foreground/70">MIT ADT, Loni Kalbhor, Pune</div></div>
            </div>
            <div className="flex gap-3 mt-4 justify-center">
              <a href="#" className="p-2 rounded-lg bg-secondary hover:bg-primary hover:text-primary-foreground"><Instagram className="h-4 w-4" /></a>
              <a href="#" className="p-2 rounded-lg bg-secondary hover:bg-primary hover:text-primary-foreground"><Twitter className="h-4 w-4" /></a>
              <a href="#" className="p-2 rounded-lg bg-secondary hover:bg-primary hover:text-primary-foreground"><Facebook className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
