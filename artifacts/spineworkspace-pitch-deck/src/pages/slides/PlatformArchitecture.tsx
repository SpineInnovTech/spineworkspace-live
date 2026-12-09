export default function PlatformArchitecture() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg">
      <div className="bg-primary px-[6vw] pt-[8vh] pb-[5vh]">
        <h2 className="font-display text-[3.8vw] font-semibold tracking-tight text-white">Spine Intelligence Platform</h2>
        <p className="mt-[1.6vh] font-body text-[2.2vw] text-ice">Shared business context. Governed intelligence. Any authorized frontend.</p>
      </div>
      <div className="px-[6vw] pt-[7vh] grid grid-cols-5 gap-[2vw]">
        <div className="border-t-[0.5vh] border-primary pt-[2.4vh]"><p className="font-mono text-[1.5vw] text-muted">LAYER 1</p><h3 className="mt-[1vh] font-display text-[2.4vw] font-semibold text-navy">Fabric</h3><p className="mt-[1.6vh] font-body text-[2vw] leading-snug text-body">Assembles authorized records, evidence, goals, and decisions into shared context.</p></div>
        <div className="border-t-[0.5vh] border-primary pt-[2.4vh]"><p className="font-mono text-[1.5vw] text-muted">LAYER 2</p><h3 className="mt-[1vh] font-display text-[2.4vw] font-semibold text-navy">Workbench</h3><p className="mt-[1.6vh] font-body text-[2vw] leading-snug text-body">Role-aware workspace where humans review evidence and lead the work.</p></div>
        <div className="border-t-[0.5vh] border-accent pt-[2.4vh]"><p className="font-mono text-[1.5vw] text-muted">LAYER 3</p><h3 className="mt-[1vh] font-display text-[2.4vw] font-semibold text-navy">Twin</h3><p className="mt-[1.6vh] font-body text-[2vw] leading-snug text-body">Prepares the next step with reasoning and cited source evidence.</p></div>
        <div className="border-t-[0.5vh] border-primary pt-[2.4vh]"><p className="font-mono text-[1.5vw] text-muted">LAYER 4</p><h3 className="mt-[1vh] font-display text-[2.4vw] font-semibold text-navy">Runtime</h3><p className="mt-[1.6vh] font-body text-[2vw] leading-snug text-body">Separates proposal, approval, execution, and source verification.</p></div>
        <div className="border-t-[0.5vh] border-navy pt-[2.4vh]"><p className="font-mono text-[1.5vw] text-muted">LAYER 5</p><h3 className="mt-[1vh] font-display text-[2.4vw] font-semibold text-navy">Spine Network</h3><p className="mt-[1.6vh] font-body text-[2vw] leading-snug text-body">Continues permitted context across compatible AI hosts and tools.</p></div>
      </div>
    </div>
  );
}
