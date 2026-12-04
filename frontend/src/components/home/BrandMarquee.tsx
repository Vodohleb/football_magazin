const brands = [
  "Nike",
  "Adidas",
  "Puma",
  "Select",
  "Reusch",
  "Uhlsport",
  "New Balance",
  "Mizuno",
  "Under Armour",
];

export function BrandMarquee() {
  const row = [...brands, ...brands];
  return (
    <div className="border-y border-white/5 bg-night-900/60 py-5">
      <div className="mask-fade-x overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-12 px-6">
          {row.map((brand, index) => (
            <span
              key={`${brand}-${index}`}
              className="whitespace-nowrap font-display text-lg font-bold uppercase tracking-widest text-night-500 transition hover:text-neon"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
