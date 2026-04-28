import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({ full_name: "", phone: "", hostel_name: "", room_number: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setForm({
      full_name: profile.full_name ?? "",
      phone: profile.phone ?? "",
      hostel_name: profile.hostel_name ?? "",
      room_number: profile.room_number ?? "",
    });
  }, [profile]);

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update(form).eq("id", profile.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Profile updated"); refreshProfile(); }
  };

  return (
    <div className="container-page py-8 max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-primary mb-6">Profile</h1>
      <div className="card-soft p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
            {profile?.full_name?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div>
            <div className="font-semibold text-primary">{profile?.email}</div>
            <div className="text-xs text-muted-foreground capitalize">Role: {profile?.role}</div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div><Label>Full name</Label><Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} /></div>
          <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Hostel</Label><Input value={form.hostel_name} onChange={e => setForm({ ...form, hostel_name: e.target.value })} /></div>
          <div><Label>Room number</Label><Input value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} /></div>
        </div>
        <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </div>
    </div>
  );
}
