import Link from "next/link";

export default function AboutPage() {
  return (
    <>
      {/* Header */}
      <section className="bg-gradient-to-r from-primary to-primary-dark py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">About Salone DRMS</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Building resilience through coordination, technology, and community engagement
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        {/* Mission Section */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-6">Our Mission</h2>
            <p className="text-lg text-foreground-muted leading-relaxed mb-6">
              The Sierra Leone Disaster Response Management System (Salone DRMS) is a national platform 
              designed to enhance the country&apos;s preparedness, response, and recovery capabilities 
              in the face of natural and man-made disasters.
            </p>
            <p className="text-foreground-muted leading-relaxed mb-6">
              By connecting citizens, emergency responders, government agencies, and partner organizations 
              through a unified digital platform, we aim to minimize the impact of disasters on lives, 
              livelihoods, and infrastructure across Sierra Leone.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm text-primary font-medium">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Rapid Response
              </div>
              <div className="flex items-center gap-2 text-sm text-primary font-medium">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Coordinated Action
              </div>
              <div className="flex items-center gap-2 text-sm text-primary font-medium">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Data-Driven Decisions
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-primary-light to-accent-light rounded-2xl p-8 lg:p-12">
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-3xl font-bold text-primary mb-1">4</div>
                <div className="text-sm text-foreground-muted">Regions Covered</div>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-3xl font-bold text-primary mb-1">16</div>
                <div className="text-sm text-foreground-muted">Districts</div>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-3xl font-bold text-primary mb-1">24/7</div>
                <div className="text-sm text-foreground-muted">Monitoring</div>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-3xl font-bold text-primary mb-1">10+</div>
                <div className="text-sm text-foreground-muted">Partner Agencies</div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">What We Do</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                ),
                title: "Incident Reporting",
                description: "Citizens can quickly report emergencies through our platform, ensuring rapid notification to response teams.",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                ),
                title: "Real-Time Mapping",
                description: "Track incidents geographically, visualize affected areas, and coordinate response efforts effectively.",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                  </svg>
                ),
                title: "Resource Management",
                description: "Track and deploy emergency resources including vehicles, personnel, and supplies where they're needed most.",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                ),
                title: "Agency Coordination",
                description: "Facilitate seamless communication between NDMA, Red Cross, Fire Force, Health Ministry, and other partners.",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                  </svg>
                ),
                title: "Alert System",
                description: "Send critical alerts via SMS, email, and in-app notifications to keep communities informed during emergencies.",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                ),
                title: "Weather Integration",
                description: "Monitor weather alerts and forecasts to anticipate potential disasters before they occur.",
              },
            ].map((feature, index) => (
              <div key={index} className="bg-white rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary-light rounded-lg flex items-center justify-center text-primary mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-foreground-muted leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Partner Agencies */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Partner Agencies</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "National Disaster Management Agency (NDMA)",
                role: "Lead coordinating agency for all disaster management activities in Sierra Leone",
                type: "Government",
              },
              {
                name: "Sierra Leone Red Cross Society",
                role: "Humanitarian assistance, first aid, and community-based disaster preparedness",
                type: "NGO",
              },
              {
                name: "Sierra Leone Fire Force",
                role: "Fire prevention and suppression, rescue operations, and emergency response",
                type: "Government",
              },
              {
                name: "Ministry of Health and Sanitation",
                role: "Medical emergency response, disease outbreak management, and public health",
                type: "Government",
              },
              {
                name: "Office of National Security (ONS)",
                role: "National security coordination and crisis management support",
                type: "Government",
              },
              {
                name: "Sierra Leone Meteorological Agency",
                role: "Weather forecasting, early warning systems, and climate monitoring",
                type: "Government",
              },
            ].map((agency, index) => (
              <div key={index} className="bg-background-secondary rounded-xl p-6 border border-border">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-foreground">{agency.name}</h3>
                  <span className="text-xs font-medium text-primary bg-primary-light px-2 py-1 rounded">
                    {agency.type}
                  </span>
                </div>
                <p className="text-sm text-foreground-muted">{agency.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-r from-primary to-accent rounded-2xl p-8 lg:p-12 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4">
            Be Part of the Solution
          </h2>
          <p className="text-white/80 max-w-xl mx-auto mb-8">
            Whether you&apos;re a citizen wanting to report an incident, a responder looking to coordinate, 
            or an agency wanting to partner with us, there&apos;s a role for everyone.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/report"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-primary hover:bg-gray-50 transition-colors"
            >
              Report an Incident
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white px-6 py-3 text-base font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

