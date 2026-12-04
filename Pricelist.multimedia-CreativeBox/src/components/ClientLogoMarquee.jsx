import React from 'react';

const MarqueeRow = ({ items, direction = 'left' }) => {
  // Repeat items enough times so each half of the track is always wider than the viewport
  const minItemsPerHalf = 8;
  const repeatCount = Math.max(1, Math.ceil(minItemsPerHalf / items.length));
  const halfTrack = Array.from({ length: repeatCount }, () => items).flat();
  const fullTrack = [...halfTrack, ...halfTrack];

  const animationClass = direction === 'right' ? 'animate-marquee-right' : 'animate-marquee-left';

  return (
    <div className="marquee-group relative flex overflow-hidden py-1.5 select-none">
      <div className={`flex w-max shrink-0 items-center gap-4 sm:gap-6 ${animationClass}`}>
        {fullTrack.map((client, index) => (
          <div
            key={`${client.id ?? client.name}-${direction}-${index}`}
            className="w-28 sm:w-36 md:w-40 shrink-0 bg-white px-4 py-3 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-300 flex items-center justify-center aspect-[3/2]"
            title={client.name}
          >
            <img
              loading="lazy"
              src={client.logo_url || 'https://placehold.co/200x100?text=Logo'}
              alt={client.name || 'Client logo'}
              className="max-w-full max-h-full object-contain opacity-85 hover:opacity-100 transition-opacity duration-300"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const ClientLogoMarquee = ({
  clients = [],
  eyebrow,
  title,
  emptyText = 'Belum ada logo klien.',
  fadeColorClass = 'from-background',
  sectionClassName = 'py-16 sm:py-20 bg-background border-t border-slate-200/60',
}) => {
  const midpoint = Math.ceil(clients.length / 2);
  const firstRow = clients.length > 1 ? clients.slice(0, midpoint) : clients;
  const secondRow = clients.length > 1 ? [...clients.slice(midpoint), ...clients.slice(0, midpoint)] : clients;

  return (
    <section className={`${sectionClassName} relative overflow-hidden`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {eyebrow && (
          <p className="text-primary font-bold text-xs sm:text-sm tracking-widest uppercase mb-2">
            {eyebrow}
          </p>
        )}
        {title && (
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-secondary tracking-tight mb-10 sm:mb-12">
            {title}
          </h2>
        )}
      </div>

      {clients.length === 0 ? (
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center py-10 text-slate-500 bg-white border border-dashed border-slate-200 rounded-2xl text-sm font-medium">
            {emptyText}
          </div>
        </div>
      ) : (
        <div className="relative max-w-7xl mx-auto">
          {/* Edge fade masks */}
          <div
            className={`pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r ${fadeColorClass} to-transparent z-10`}
          />
          <div
            className={`pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l ${fadeColorClass} to-transparent z-10`}
          />

          <div className="space-y-4 sm:space-y-5">
            <MarqueeRow items={firstRow} direction="left" />
            <MarqueeRow items={secondRow} direction="right" />
          </div>
        </div>
      )}
    </section>
  );
};

export default ClientLogoMarquee;
