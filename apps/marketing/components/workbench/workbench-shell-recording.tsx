import mediaStyles from "./responsive-media.module.css";

export function WorkbenchShellRecording() {
  return (
    <div id="workbench-recording" aria-labelledby="workbench-recording-title" className="scroll-mt-24">
        <h3 id="workbench-recording-title" className="text-xl font-semibold text-[var(--iw-text-primary)] sm:text-2xl">Inside the Workbench shell.</h3>
        <p className="mt-3 max-w-[870px] text-sm leading-7 text-[var(--iw-text-secondary)]">Watch the shared navigation, operating view and work-view search respond in a recording of the actual Workbench application.</p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--iw-border-accent)] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E7F4] px-5 py-3 text-xs font-semibold text-[var(--iw-text-primary)]">
            <span>Workbench shell · FounderOps</span>
            <span className="rounded-full border border-[var(--iw-border-accent)] bg-[#E8F4FF] px-3 py-1 text-[var(--iw-primary)]">Live Workbench Views</span>
          </div>
          <div className={`${mediaStyles.frame} bg-[#F7FAFD]`}>
            <video controls playsInline preload="none" width={1440} height={900} poster="/images/workbench/founderops/cockpit-20261014.webp" aria-label="Recorded Workbench shell walkthrough" aria-describedby="workbench-recording-provenance" className={`${mediaStyles.media} bg-white`}>
              <source src="/videos/workbench/workbench-shell-20261014.mp4" type="video/mp4" />
              <track kind="captions" src="/videos/workbench/workbench-shell-20261014.vtt" srcLang="en" label="English scene descriptions" default />
              <a href="/videos/workbench/workbench-shell-20261014.mp4">Download the Workbench shell recording</a>
            </video>
          </div>
        </div>
        <p id="workbench-recording-provenance" className="mt-4 max-w-[1080px] text-xs leading-6 text-[#5E738B]">Recorded October 14 from the actual local Workbench using existing QA fixtures. The recording shows real interface interactions. Figures, workflow states and the host-status badge are fixture content; they do not establish live customer telemetry, verified host access or completed provider execution.</p>
        <details className="mt-3 text-xs leading-6 text-[var(--iw-text-secondary)]">
          <summary className="w-fit cursor-pointer rounded-sm font-semibold text-[var(--iw-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]">Read the walkthrough transcript</summary>
          <p className="mt-3 max-w-[950px]">The FounderOps view sits inside the shared Workbench navigation. Sales &amp; Pipeline collapses and expands to show fixture opportunities and contacts. Marketing &amp; Campaigns opens its fixture rows. Operations opens workflow and task rows. Work-view search opens and is dismissed. No consequential action or external provider operation is performed.</p>
        </details>
    </div>
  );
}
