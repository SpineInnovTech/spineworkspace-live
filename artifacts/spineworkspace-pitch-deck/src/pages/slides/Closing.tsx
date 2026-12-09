const base = import.meta.env.BASE_URL;
export default function Closing() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[linear-gradient(140deg,#0176D3_0%,#032D60_70%)] px-[6vw] py-[8vh] flex flex-col">
      <div className="flex items-center gap-[1vw]">
        <div className="rounded-[0.6vw] bg-white p-[0.6vw]"><img src={`${base}images/spine-logo-mark.png`} crossOrigin="anonymous" alt="SpineWorkspace logo" className="h-[5vh] w-auto" /></div>
        <p className="font-display text-[2.2vw] font-semibold text-white">SpineWorkspace</p>
      </div>
      <h2 className="mt-[8vh] w-[80%] font-display text-[5vw] font-semibold leading-[1.05] tracking-tight text-white [text-wrap:balance]">Start with one account and a decision that matters.</h2>
      <p className="mt-[4vh] w-[70%] font-body text-[2vw] leading-relaxed text-ice">Bring the workflow and the systems behind it. Evaluate shared context, Twin preparation, and human review around a real team decision.</p>
      <div className="mt-auto border-t border-white/25 pt-[3vh]">
        <p className="font-body text-[2vw] font-bold text-white">Humans govern the business. AI helps the work. <span className="font-normal text-ice/80">·  Spine InnovTech</span></p>
        <p className="mt-[1.2vh] font-body text-[1.5vw] text-ice/80">Initial focus: Account Success &amp; Technical Account Success · Evaluation conversations for Sales, Finance &amp; Operations.</p>
      </div>
    </div>
  );
}
