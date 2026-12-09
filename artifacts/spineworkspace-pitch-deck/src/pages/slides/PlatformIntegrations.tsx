const base = import.meta.env.BASE_URL;
export default function PlatformIntegrations() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg flex">
      <div className="w-[44%] bg-primary px-[5vw] py-[8vh] flex flex-col">
        <h2 className="font-display text-[3.6vw] font-semibold leading-[1.05] tracking-tight text-white">Platform control and connections</h2>
        <p className="mt-[2vh] font-body text-[2vw] leading-snug text-ice">Existing CRM, support, finance, contract, and document tools stay the systems of record.</p>
        <div className="mt-auto flex flex-col gap-[2.4vh]">
          <div className="border-t border-white/30 pt-[2vh]"><h3 className="font-display text-[2.4vw] font-semibold text-white">Connector Registry</h3><p className="mt-[0.8vh] font-body text-[2vw] leading-snug text-ice">Shared integration state across Platform and Workbench.</p></div>
          <div className="border-t border-white/30 pt-[2vh]"><h3 className="font-display text-[2.4vw] font-semibold text-white">MCP Network &amp; Capability Catalog</h3><p className="mt-[0.8vh] font-body text-[2vw] leading-snug text-ice">Host-authorized tools, routing, and testing sandbox.</p></div>
          <div className="border-t border-white/30 pt-[2vh]"><h3 className="font-display text-[2.4vw] font-semibold text-white">Governance &amp; Runtime Controls</h3><p className="mt-[0.8vh] font-body text-[2vw] leading-snug text-ice">Tenant policies, versioned APIs, SDKs, and observability.</p></div>
        </div>
      </div>
      <div className="w-[56%] flex flex-col justify-center px-[4vw]">
        <div className="rounded-[0.8vw] border border-line bg-white p-[0.5vw] shadow-[0_2vh_5vh_rgba(3,45,96,0.18)]"><img src={`${base}images/workbench-source-review.png`} crossOrigin="anonymous" alt="Connected source review and evidence" className="w-full rounded-[0.5vw] max-h-[60vh] object-cover object-top" /></div>
        <p className="mt-[1.6vh] font-body text-[1.5vw] text-muted">Illustrative example · Fictional account scenario</p>
      </div>
    </div>
  );
}
