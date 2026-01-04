"use client";

import Image from "next/image";

interface AgencyLogo {
  name: string;
  imagePath: string;
  alt: string;
}

const agencies: AgencyLogo[] = [
  {
    name: "National Disaster Management Agency",
    imagePath: "/images/ndma-Logoreal.webp",
    alt: "NDMA Logo",
  },
  {
    name: "Sierra Leone Red Cross",
    imagePath: "/images/red cross.png",
    alt: "Sierra Leone Red Cross Logo",
  },
  {
    name: "Sierra Leone Fire Force",
    imagePath: "/images/fire force.jpeg",
    alt: "Sierra Leone Fire Force Logo",
  },
  {
    name: "Ministry of Health",
    imagePath: "/images/moh.jpg",
    alt: "Ministry of Health Logo",
  },
  {
    name: "Office of National Security",
    imagePath: "/images/ons.jpeg",
    alt: "Office of National Security Logo",
  },
];

export default function AgencyLogosCarousel() {
  // Duplicate the array for seamless infinite scroll
  const duplicatedAgencies = [...agencies, ...agencies];

  return (
    <div className="relative w-full overflow-hidden py-8">
      {/* Gradient overlays for fade effect */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background-secondary to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background-secondary to-transparent z-10 pointer-events-none" />

      {/* Scrolling container */}
      <div className="flex animate-scroll-right">
        {duplicatedAgencies.map((agency, index) => (
          <div
            key={`${agency.name}-${index}`}
            className="flex-shrink-0 mx-8 flex items-center justify-center"
          >
            <div className="relative w-48 h-24 md:w-56 md:h-28 lg:w-64 lg:h-32">
              <Image
                src={agency.imagePath}
                alt={agency.alt}
                fill
                className="object-contain object-center"
                sizes="(max-width: 768px) 192px, (max-width: 1024px) 224px, 256px"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

