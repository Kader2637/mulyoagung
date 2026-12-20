"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ADMIN_FEATURES, FEATURE_ROLES } from "@/lib/admin-features";

type AccessMatrix = Record<string, Record<string, boolean>>;

export default function AdminFeatureAccessPage() {
  const [access, setAccess] = useState<AccessMatrix>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetch("/api/admin/features")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat akses fitur");
        const matrix: AccessMatrix = {};
        for (const role of data.access) {
          matrix[role.roleCode] = Object.fromEntries(
            role.features.map((feature: { key: string; enabled: boolean }) => [
              feature.key,
              feature.enabled,
            ])
          );
        }
        setAccess(matrix);
      })
      .catch((error: unknown) => {
        setLoadError(true);
        toast.error(error instanceof Error ? error.message : "Gagal memuat akses fitur");
      })
      .finally(() => setLoading(false));
  }, []);

  function toggleFeature(roleCode: string, featureKey: string) {
    setAccess((current) => ({
      ...current,
      [roleCode]: {
        ...current[roleCode],
        [featureKey]: !current[roleCode]?.[featureKey],
      },
    }));
  }

  async function saveAccess() {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/features", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access: FEATURE_ROLES.flatMap((role) =>
            ADMIN_FEATURES.map((feature) => ({
              roleCode: role.code,
              featureKey: feature.key,
              enabled: access[role.code]?.[feature.key] ?? false,
            }))
          ),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan akses fitur");
      toast.success("Hak akses fitur berhasil diperbarui");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan akses fitur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Hak Akses Fitur</h1>
          <p className="text-sm text-[#7B887F]">
            Pilih fitur yang bisa digunakan setiap role. Super Admin selalu memiliki akses penuh.
          </p>
        </div>
        <Button onClick={saveAccess} disabled={loading || saving || loadError}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan Perubahan
        </Button>
      </div>

      <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#176B45]" />
          <h2 className="font-bold text-[#1B2921]">Matriks Role & Fitur</h2>
          <Badge className="ml-auto">Super Admin: akses penuh</Badge>
        </div>
        {loading ? (
          <p className="py-8 text-center text-sm text-[#7B887F]">Memuat konfigurasi...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E6ECE7] text-left">
                  <th className="px-3 py-3 font-semibold text-[#7B887F]">Fitur</th>
                  {FEATURE_ROLES.map((role) => (
                    <th key={role.code} className="px-3 py-3 text-center font-semibold text-[#1B2921]">
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ADMIN_FEATURES.map((feature) => (
                  <tr key={feature.key} className="border-b border-[#F0F3F0] last:border-0">
                    <th className="px-3 py-3 text-left font-medium text-[#1B2921]">
                      {feature.label}
                    </th>
                    {FEATURE_ROLES.map((role) => (
                      <td key={role.code} className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          aria-label={`${feature.label} untuk ${role.name}`}
                          checked={access[role.code]?.[feature.key] ?? false}
                          onChange={() => toggleFeature(role.code, feature.key)}
                          className="h-4 w-4 accent-[#176B45]"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
