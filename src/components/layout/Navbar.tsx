import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, Menu, X, User, LogOut, Package, Users, Store } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { to: "/shop", label: "Shop" },
  { to: "/group-orders", label: "Group Orders" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className={`sticky top-0 z-40 w-full transition-all ${scrolled ? "bg-background/95 backdrop-blur shadow-card" : "bg-background"}`}>
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
            <span className="font-display font-bold text-primary-foreground">HK</span>
          </div>
          <span className="font-display font-bold text-lg text-primary hidden sm:block">HostelKart</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 ml-4">
          {navLinks.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-primary ${isActive ? "text-primary" : "text-muted-foreground"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={onSearch} className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products…"
              className="pl-9 bg-background-alt border-border"
            />
          </div>
        </form>

        <div className="flex items-center gap-2 ml-auto">
          <Link to="/cart" className="relative p-2 rounded-lg hover:bg-secondary">
            <ShoppingCart className="h-5 w-5 text-primary" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-full bg-gold text-gold-foreground text-[10px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="hidden sm:flex h-9 w-9 rounded-full bg-primary items-center justify-center text-primary-foreground font-semibold">
                {profile?.full_name?.[0]?.toUpperCase() ?? "U"}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">{profile?.full_name ?? "Account"}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/profile"><User className="mr-2 h-4 w-4" />Profile</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/orders"><Package className="mr-2 h-4 w-4" />My Orders</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/group-orders"><Users className="mr-2 h-4 w-4" />Group Orders</Link></DropdownMenuItem>
                {profile?.role === "vendor" && (
                  <DropdownMenuItem asChild><Link to="/vendor"><Store className="mr-2 h-4 w-4" />Vendor Dashboard</Link></DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()}><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" className="hidden sm:inline-flex"><Link to="/login">Sign in</Link></Button>
          )}

          <button
            className="lg:hidden p-2 rounded-lg hover:bg-secondary"
            onClick={() => setOpen(o => !o)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t bg-background">
          <div className="container-page py-4 space-y-3">
            <form onSubmit={onSearch} className="md:hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="pl-9" />
              </div>
            </form>
            {navLinks.map(l => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block py-2 text-sm font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`
                }>{l.label}</NavLink>
            ))}
            {user ? (
              <>
                <Link to="/profile" onClick={() => setOpen(false)} className="block py-2 text-sm">Profile</Link>
                <Link to="/orders" onClick={() => setOpen(false)} className="block py-2 text-sm">My Orders</Link>
                {profile?.role === "vendor" && <Link to="/vendor" onClick={() => setOpen(false)} className="block py-2 text-sm">Vendor</Link>}
                <button onClick={() => { signOut(); setOpen(false); }} className="block py-2 text-sm text-destructive">Sign out</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="block py-2 text-sm font-semibold text-primary">Sign in</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
