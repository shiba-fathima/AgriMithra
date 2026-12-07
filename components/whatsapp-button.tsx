"use client"

export const OWNER_WHATSAPP_DISPLAY = "+91 910071610"
export const OWNER_WHATSAPP_NUMBER = "91910071610"
export const OWNER_WHATSAPP_URL =
  "https://wa.me/91910071610?text=Hello%20AgriMithra%20Owner!%20I%20would%20like%20to%20connect%20regarding%20AgriMithra."

export function WhatsAppIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.615 4.651 1.784 6.678L2.56 29.59l7.093-1.86a13.28 13.28 0 0 0 6.351 1.611h.006c7.36 0 13.333-5.973 13.333-13.337S23.367 2.667 16.004 2.667zm7.756 18.899c-.327.921-1.91 1.762-2.642 1.871-.675.101-1.529.144-2.467-.155-.569-.181-1.298-.422-2.231-.825-3.927-1.696-6.491-5.654-6.687-5.915-.196-.261-1.596-2.125-1.596-4.053 0-1.928 1.011-2.875 1.369-3.266.358-.391.782-.489 1.043-.489.261 0 .522.003.75.014.241.012.564-.092.882.673.327.785 1.11 2.712 1.208 2.908.098.196.163.425.033.686-.131.261-.196.424-.391.652-.196.228-.412.51-.587.685-.196.196-.4.408-.172.8.228.391 1.014 1.673 2.177 2.71 1.495 1.334 2.755 1.748 3.146 1.944.391.196.619.163.847-.098.228-.261.978-1.142 1.239-1.533.261-.391.522-.326.88-.196.358.131 2.283 1.077 2.674 1.273.391.196.652.293.749.456.098.163.098.945-.229 1.866z" />
    </svg>
  )
}

export function WhatsAppFloat() {
  return (
    <a
      href={OWNER_WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp with Owner (${OWNER_WHATSAPP_DISPLAY})`}
      title={`Connect with Owner on WhatsApp (${OWNER_WHATSAPP_DISPLAY})`}
      className="fixed bottom-5 right-5 z-50 group flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-[0_10px_30px_rgba(37,211,102,0.45)] hover:shadow-[0_14px_36px_rgba(37,211,102,0.6)] p-3.5 sm:pr-4 transition-all duration-300 hover:scale-105 active:scale-95"
    >
      <span className="relative flex items-center justify-center">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-30"></span>
        <WhatsAppIcon className="w-6 h-6 relative" />
      </span>
      <span className="hidden sm:inline-block text-xs font-bold tracking-wide whitespace-nowrap">
        Chat with Owner
      </span>
    </a>
  )
}
