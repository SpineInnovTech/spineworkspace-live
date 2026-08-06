import { TenantProvider } from '@/lib/context/tenant-context';

export const metadata = {
  title: 'Workspace',
};

export default function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TenantProvider>
      {children}
    </TenantProvider>
  );
}
