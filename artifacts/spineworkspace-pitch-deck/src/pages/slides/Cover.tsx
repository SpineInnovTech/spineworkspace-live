const base = import.meta.env.BASE_URL;
export default function Cover() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[linear-gradient(160deg,#EAF4FF_0%,#F7FBFF_55%,#FFFFFF_100%)]">
      <div className="absolute left-0 top-0 h-[1.2vh] w-full bg-primary" />
      <div className="absolute inset-0 flex items-center px-[6vw] gap-[4vw]">
        <div className="w-[44%]">
          <div className="flex items-center gap-[1vw]">
            <img src={`${base}images/spine-logo-mark.png`} crossOrigin="anonymous" alt="SpineWorkspace logo" className="h-[6vh] w-auto" />
            <div>
              <p className="font-display text-[2vw] font-semibold text-navy leading-none">SpineWorkspace</p>
              <p className="mt-[0.6vh] font-mono text-[1.5vw] tracking-[0.12em] text-primary">SPINE INNOVTECH</p>
            </div>
          </div>
          <h1 className="mt-[6vh] font-display text-[5.2vw] font-semibold leading-[1.02] tracking-tight text-navy [text-wrap:balance]">Humans govern the business. <span className="text-primary">AI helps the work.</span></h1>
          <p className="mt-[4vh] font-body text-[2vw] leading-relaxed text-body [text-wrap:pretty]">The governed workspace where humans and AI share one view of the business, while your existing tools remain the systems of record.</p>
        </div>
        <div className="w-[48%]">
          <div className="rounded-[0.8vw] border border-line bg-white p-[0.5vw] shadow-[0_2vh_5vh_rgba(3,45,96,0.18)]"><img src={`${base}images/workbench-dashboard.png`} crossOrigin="anonymous" alt="Account Success Workbench dashboard" className="w-full rounded-[0.5vw] max-h-[60vh] object-cover object-top" /></div>
          <p className="mt-[1.6vh] font-body text-[1.5vw] text-muted">Illustrative example · Fictional account scenario</p>
        </div>
      </div>
    </div>
  );
}
