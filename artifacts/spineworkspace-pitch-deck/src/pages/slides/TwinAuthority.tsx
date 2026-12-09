const base = import.meta.env.BASE_URL;
export default function TwinAuthority() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg flex items-center px-[6vw] gap-[4vw]">
      <div className="w-[48%]">
        <div className="rounded-[0.8vw] border border-line bg-white p-[0.5vw] shadow-[0_2vh_5vh_rgba(3,45,96,0.18)]"><img src={`${base}images/workbench-twin-action.webp`} crossOrigin="anonymous" alt="Twin preparation and action review" className="w-full rounded-[0.5vw] max-h-[60vh] object-cover object-top" /></div>
        <p className="mt-[1.6vh] font-body text-[1.5vw] text-muted">Illustrative example · Fictional account scenario</p>
      </div>
      <div className="w-[48%]">
        <h2 className="font-display text-[3.8vw] font-semibold leading-[1.05] tracking-tight text-navy [text-wrap:balance]">Twin preparation and human authority</h2>
        <p className="mt-[2.4vh] font-body text-[2vw] leading-snug text-body">The Twin stays silent until it adds material value, or you engage through four governed controls:</p>
        <div className="mt-[2.4vh] flex flex-col gap-[1.6vh]">
          <div className="border-t border-line pt-[1.6vh]"><p className="font-body text-[2vw] font-bold text-navy">Store in Spine <span className="font-mono text-[1.5vw] font-medium text-primary">OBSERVE</span></p><p className="font-body text-[2vw] text-body">Capture verified truth</p></div>
          <div className="border-t border-line pt-[1.6vh]"><p className="font-body text-[2vw] font-bold text-navy">Ask your Twin <span className="font-mono text-[1.5vw] font-medium text-primary">ORIENT</span></p><p className="font-body text-[2vw] text-body">Understand the work</p></div>
          <div className="border-t border-line pt-[1.6vh]"><p className="font-body text-[2vw] font-bold text-navy">Assign your Twin <span className="font-mono text-[1.5vw] font-medium text-primary">DECIDE</span></p><p className="font-body text-[2vw] text-body">Delegate scoped intent</p></div>
          <div className="border-t border-line pt-[1.6vh]"><p className="font-body text-[2vw] font-bold text-navy">Approve Twin's Action <span className="font-mono text-[1.5vw] font-medium text-primary">ACT</span></p><p className="font-body text-[2vw] text-body">Authorize execution</p></div>
        </div>
        <p className="mt-[3vh] bg-navy px-[1.6vw] py-[1.6vh] font-body text-[2vw] font-bold text-white">The Twin never acts without explicit human approval.</p>
      </div>
    </div>
  );
}
