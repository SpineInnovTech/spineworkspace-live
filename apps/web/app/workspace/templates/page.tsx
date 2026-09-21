import { TemplateLibrary } from "@/components/workspace/template-library";

export const metadata = {
  title: "Template Library | SpineWorkspace",
  description: "Pre-built workflows for startup operations",
};

export default function TemplatesPage() {
  return (
    <div className="max-w-7xl mx-auto px-8 py-8">
      <TemplateLibrary />
    </div>
  );
}
