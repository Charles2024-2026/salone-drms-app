import Link from "next/link";

export default function PublicFooter() {
  return (
    <footer className="bg-foreground text-white">
      {/* Emergency Banner */}
      <div className="bg-danger">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 text-sm font-medium text-white">
            <span>🚨 For life-threatening emergencies, call:</span>
            <div className="flex items-center gap-4">
              <a href="tel:117" className="underline hover:no-underline font-bold">117 (Emergency)</a>
              <a href="tel:999" className="underline hover:no-underline font-bold">999 (Police)</a>
              <a href="tel:018" className="underline hover:no-underline font-bold">018 (Fire)</a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white font-bold text-lg">
                SL
              </div>
              <div>
                <div className="font-semibold">Salone DRMS</div>
                <div className="text-xs text-gray-400">Sierra Leone</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              The national platform for disaster response management, coordinating emergency response across all regions of Sierra Leone.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/situation" className="text-gray-400 hover:text-white transition-colors">
                  Current Situation
                </Link>
              </li>
              <li>
                <Link href="/report" className="text-gray-400 hover:text-white transition-colors">
                  Report Incident
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/preparedness" className="text-gray-400 hover:text-white transition-colors">
                  Disaster Preparedness
                </Link>
              </li>
              <li>
                <Link href="/safety-tips" className="text-gray-400 hover:text-white transition-colors">
                  Safety Tips
                </Link>
              </li>
              <li>
                <Link href="/evacuation-routes" className="text-gray-400 hover:text-white transition-colors">
                  Evacuation Routes
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-400 hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact NDMA</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <svg className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <span className="text-gray-400">
                  Tower Hill, Freetown,<br />Sierra Leone
                </span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-5 w-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <a href="tel:+23276123456" className="text-gray-400 hover:text-white transition-colors">
                  +232 76 123 456
                </a>
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-5 w-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <a href="mailto:info@ndma.gov.sl" className="text-gray-400 hover:text-white transition-colors">
                  info@ndma.gov.sl
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Partner Logos */}
        <div className="border-t border-gray-800 mt-10 pt-8">
          <p className="text-xs text-gray-500 text-center mb-4">Partner Agencies</p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-gray-500">
            <span className="px-3 py-1 border border-gray-700 rounded">NDMA</span>
            <span className="px-3 py-1 border border-gray-700 rounded">Red Cross</span>
            <span className="px-3 py-1 border border-gray-700 rounded">Fire Force</span>
            <span className="px-3 py-1 border border-gray-700 rounded">Ministry of Health</span>
            <span className="px-3 py-1 border border-gray-700 rounded">ONS</span>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} National Disaster Management Agency, Sierra Leone. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs">
            <Link href="/privacy" className="text-gray-500 hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-gray-500 hover:text-white transition-colors">
              Terms of Use
            </Link>
            <Link href="/accessibility" className="text-gray-500 hover:text-white transition-colors">
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

