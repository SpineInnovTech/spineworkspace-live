import { notFound, redirect } from "next/navigation";

import { PageHeader } from "@spineworkspace/design-system";

import { SectionRecords } from "@/components/platform/section-records";
import { resolvePlatformSection } from "@/lib/platform-sections";

export default async function PlatformSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section: slug } = await params;
  const section = resolvePlatformSection(slug);

  if (!section) notFound();
  if (section.redirectTo) redirect(section.redirectTo);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader breadcrumb="Platform" title={section.title} description={section.description} />
      <div className="px-4 lg:px-6">
        <SectionRecords section={section} />
      </div>
    </div>
  );
}
