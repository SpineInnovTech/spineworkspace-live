const base = import.meta.env.BASE_URL;
export default function TechnicalEscalationHandoff() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg flex">
      <div className="w-[55%] h-full bg-navy flex flex-col justify-center pl-[6vw] pr-[3vw]">
        <div className="rounded-[0.8vw] bg-white p-[0.5vw] shadow-[0_2vh_5vh_rgba(0,0,0,0.3)]"><img src={`${base}images/tas-integration-health.webp`} crossOrigin="anonymous" alt="Integration health monitoring view" className="w-full rounded-[0.5vw] max-h-[66vh] object-cover object-top" /></div>
        <p className="mt-[1.6vh] font-body text-[1.5vw] text-ice">Illustrative example · Fictional account scenario</p>
      </div>
      <div className="w-[45%] flex flex-col justify-center pl-[4vw] pr-[6vw]">
        <p className="font-mono text-[1.5vw] leading-snug tracking-[0.12em] text-primary">TECHNICAL ACCOUNT SUCCESS · CONTINUITY</p>
        <div className="mt-[1.6vh]"><h2 className="font-display text-[3vw] font-semibold leading-[1.05] tracking-tight text-navy [text-wrap:balance]">Monitor integration health and follow through on both sides.</h2></div>
        <div className="mt-[3vh] flex flex-col gap-[1.6vh]">
          <div className="border-t border-line pt-[1.4vh]"><p className="font-body text-[2vw] leading-snug text-navy">Surface technical health across connected accounts while existing tools retain their authoritative records.</p></div>
          <div className="border-t border-line pt-[1.4vh]"><p className="font-body text-[2vw] leading-snug text-navy">Keep technical resolution and customer follow-up linked even when they have different owners.</p></div>
          <div className="border-t border-line pt-[1.4vh]"><p className="font-body text-[2vw] leading-snug text-navy">Track distinct states — <span className="font-semibold text-primary">requested, approved, attempted, accepted, and verified</span> — until evidence confirms the outcome.</p></div>
        </div>
      </div>
    </div>
  );
}
