"use client";

import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

interface RequirementItem {
  id: string;
  title: string;
  description: string | null;
  isRequired: boolean;
}

export function InteractiveChecklist({
  requirements,
}: {
  requirements: RequirementItem[];
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const total = requirements.length;
  const doneCount = Object.values(checked).filter(Boolean).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#7B887F]">
          Centang dokumen yang sudah Anda siapkan:
        </span>
        <span className="font-mono font-bold text-[#176B45]">
          {doneCount} / {total} siap ({pct}%)
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F8FAF7] border border-[#E6ECE7]">
        <div
          className="h-full rounded-full bg-[#20A36A] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="space-y-2.5">
        {requirements.map((req) => {
          const isDone = Boolean(checked[req.id]);
          return (
            <li key={req.id}>
              <button
                type="button"
                onClick={() =>
                  setChecked((prev) => ({ ...prev, [req.id]: !isDone }))
                }
                className={`w-full text-left flex items-start gap-3 rounded-2xl border p-4 transition-all cursor-pointer ${
                  isDone
                    ? "border-emerald-300 bg-[#EAF5EF]/60"
                    : "border-[#E6ECE7] bg-[#F8FAF7] hover:border-[#176B45]/30"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-[#176B45] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 text-[#7B887F]/60 shrink-0 mt-0.5" />
                )}
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      isDone ? "text-[#176B45] line-through" : "text-[#1B2921]"
                    }`}
                  >
                    {req.title}{" "}
                    {!req.isRequired && (
                      <span className="text-xs font-normal text-[#7B887F] no-underline">
                        (Opsional)
                      </span>
                    )}
                  </p>
                  {req.description && (
                    <p className="text-xs text-[#7B887F] mt-0.5">
                      {req.description}
                    </p>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
