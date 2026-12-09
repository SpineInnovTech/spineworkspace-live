export default function ContinuityGap() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-navy px-[6vw] py-[8vh] flex flex-col">
      <p className="font-mono text-[1.5vw] tracking-[0.12em] text-accent">THE PROBLEM</p>
      <h2 className="mt-[2vh] font-display text-[3.8vw] font-semibold tracking-tight text-white">The continuity gap</h2>
      <p className="mt-[4vh] w-[80%] font-display text-[3.4vw] leading-[1.15] text-ice [text-wrap:balance]">Work fragments across CRM, support, finance, and chat. Every handoff forces teams to rebuild the story from scratch.</p>
      <div className="mt-[6vh] flex gap-[2vw] w-[78%]">
        <div className="w-[0.4vw] shrink-0 bg-accent" />
        <p className="font-body text-[2vw] leading-relaxed text-ice/90"><span className="font-bold text-white">Founder origin:</span> In an $8M renewal already in the red with no reliable history, connecting authorized surfaces revealed the real problem and saved the account.</p>
      </div>
      <div className="mt-auto border-t border-white/20 pt-[3vh]">
        <p className="font-body text-[2vw] font-bold text-white">Source systems stay authoritative. <span className="text-accent">Authority stays with people.</span> <span className="text-[#7DB9F0]">Context stays with the work.</span></p>
      </div>
    </div>
  );
}
