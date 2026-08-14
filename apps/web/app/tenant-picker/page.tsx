import { getDataProvider } from "@/lib/data";
import TenantPicker from "@/components/tenant/tenant-picker";
import { TenantProvider } from "@/lib/context/tenant-context";

export const metadata = {
  title: "Select Workspace — IntegrateWise",
};

export default async function TenantPickerRoute() {
  const provider = getDataProvider();
  const tenants = await provider.tenants.listAll();

  return (
    <TenantProvider>
      <TenantPicker initialTenants={tenants} />
    </TenantProvider>
  );
}
