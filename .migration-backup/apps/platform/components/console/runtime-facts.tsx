import { consoleFieldLabelClass } from "@spineworkspace/design-system/primitives";

/** Shared definition list for operational facts. Values are supplied by the caller. */
export function RuntimeFacts({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className={consoleFieldLabelClass}>
            {item.label}
          </dt>
          <dd className="mt-1 break-words text-sm leading-6 text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
