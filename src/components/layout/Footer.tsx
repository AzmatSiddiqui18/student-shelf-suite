import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary-dark text-primary-foreground mt-16">
      <div className="container-page py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-9 w-9 rounded-lg bg-gold flex items-center justify-center">
              <span className="font-display font-bold text-gold-foreground">HK</span>
            </div>
            <span className="font-display font-bold text-lg">HostelKart</span>
          </div>
          <p className="text-sm text-primary-foreground/70 max-w-xs">
            Your campus store, delivered to your hostel door. Built by students, for students.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link to="/shop" className="hover:text-gold">All Products</Link></li>
            <li><Link to="/shop?category=food-snacks" className="hover:text-gold">Food &amp; Snacks</Link></li>
            <li><Link to="/shop?category=stationery" className="hover:text-gold">Stationery</Link></li>
            <li><Link to="/group-orders" className="hover:text-gold">Group Orders</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Help</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link to="/contact" className="hover:text-gold">Contact Us</Link></li>
            <li><Link to="/complaints" className="hover:text-gold">Complaints</Link></li>
            <li><Link to="/feedback" className="hover:text-gold">Feedback</Link></li>
            <li><Link to="/about" className="hover:text-gold">About</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Connect</h4>
          <div className="flex gap-3">
            <a href="#" aria-label="Instagram" className="p-2 rounded-lg bg-primary-foreground/5 hover:bg-gold hover:text-gold-foreground transition"><Instagram className="h-4 w-4" /></a>
            <a href="#" aria-label="Twitter" className="p-2 rounded-lg bg-primary-foreground/5 hover:bg-gold hover:text-gold-foreground transition"><Twitter className="h-4 w-4" /></a>
            <a href="#" aria-label="Facebook" className="p-2 rounded-lg bg-primary-foreground/5 hover:bg-gold hover:text-gold-foreground transition"><Facebook className="h-4 w-4" /></a>
            <a href="mailto:hello@hostelkart.app" aria-label="Email" className="p-2 rounded-lg bg-primary-foreground/5 hover:bg-gold hover:text-gold-foreground transition"><Mail className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="container-page py-5 text-xs text-primary-foreground/60 flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} HostelKart. All rights reserved.</span>
          <span>Made with ♥ for hostel students.</span>
        </div>
      </div>
    </footer>
  );
}
