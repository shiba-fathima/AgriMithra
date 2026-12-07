"use client"

import Link from "next/link"
import { Leaf, Phone } from "lucide-react"
import {
  WhatsAppIcon,
  OWNER_WHATSAPP_DISPLAY,
  OWNER_WHATSAPP_URL,
} from "@/components/whatsapp-button"

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-900">
      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-semibold text-slate-900">
                AgriMithra
              </span>
            </Link>
            <p className="text-sm text-slate-500 max-w-xs">
              AI-powered agricultural management platform with live Govt. Agmarknet crop pricing and multilingual Kannada voice AI.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Quick Links
            </h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
              <Link href="/services" className="hover:text-emerald-700 transition-colors">Services</Link>
              <Link href="/dashboard" className="hover:text-emerald-700 transition-colors">Dashboard</Link>
              <Link href="/agrisathi" className="hover:text-emerald-700 transition-colors">AgriSathi AI</Link>
              <Link href="/faq" className="hover:text-emerald-700 transition-colors">FAQ</Link>
              <Link href="/team" className="hover:text-emerald-700 transition-colors">Team</Link>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Connect With Owner
            </h3>
            <div className="flex flex-col gap-2.5 items-start">
              <a
                href={OWNER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-all hover:scale-[1.02]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>WhatsApp Owner: {OWNER_WHATSAPP_DISPLAY}</span>
              </a>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                Direct Farmer &amp; Service Support ({OWNER_WHATSAPP_DISPLAY})
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
