import { Reveal } from "@/components/motion/primitives";

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export function VillageTimeline({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="relative border-l-2 border-[#176B45]/25 pl-6 sm:pl-8 space-y-8 ml-3">
      {items.map((item, idx) => (
        <Reveal key={item.id} variant="fade-up" delay={idx * 0.06}>
          <div className="relative">
            <span className="absolute -left-[33px] sm:-left-[41px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#176B45] ring-4 ring-[#F8FAF7]">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            <span className="inline-block font-mono text-xs font-bold tracking-wider text-[#176B45] bg-[#EAF5EF] px-2.5 py-0.5 rounded-full mb-1.5">
              {item.year}
            </span>
            <h3 className="text-lg font-bold text-[#1B2921]">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#7B887F] max-w-2xl">
              {item.description}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
