import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "react-router-dom";

export default function Feedback() {
  const { user, profile } = useAuth();
  const loc = useLocation();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState(profile?.full_name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("feedback").insert({
      user_id: user?.id ?? null, name, email, rating, message, page_context: loc.pathname,
    });
    if (error) return toast.error(error.message);
    setDone(true);
  };

  return (
    <div className="container-page py-12 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl font-bold text-primary">We'd love your feedback</h1>
        <p className="text-muted-foreground mt-1">Aggregate rating: <span className="text-gold font-semibold">4.3 ★</span> from 128 students</p>
      </div>

      {done ? (
        <div className="card-soft p-10 text-center animate-fade-in">
          <div className="text-5xl mb-3">🙏</div>
          <h2 className="font-display text-2xl font-bold text-primary">Thank you!</h2>
          <p className="text-muted-foreground mt-2">Your feedback helps us serve hostel students better.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="card-soft p-6 space-y-5">
          <div>
            <Label>Your rating</Label>
            <div className="flex gap-1 mt-2">
              {[1, 2, 3, 4, 5].map(i => (
                <button key={i} type="button" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => setRating(i)}>
                  <Star className={`h-8 w-8 ${i <= (hover || rating) ? "fill-gold text-gold" : "text-muted"}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>Name (optional)</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
            <div><Label>Email (optional)</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
          </div>
          <div><Label>Your message</Label><Textarea required rows={5} value={message} onChange={e => setMessage(e.target.value)} maxLength={1000} /></div>
          <Button type="submit">Send feedback</Button>
        </form>
      )}
    </div>
  );
}
