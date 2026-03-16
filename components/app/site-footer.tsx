import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-luxury-gray-light bg-luxury-dark px-4 py-10">
      <div className="mx-auto grid w-full max-w-6xl gap-8 md:grid-cols-3">
        <div className="space-y-3">
          <div className="font-playfair text-xl">
            Blossom <span className="text-luxury-gold">Cafe</span>
          </div>
          <p className="text-sm text-luxury-light/80">
            Premium multi-cuisine dining — crafted for celebrations, comfort, and
            cravings.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="font-medium text-luxury-light">Quick links</div>
          <div className="grid gap-2">
            <Link className="text-luxury-light/80 hover:text-luxury-gold" href="/menu">
              Menu
            </Link>
            <Link className="text-luxury-light/80 hover:text-luxury-gold" href="/order">
              Order online
            </Link>
            <Link
              className="text-luxury-light/80 hover:text-luxury-gold"
              href="/reservation"
            >
              Book a table
            </Link>
            <Link className="text-luxury-light/80 hover:text-luxury-gold" href="/events">
              Events
            </Link>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="font-medium text-luxury-light">Contact</div>
          <div className="space-y-1 text-luxury-light/80">
            <div>Open: 11:00 AM – 11:30 PM</div>
            <div>Phone: +91 90000 00000</div>
            <div>WhatsApp: +91 90000 00000</div>
            <div>Address: Blossom Avenue, City</div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 w-full max-w-6xl border-t border-luxury-gray-light pt-6 text-xs text-luxury-light/60">
        © {new Date().getFullYear()} Blossom Cafe. All rights reserved.
      </div>
    </footer>
  );
}

