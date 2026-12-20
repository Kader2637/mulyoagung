import { z } from "zod";
import { contentUrlSchema } from "@/lib/validations";

export const villageOfficialSchema = z.object({
  name: z.string().min(2).max(120),
  position: z.string().min(2).max(120),
  description: z.string().min(5).max(3000),
  imageUrl: contentUrlSchema,
  evidenceUrl: contentUrlSchema,
  evidenceDescription: z.string().max(2000).optional().nullable(),
  isVillageHead: z.boolean().default(false),
  displayOrder: z.number().int().min(0).default(0),
});

export const villageOfficerTermDetailsSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    periodLabel: z.string().min(3).max(120),
    startYear: z.number().int().min(1900).max(2200).optional().nullable(),
    endYear: z.number().int().min(1900).max(2200).optional().nullable(),
    description: z.string().min(10).max(3000),
    isCurrent: z.boolean().default(false),
    isDemoData: z.boolean().default(true),
    displayOrder: z.number().int().min(0).default(0),
  })
  .refine(
    (term) =>
      term.startYear === null ||
      term.endYear === null ||
      term.startYear === undefined ||
      term.endYear === undefined ||
      term.endYear >= term.startYear,
    { message: "Tahun akhir tidak boleh lebih awal dari tahun mulai." }
  );

export const villageOfficerTermSchema = villageOfficerTermDetailsSchema
  .extend({ officials: z.array(villageOfficialSchema).min(1) })
  .refine(
    (term) => term.officials.filter((official) => official.isVillageHead).length === 1,
    { message: "Setiap periode harus memiliki tepat satu kepala desa." }
  );
