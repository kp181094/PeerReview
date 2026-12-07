"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function VersionSelect({
  resume,
  field,
  selected,
}: {
  resume: { id: string; versions: { id: string; versionNumber: number }[] };
  field: "from" | "to";
  selected: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set(field, value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <select
      defaultValue={selected}
      onChange={(e) => handleChange(e.target.value)}
      className="input h-9 w-auto font-mono text-caption"
    >
      {resume.versions.map((v) => (
        <option key={v.id} value={v.id}>
          v{v.versionNumber}
        </option>
      ))}
    </select>
  );
}
