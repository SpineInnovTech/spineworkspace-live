interface HostListProps {
  label: string;
  hosts: readonly string[];
  domain: string;
}

export function HostList({ label, hosts, domain }: HostListProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-foreground">
        {label} <span className="font-mono text-muted-foreground">({hosts.length})</span>
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {hosts.map((host) => (
          <li
            key={host}
            className="max-w-full break-all rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
          >
            {host}
            <span className="text-muted-foreground">.{domain}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
