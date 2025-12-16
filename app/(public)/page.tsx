import Link from "next/link";
import { prisma } from "@/lib/prisma";

async function getStats() {
  try {
    const [activeIncidents, totalAgencies, weatherAlerts] = await Promise.all([
      prisma.incident.count({
        where: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } },
      }),
      prisma.agency.count(),
      prisma.weatherAlert.count({ where: { isActive: true } }),
    ]);
    return { activeIncidents, totalAgencies, weatherAlerts };
  } catch {
    return { activeIncidents: 0, totalAgencies: 0, weatherAlerts: 0 };
  }
}

export default async function HomePage() {
  const stats = await getStats();

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-primary-dark overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/90 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                </span>
                System Active — Monitoring All Regions
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                Sierra Leone Disaster Risk Management System
              </h1>
              <p className="text-lg text-white/80 leading-relaxed mb-8 max-w-xl">
                A unified national platform for reporting, tracking, and coordinating disaster response across all regions of Sierra Leone. Together, we build resilience.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/report"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-primary shadow-lg hover:bg-gray-50 transition-all hover:scale-105"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Report an Incident
                </Link>
                <Link
                  href="/situation"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 px-6 py-3.5 text-base font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  View Current Situation
                </Link>
              </div>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-4xl font-bold text-white mb-1">{stats.activeIncidents}</div>
                <div className="text-white/70 text-sm">Active Incidents</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-4xl font-bold text-white mb-1">{stats.totalAgencies}</div>
                <div className="text-white/70 text-sm">Partner Agencies</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-4xl font-bold text-white mb-1">4</div>
                <div className="text-white/70 text-sm">Regions Covered</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-4xl font-bold text-white mb-1">{stats.weatherAlerts}</div>
                <div className="text-white/70 text-sm">Weather Alerts</div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">How We Serve Sierra Leone</h2>
            <p className="text-foreground-muted max-w-2xl mx-auto">
              Our platform connects citizens, responders, and government agencies to ensure rapid and coordinated disaster response.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-background-secondary rounded-2xl p-8 border border-border hover:border-primary/30 transition-colors group">
              <div className="w-14 h-14 bg-primary-light rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <svg className="h-7 w-7 text-primary group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">For Citizens</h3>
              <p className="text-foreground-muted leading-relaxed">
                Report incidents quickly and easily. Stay informed about emergencies in your area and receive safety guidance during crises.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-background-secondary rounded-2xl p-8 border border-border hover:border-primary/30 transition-colors group">
              <div className="w-14 h-14 bg-primary-light rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <svg className="h-7 w-7 text-primary group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">For Responders</h3>
              <p className="text-foreground-muted leading-relaxed">
                Access real-time incident data, coordinate with teams, and manage resources efficiently to save lives and protect communities.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-background-secondary rounded-2xl p-8 border border-border hover:border-primary/30 transition-colors group">
              <div className="w-14 h-14 bg-primary-light rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <svg className="h-7 w-7 text-primary group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">For Coordination</h3>
              <p className="text-foreground-muted leading-relaxed">
                Enable seamless communication between agencies, track operations in real-time, and ensure resources reach where they&apos;re needed most.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-20 bg-background-secondary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 lg:p-12 text-center">
            <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4">
              See Something? Report It.
            </h2>
            <p className="text-white/80 max-w-xl mx-auto mb-8">
              Your report could save lives. Help us respond faster by reporting incidents in your community. Every second counts in an emergency.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/report"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-primary hover:bg-gray-50 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Report an Incident Now
              </Link>
              <a
                href="tel:117"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white px-8 py-4 text-base font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                Call 117 for Emergencies
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Disaster Types Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Types of Incidents We Handle</h2>
            <p className="text-foreground-muted max-w-2xl mx-auto">
              Our system is equipped to handle various types of disasters and emergencies across Sierra Leone.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { name: "Floods", icon: "🌊", color: "bg-blue-50 text-blue-700 border-blue-200" },
              { name: "Landslides", icon: "⛰️", color: "bg-amber-50 text-amber-700 border-amber-200" },
              { name: "Fires", icon: "🔥", color: "bg-red-50 text-red-700 border-red-200" },
              { name: "Storms", icon: "🌪️", color: "bg-purple-50 text-purple-700 border-purple-200" },
              { name: "Epidemics", icon: "🏥", color: "bg-green-50 text-green-700 border-green-200" },
              { name: "Droughts", icon: "☀️", color: "bg-orange-50 text-orange-700 border-orange-200" },
              { name: "Earthquakes", icon: "📳", color: "bg-stone-50 text-stone-700 border-stone-200" },
              { name: "Industrial", icon: "🏭", color: "bg-slate-50 text-slate-700 border-slate-200" },
              { name: "Transport", icon: "🚗", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
              { name: "Other", icon: "⚠️", color: "bg-gray-50 text-gray-700 border-gray-200" },
            ].map((type) => (
              <div
                key={type.name}
                className={`${type.color} rounded-xl p-4 border text-center hover:scale-105 transition-transform cursor-default`}
              >
                <div className="text-3xl mb-2">{type.icon}</div>
                <div className="font-medium text-sm">{type.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-background-secondary border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-foreground mb-2">Our Partner Agencies</h2>
            <p className="text-foreground-muted">Working together for a safer Sierra Leone</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16">
            {[
              "National Disaster Management Agency",
              "Sierra Leone Red Cross",
              "Sierra Leone Fire Force",
              "Ministry of Health",
              "Office of National Security",
            ].map((partner) => (
              <div
                key={partner}
                className="text-sm font-medium text-foreground-muted px-6 py-3 bg-white rounded-lg border border-border"
              >
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

