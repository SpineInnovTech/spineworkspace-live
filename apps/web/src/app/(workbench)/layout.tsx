import { TopBar } from "@/components/TopBar";

export default function WorkbenchLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <main className="min-h-screen bg-[#F8F9FA]">{children}</main>
    </>
  );
}
