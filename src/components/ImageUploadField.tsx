"use client";

import { useState } from "react";

type Props = {
  label: string;
  name: string;
  category: string;
  helperText?: string;
  defaultUrl?: string | null;
};

export function ImageUploadField({
  label,
  name,
  category,
  helperText,
  defaultUrl,
}: Props) {
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">(
    defaultUrl ? "done" : "idle",
  );

  async function handleChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus("uploading");
    const body = new FormData();
    body.append("file", file);
    body.append("category", category);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body,
      });
      if (!res.ok) {
        throw new Error("Upload failed");
      }
      const data = await res.json();
      const url = data.url as string;

      const hidden = document.querySelector<HTMLInputElement>(
        `input[name="${name}Url"]`,
      );
      if (hidden) {
        hidden.value = url;
      }

      setStatus("done");
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-zinc-300">{label}</label>
      <input
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="block w-full text-xs text-zinc-300 file:mr-3 file:rounded-full file:border-0 file:bg-emerald-500 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-950 hover:file:bg-emerald-400"
      />
      {helperText ? (
        <p className="text-[11px] text-zinc-500">{helperText}</p>
      ) : null}
      {status === "uploading" && (
        <p className="text-[11px] text-amber-400">Uploading…</p>
      )}
      {status === "done" && (
        <p className="text-[11px] text-emerald-400">Image uploaded.</p>
      )}
      {status === "error" && (
        <p className="text-[11px] text-red-400">
          Upload failed. Please try again.
        </p>
      )}
      <input type="hidden" name={`${name}Url`} defaultValue={defaultUrl ?? ""} />
    </div>
  );
}

