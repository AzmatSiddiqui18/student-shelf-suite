import { ShoppingBag, Users, Truck, Smile } from "lucide-react";

const TEAM = [
  { name: "Venkat Rajesh", role: "Founder & Backend", img: "https://i.pravatar.cc/200?img=11" },
  { name: "Nagnath Dafale", role: "Frontend Lead", img: "https://i.pravatar.cc/200?img=14" },
  { name: "Sakib Shaikh", role: "Product & Design", img: "https://i.pravatar.cc/200?img=15" },
  { name: "Numan Hussain", role: "Operations", img: "https://i.pravatar.cc/200?img=33" },
];

const STEPS = [
  { Icon: ShoppingBag, title: "Browse & Add", text: "Pick from 30+ products across 6 categories." },
  { Icon: Users, title: "Group or Solo", text: "Order alone or split delivery with hostelmates." },
  { Icon: Truck, title: "We Deliver", text: "Choose a slot — morning, afternoon, or evening." },
  { Icon: Smile, title: "Enjoy", text: "Hostel essentials, no queue at the campus shop." },
];

export default function About() {
  return (
    <div className="container-page py-8">
      <section className="text-center max-w-3xl mx-auto py-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-primary text-balance">Built by hostel students, for hostel students.</h1>
        <p className="text-muted-foreground mt-4 text-lg">HostelKart is on a mission to make campus life easier — one delivery at a time. We connect verified vendors with hostel residents and let students split delivery costs with their floor.</p>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 my-10">
        {[["30+","Products"],["10+","Vendors"],["500+","Students Served"],["3","Delivery Slots Daily"]].map(([n,l]) => (
          <div key={l} className="card-soft p-6 text-center">
            <div className="font-display text-3xl font-bold text-primary">{n}</div>
            <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">{l}</div>
          </div>
        ))}
      </section>

      <section className="my-12">
        <h2 className="font-display text-2xl font-bold text-primary text-center mb-8">How It Works</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s, i) => (
            <div key={i} className="card-soft p-6 text-center">
              <div className="h-12 w-12 mx-auto rounded-xl bg-primary text-primary-foreground flex items-center justify-center mb-3"><s.Icon className="h-6 w-6" /></div>
              <div className="font-display font-bold text-primary">{i + 1}. {s.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.text}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="my-12">
        <h2 className="font-display text-2xl font-bold text-primary text-center mb-8">The Team</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TEAM.map(t => (
            <div key={t.name} className="card-soft p-6 text-center">
              <img src={t.img} alt={t.name} className="h-24 w-24 mx-auto rounded-full object-cover mb-3" />
              <div className="font-display font-bold text-primary">{t.name}</div>
              <div className="text-xs text-muted-foreground">{t.role}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
