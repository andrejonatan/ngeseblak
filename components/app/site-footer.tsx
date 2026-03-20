 'use client';
import { useSiteSettings } from '@/lib/hooks/use-site-settings';
import { useState } from 'react';

import Link from 'next/link';
import {
  Instagram,
  Facebook,
  Youtube,
  Phone,
  Mail,
  Github,
  Linkedin,
  MapPin,
  Clock,
} from 'lucide-react';

function isCafeOpen() {
  const now = new Date();
  const hour = now.getHours();
  const minutes = now.getMinutes();
  const totalMinutes = hour * 60 + minutes;
  const openMinutes = 9 * 60;
  const closeMinutes = 23 * 60;
  return totalMinutes >= openMinutes && totalMinutes < closeMinutes;
}

export function SiteFooter() {
  const openNow = isCafeOpen();
  const settings = useSiteSettings();
  const [showPhone, setShowPhone] = useState(false);

  return (
    <footer className="border-t border-luxury-gray-light bg-luxury-dark px-4 pt-10">
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-8 pb-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="font-playfair text-2xl">
              Blossom <span className="text-luxury-gold">Cafe</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/50 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              100% Pure Vegetarian
            </div>
            <p className="text-sm text-luxury-light/80">
              Multi-cuisine experience in Paonta Sahib with pizzas, burgers, Chinese, salads, shakes,
              coffee, lassi, and kullar chai.
            </p>
            <div className="text-xs text-luxury-light/75">
              <span className="font-semibold text-luxury-gold">Delivery:</span> Free delivery above
              ₹500 · ₹100 below ₹500
            </div>
            <div className="mt-3 flex items-center gap-3">
              {settings.instagram && (
                <Link
                  href={"https://instagram.com/" + settings.instagram}
                  target="_blank"
                  aria-label="Instagram"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-luxury-gray-light/70 text-luxury-light/80 transition hover:border-luxury-gold hover:text-luxury-gold"
                >
                  <Instagram className="h-4 w-4" />
                </Link>
              )}
              {settings.facebook && (
                <Link
                  href={"https://facebook.com/" + settings.facebook}
                  target="_blank"
                  aria-label="Facebook"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-luxury-gray-light/70 text-luxury-light/80 transition hover:border-luxury-gold hover:text-luxury-gold"
                >
                  <Facebook className="h-4 w-4" />
                </Link>
              )}
              {settings.youtube && (
                <Link
                  href={"https://youtube.com/@" + settings.youtube}
                  target="_blank"
                  aria-label="YouTube"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-luxury-gray-light/70 text-luxury-light/80 transition hover:border-luxury-gold hover:text-luxury-gold"
                >
                  <Youtube className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-3 text-sm">
            <div className="font-medium text-luxury-light">Quick Links</div>
            <div className="grid gap-2">
              <Link className="text-luxury-light/80 transition hover:text-luxury-gold" href="/">
                Home
              </Link>
              <Link className="text-luxury-light/80 transition hover:text-luxury-gold" href="/menu">
                Menu
              </Link>
              <Link className="text-luxury-light/80 transition hover:text-luxury-gold" href="/order">
                Order Online
              </Link>
              <Link
                className="text-luxury-light/80 transition hover:text-luxury-gold"
                href="/reservation"
              >
                Table Reservation
              </Link>
              <Link
                className="text-luxury-light/80 transition hover:text-luxury-gold"
                href="/events"
              >
                Events
              </Link>
              <Link className="text-luxury-light/80 transition hover:text-luxury-gold" href="/about">
                About Us
              </Link>
              <Link
                className="text-luxury-light/80 transition hover:text-luxury-gold"
                href="/contact"
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Contact info */}
          <div className="space-y-3 text-sm">
            <div className="font-medium text-luxury-light">Contact</div>
            <div className="space-y-2 text-luxury-light/80">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-luxury-gold" />
                <div>Valmiky Chowk, Paonta Sahib, HP</div>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-luxury-gold" />
                <span>{settings.phone1}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-luxury-gold" />
                <span>{settings.phone2}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-luxury-gold" />
                <span>WhatsApp: {settings.whatsapp}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-luxury-gold" />
                <span>blossomcafe@email.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-luxury-gold" />
                <span>9:00 AM – 11:00 PM</span>
              </div>
              <div className="pl-6 text-xs text-luxury-light/70">Monday – Sunday</div>
            </div>
          </div>

          {/* Opening hours & visit */}
          <div className="space-y-3 text-sm">
            <div className="font-medium text-luxury-light">Opening Hours & Visit</div>
            <div className="space-y-2 text-luxury-light/80">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    openNow ? 'bg-emerald-400' : 'bg-red-400'
                  }`}
                />
                <span>Today: {openNow ? 'Open' : 'Closed'} (9:00 AM – 11:00 PM)</span>
              </div>
              <div>Mon–Sun: 9:00 AM – 11:00 PM</div>
            </div>
            <div className="space-y-2 pt-1">
              <Link
                href="https://www.google.com/maps/place/Valmiky+Chowk,+Paonta+Sahib"
                target="_blank"
                className="block rounded-full bg-luxury-gold px-4 py-2 text-center text-xs font-semibold text-black transition hover:bg-luxury-gold-light"
              >
                Get Directions
              </Link>
              <Link
                href={"tel:" + settings.phone1.replace(/\s/g, "")}
                className="block rounded-full border border-luxury-gold px-4 py-2 text-center text-xs font-semibold text-luxury-gold transition hover:bg-luxury-gold/10"
              >
                Call Now
              </Link>
              <Link
                href={"https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "")}
                target="_blank"
                className="block rounded-full border border-emerald-400 px-4 py-2 text-center text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
              >
                WhatsApp Us
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-luxury-gray-light/60 py-4 text-xs text-luxury-light/70">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div>© 2026 Blossom Cafe. All Rights Reserved.</div>
            <div className="flex gap-3">
              <Link href="#" className="hover:text-luxury-gold">
                Terms &amp; Conditions
              </Link>
              <Link href="#" className="hover:text-luxury-gold">
                Privacy Policy
              </Link>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowPhone(p => !p)}
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${showPhone ? 'border-luxury-gold bg-luxury-gold text-black' : 'border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold/10'}`}
              >
                <Phone className="h-3 w-3" />
              </button>
              <div style={{maxWidth: showPhone ? '180px' : '0px', opacity: showPhone ? 1 : 0, overflow: 'hidden', transition: 'all 0.3s ease'}}>
                <a href="tel:+917807820755" className="text-luxury-gold font-mono text-xs tracking-wider whitespace-nowrap">
                  +91 7807820755
                </a>
              </div>
              <span className="text-luxury-light/60 text-xs whitespace-nowrap">
                Designed &amp; Developed by Manik Rana
              </span>
              <div className="flex gap-2">
                <Link href="https://instagram.com/manikrana31" target="_blank"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold/10">
                  <Instagram className="h-3 w-3" />
                </Link>
                <Link href="https://github.com/Himkush1414" target="_blank"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold/10">
                  <Github className="h-3 w-3" />
                </Link>
                <Link href="https://linkedin.com/in/manik-rana-752154277" target="_blank"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold/10">
                  <Linkedin className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

