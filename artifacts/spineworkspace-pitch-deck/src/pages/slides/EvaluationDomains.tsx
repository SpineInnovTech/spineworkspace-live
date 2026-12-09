export default function EvaluationDomains() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg flex flex-col px-[6vw] pt-[8vh] pb-[7vh]">
      <p className="font-mono text-[1.5vw] tracking-[0.12em] text-primary">EVALUATION CONVERSATIONS</p>
      <div className="mt-[1.6vh]"><h2 className="font-display text-[3.8vw] font-semibold leading-[1.05] tracking-tight text-navy [text-wrap:balance]">Cross-functional workflows in active evaluation.</h2></div>
      <p className="mt-[2vh] max-w-[80vw] font-body text-[1.7vw] leading-snug text-body">Account Success and Technical Account Success are the initial workflow focus. Sales, Finance, and Operations are evaluation conversations — general availability is not implied.</p>
      <div className="mt-[4vh] flex-1 grid grid-cols-3 gap-[2vw]">
        <div className="rounded-[0.8vw] border border-line bg-white/70 p-[2vw] flex flex-col">
          <div className="flex flex-col items-start gap-[1.6vh]"><span className="font-mono text-[1.5vw] tracking-[0.1em] text-primary border border-primary rounded-full px-[0.8vw] py-[0.3vh] self-start">EVALUATION</span><h3 className="font-display text-[2.6vw] font-semibold text-navy">Sales</h3></div>
          <p className="mt-[2.4vh] font-body text-[1.8vw] leading-snug text-body">Bring stakeholder history, existing commitments, and service experience into the next account conversation while your CRM keeps its record.</p>
        </div>
        <div className="rounded-[0.8vw] border border-line bg-white/70 p-[2vw] flex flex-col">
          <div className="flex flex-col items-start gap-[1.6vh]"><span className="font-mono text-[1.5vw] tracking-[0.1em] text-primary border border-primary rounded-full px-[0.8vw] py-[0.3vh] self-start">EVALUATION</span><h3 className="font-display text-[2.6vw] font-semibold text-navy">Finance</h3></div>
          <p className="mt-[2.4vh] font-body text-[1.8vw] leading-snug text-body">Review invoices, contractual commitments, and related account work together while financial and contract systems retain their authoritative records.</p>
        </div>
        <div className="rounded-[0.8vw] border border-line bg-white/70 p-[2vw] flex flex-col">
          <div className="flex flex-col items-start gap-[1.6vh]"><span className="font-mono text-[1.5vw] tracking-[0.1em] text-primary border border-primary rounded-full px-[0.8vw] py-[0.3vh] self-start">EVALUATION</span><h3 className="font-display text-[2.6vw] font-semibold text-navy">Operations</h3></div>
          <p className="mt-[2.4vh] font-body text-[1.8vw] leading-snug text-body">Keep decisions, evidence, dependencies, and ownership together across multi-team handoffs without replacing existing operational tools.</p>
        </div>
      </div>
      <div className="mt-[3vh] rounded-[0.6vw] bg-navy px-[2vw] py-[2vh]"><p className="font-body text-[1.8vw] font-medium text-ice">Source systems stay authoritative. Authority stays with people. Context stays with the work.</p></div>
    </div>
  );
}
