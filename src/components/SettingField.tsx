"use client";

import { Field, Input, Switch, TextArea } from "./ui";
import { FieldIcon } from "./fieldIcons";
import { Select } from "./Select";
import type { NetworkField } from "@/lib/networks";

/** A setting with only on and off (or yes and no): it shows as a switch. */
export const isSwitch = (f: NetworkField) => f.kind === "select" && !!f.initial && !!f.options?.length && f.options.every((o) => ["on", "off", "yes", "no"].includes(o.value));

/** One of a post's settings: its switch, box or menu. */
export function SettingField({ f, value, locked = false, onChange }: { f: NetworkField; value: string; locked?: boolean; onChange: (v: string) => void }) {
  const label = f.required ? `${f.label} *` : f.label;
  const icon = <FieldIcon k={f.key} />;
  if (isSwitch(f)) {
    const now = value || f.initial!;
    const to = (on: boolean) => f.options!.find((o) => ["on", "yes"].includes(o.value) === on)?.value;
    return (
      <div className="flex min-h-9 items-center gap-2 text-[14px]">
        <span className="flex shrink-0 text-muted [&_svg]:size-4">{icon}</span>
        <span className="min-w-0 flex-1 text-body">{f.label}</span>
        <Switch on={["on", "yes"].includes(now)} label={f.label} disabled={locked || f.options!.length < 2} onChange={(on) => onChange(to(on) ?? now)} />
      </div>
    );
  }
  if (f.kind === "select")
    return (
      <Field label={label} icon={icon}>
        <Select ariaLabel={f.label} value={value || (f.initial ?? "")} onChange={onChange} disabled={locked} placeholder="Choose" options={f.options ?? []} />
      </Field>
    );
  if (f.kind === "textarea")
    return (
      <Field label={label} icon={icon}>
        <TextArea aria-label={f.label} rows={2} value={value} readOnly={locked} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
      </Field>
    );
  const len = [...value].length;
  return (
    <Field label={label} icon={icon} aside={f.max ? <span className={`text-[13px] tabular-nums ${len > f.max ? "text-danger" : "text-muted"}`}>{len} / {f.max}</span> : null}>
      <Input aria-label={f.label} value={value} readOnly={locked} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

