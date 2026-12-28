import { ACCESS, type Access } from "@/lib/api/accessLevels";

/** What a key or a connected app may do: pick one of three. Works in a plain form (defaultValue) or with state. */
export function AccessChoice({ legend, name, value, defaultValue, onChange }: { legend: string; name: string; value?: Access; defaultValue?: Access; onChange?: (v: Access) => void }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5">
      <legend className="mb-1.5 text-[13px] text-muted">{legend}</legend>
      {ACCESS.map((a) => (
        <label key={a.value} className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-md px-3 py-2 text-[14px] shadow-rest has-checked:bg-signal-pale has-checked:shadow-picked has-focus-visible:shadow-focus">
          <input
            type="radio"
            name={name}
            value={a.value}
            {...(onChange ? { checked: value === a.value, onChange: () => onChange(a.value) } : { defaultChecked: defaultValue === a.value })}
            className="mt-0.5 size-4 shrink-0 accent-signal focus-visible:outline-none"
          />
          <span className="min-w-0">
            <span className="block font-medium">{a.label}</span>
            <span className="block text-[13px] text-muted">{a.line}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
