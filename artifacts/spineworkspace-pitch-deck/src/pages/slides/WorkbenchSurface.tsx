const base = import.meta.env.BASE_URL;
export default function WorkbenchSurface() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg flex items-center px-[6vw] gap-[4vw]">
      <div className="w-[40%]">
        <p className="font-mono text-[1.5vw] tracking-[0.12em] text-primary">WORKBENCH</p>
        <div className="mt-[1.6vh]"><h2 className="font-display text-[3.8vw] font-semibold leading-[1.05] tracking-tight text-navy [text-wrap:balance]">Role-aware Workbench</h2></div>
        <div className="mt-[5vh] flex flex-col gap-[3vh]">
          <div className="flex gap-[1.2vw] border-t border-line pt-[2vh]"><div className="mt-[1.2vh] h-[1vw] w-[1vw] shrink-0 rounded-full bg-accent" /><p className="font-body text-[2vw] leading-snug text-navy">One governed surface composed dynamically for each role from the Projection Engine.</p></div>
          <div className="flex gap-[1.2vw] border-t border-line pt-[2vh]"><div className="mt-[1.2vh] h-[1vw] w-[1vw] shrink-0 rounded-full bg-accent" /><p className="font-body text-[2vw] leading-snug text-navy">Operational views keep account history, source evidence, and open decisions in view.</p></div>
          <div className="flex gap-[1.2vw] border-t border-line pt-[2vh]"><div className="mt-[1.2vh] h-[1vw] w-[1vw] shrink-0 rounded-full bg-accent" /><p className="font-body text-[2vw] leading-snug text-navy"><span className="font-bold">Initial workflow focus:</span> Account Success and Technical Account Success.</p></div>
        </div>
      </div>
      <div className="w-[56%]">
        <div className="rounded-[0.8vw] border border-line bg-white p-[0.5vw] shadow-[0_2vh_5vh_rgba(3,45,96,0.18)]"><img src={`${base}images/workbench-dashboard.png`} crossOrigin="anonymous" alt="Workbench dashboard" className="w-full rounded-[0.5vw] max-h-[60vh] object-cover object-top" /></div>
        <p className="mt-[1.6vh] font-body text-[1.5vw] text-muted">Illustrative example · Fictional account scenario</p>
      </div>
    </div>
  );
}
