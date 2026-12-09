const base = import.meta.env.BASE_URL;
export default function GovernanceBoundaries() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg flex items-center px-[6vw] gap-[4vw]">
      <div className="w-[46%]">
        <h2 className="font-display text-[3.8vw] font-semibold leading-[1.05] tracking-tight text-navy [text-wrap:balance]">Governance and memory boundaries</h2>
        <div className="mt-[4vh] flex flex-col gap-[2.4vh]">
          <div className="grid grid-cols-[4vw_1fr] border-t border-line pt-[2vh]"><p className="font-display text-[2.4vw] font-semibold text-accent">A</p><div><h3 className="font-body text-[2.2vw] font-bold text-navy">Source authority</h3><p className="mt-[0.4vh] font-body text-[2vw] leading-snug text-body">Existing tools retain authoritative records and permissions.</p></div></div>
          <div className="grid grid-cols-[4vw_1fr] border-t border-line pt-[2vh]"><p className="font-display text-[2.4vw] font-semibold text-accent">B</p><div><h3 className="font-body text-[2.2vw] font-bold text-navy">Scoped delegation</h3><p className="mt-[0.4vh] font-body text-[2vw] leading-snug text-body">AI never exceeds user, organizational, or source authority.</p></div></div>
          <div className="grid grid-cols-[4vw_1fr] border-t border-line pt-[2vh]"><p className="font-display text-[2.4vw] font-semibold text-accent">C</p><div><h3 className="font-body text-[2.2vw] font-bold text-navy">Separated memory</h3><p className="mt-[0.4vh] font-body text-[2vw] leading-snug text-body">Personal, AI working, and organizational memory stay distinct.</p></div></div>
          <div className="grid grid-cols-[4vw_1fr] border-t border-line pt-[2vh]"><p className="font-display text-[2.4vw] font-semibold text-accent">D</p><div><h3 className="font-body text-[2.2vw] font-bold text-navy">Explicit outcomes</h3><p className="mt-[0.4vh] font-body text-[2vw] leading-snug text-body">Requested, approved, attempted, accepted, and verified are distinct states.</p></div></div>
        </div>
      </div>
      <div className="w-[50%]">
        <div className="rounded-[0.8vw] border border-line bg-white p-[0.5vw] shadow-[0_2vh_5vh_rgba(3,45,96,0.18)]"><img src={`${base}images/workbench-approvals.webp`} crossOrigin="anonymous" alt="Governance and approval queue" className="w-full rounded-[0.5vw] max-h-[60vh] object-cover object-top" /></div>
        <p className="mt-[1.6vh] font-body text-[1.5vw] text-muted">Illustrative example · Fictional account scenario</p>
      </div>
    </div>
  );
}
