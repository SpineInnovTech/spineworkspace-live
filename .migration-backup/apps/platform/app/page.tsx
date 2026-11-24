import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  CircleDot,
  Fingerprint,
  GitBranch,
  Network,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { LogoMark } from "@spineworkspace/design-system";
import styles from "./page.module.css";

const pageTitle = "SpineWorkspace Platform — One shared workspace for people and AI";
const pageDescription =
  "SpineWorkspace is the shared governance and context layer for people and AI across connected business tools, with One Auth and the central Gateway in control.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: pageDescription,
  },
};

const connections = [
  { name: "CRM records", icon: Boxes, className: styles.crm },
  { name: "Email & calendar", icon: CircleDot, className: styles.email },
  { name: "Team files", icon: Network, className: styles.files },
  { name: "Data & workflows", icon: GitBranch, className: styles.data },
];

export default function PublicPlatformPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="SpineWorkspace home">
          <LogoMark src={`${process.env.NEXT_BASE_PATH || ""}/logo-primary.svg`} size="sm" aria-label="SpineWorkspace" />
          <span>SpineWorkspace</span>
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          <a href="#platform">Platform</a>
          <a href="#principles">Principles</a>
          <a href="#connections">Connections</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className={styles.headerActions}>
          <Link className={styles.signIn} href="/overview">Sign in</Link>
          <Link className={styles.headerCta} href="/overview">
            Open platform <ArrowUpRight size={14} strokeWidth={1.8} />
          </Link>
        </div>
      </header>

      <section className={styles.hero} id="platform">
        <div className={styles.heroCopy}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            A shared foundation for work
          </div>
          <h1>
            One shared
            <br />
            workspace for
            <br />
            <span>humans and AI.</span>
          </h1>
          <p className={styles.heroLead}>
            Bring your business context, connected tools, and AI together. Keep
            your existing systems. Stay in control of every action.
          </p>
          <div className={styles.heroActions}>
            <Link href="/overview" className={styles.primaryButton}>
              Explore the platform <ArrowRight size={16} />
            </Link>
            <a className={styles.textButton} href="#how-it-works">
              See how it works <ArrowDownRight size={15} />
            </a>
          </div>
          <p className={styles.heroNote}>
            <ShieldCheck size={14} />
            Your systems stay authoritative. Your context stays yours.
          </p>
        </div>

        <div className={styles.diagram} aria-label="A shared workspace connects people, AI, and business tools through a governed Gateway">
          <div className={styles.diagramLabel}>ONE SHARED WORKSPACE</div>
          <div className={styles.diagramMeta}>CONTEXT · ACCESS · ACTION</div>
          <svg className={styles.connectionsSvg} viewBox="0 0 620 470" aria-hidden="true">
            <circle cx="310" cy="232" r="167" className={styles.orbitOuter} />
            <circle cx="310" cy="232" r="119" className={styles.orbitInner} />
            <path d="M310 232 113 91M310 232 97 219M310 232 144 357M310 232 482 106M310 232 519 223M310 232 480 358" className={styles.connectorLine} />
            <path d="M310 232 113 91M310 232 97 219M310 232 144 357M310 232 482 106M310 232 519 223M310 232 480 358" className={styles.connectorDash} />
            <circle cx="310" cy="232" r="4" className={styles.orbitPoint} />
            <circle cx="113" cy="91" r="3" className={styles.orbitPoint} />
            <circle cx="519" cy="223" r="3" className={styles.orbitPoint} />
          </svg>
          <div className={`${styles.toolNode} ${styles.crm}`}><Boxes size={15} /><span>CRM records</span></div>
          <div className={`${styles.toolNode} ${styles.email}`}><CircleDot size={15} /><span>Email &amp; calendar</span></div>
          <div className={`${styles.toolNode} ${styles.files}`}><Network size={15} /><span>Team files</span></div>
          <div className={`${styles.toolNode} ${styles.data}`}><GitBranch size={15} /><span>Data &amp; workflows</span></div>
          <div className={`${styles.toolNode} ${styles.people}`}><Fingerprint size={15} /><span>People</span></div>
          <div className={`${styles.toolNode} ${styles.ai}`}><Sparkles size={15} /><span>AI assistants</span></div>
          <div className={styles.gateway}>
            <div className={styles.gatewayMark}><Waypoints size={23} strokeWidth={1.6} /></div>
            <span className={styles.gatewayName}>Gateway</span>
            <span className={styles.gatewayCaption}>One trusted route</span>
          </div>
          <div className={styles.diagramFoot}><span>ONE AUTH</span><i /> <span>GOVERNED ACCESS</span><i /> <span>CONNECTED TOOLS</span></div>
        </div>

        <div className={styles.heroFooter}>
          <span>Made for work that already has a home.</span>
          <span>One context layer. Clear boundaries.</span>
        </div>
      </section>

      <section className={styles.intro} id="how-it-works">
        <div className={styles.sectionKicker}><span>01</span> A better way to connect the work</div>
        <div className={styles.introGrid}>
          <h2>Not another place<br />to do your work.</h2>
          <div className={styles.introText}>
            <p>
              SpineWorkspace gives people and AI a shared understanding of the
              work—without asking you to replace the tools that run it.
            </p>
            <p>
              It brings context and governed capabilities together, then routes
              every interaction through the systems already trusted to own it.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.flowSection}>
        <div className={styles.flowHeading}>
          <div className={styles.sectionKicker}><span>02</span> One clear path through work</div>
          <p>Shared context makes coordination easier.<br />Authority stays exactly where it belongs.</p>
        </div>
        <div className={styles.flow}>
          <article className={styles.flowStep}>
            <div className={styles.stepIcon}><Fingerprint size={20} /></div>
            <span className={styles.stepIndex}>01 / IDENTITY</span>
            <h3>One Auth</h3>
            <p>People arrive with the identity and access they already use.</p>
          </article>
          <div className={styles.flowArrow}><ArrowRight size={17} /></div>
          <article className={styles.flowStep}>
            <div className={styles.stepIcon}><Waypoints size={20} /></div>
            <span className={styles.stepIndex}>02 / GOVERNANCE</span>
            <h3>Central Gateway</h3>
            <p>Every capability and request follows the same trusted route.</p>
          </article>
          <div className={styles.flowArrow}><ArrowRight size={17} /></div>
          <article className={styles.flowStep}>
            <div className={styles.stepIcon}><Sparkles size={20} /></div>
            <span className={styles.stepIndex}>03 / COORDINATION</span>
            <h3>People + AI</h3>
            <p>Work together with context, boundaries, and a clear record.</p>
          </article>
          <div className={styles.flowArrow}><ArrowRight size={17} /></div>
          <article className={styles.flowStep}>
            <div className={styles.stepIcon}><Network size={20} /></div>
            <span className={styles.stepIndex}>04 / EXECUTION</span>
            <h3>Your systems</h3>
            <p>Connected tools remain authoritative for their own data.</p>
          </article>
        </div>
      </section>

      <section className={styles.principles} id="principles">
        <div className={styles.principlesIntro}>
          <div className={styles.sectionKicker}><span>03</span> A few things stay true</div>
          <h2>Capable by design.<br /><em>Careful by default.</em></h2>
          <p>Useful coordination should make the shape of trust more visible, not less.</p>
        </div>
        <div className={styles.principlesList}>
          <article className={styles.principle}>
            <span className={styles.principleNumber}>A</span>
            <div><h3>One Auth. One Access.</h3><p>Identity and access remain anchored to the central authority.</p></div>
            <Check size={17} />
          </article>
          <article className={styles.principle}>
            <span className={styles.principleNumber}>B</span>
            <div><h3>The Gateway stays in charge.</h3><p>Requests use a governed route, with policy and provenance intact.</p></div>
            <Check size={17} />
          </article>
          <article className={styles.principle}>
            <span className={styles.principleNumber}>C</span>
            <div><h3>Your tools keep their authority.</h3><p>Connected systems remain the source of truth for the work they own.</p></div>
            <Check size={17} />
          </article>
          <article className={styles.principle}>
            <span className={styles.principleNumber}>D</span>
            <div><h3>People stay in the loop.</h3><p>Shared context helps teams decide what should happen next.</p></div>
            <Check size={17} />
          </article>
        </div>
      </section>

      <section className={styles.connectionsSection} id="connections">
        <div className={styles.connectionsHeader}>
          <div>
            <div className={styles.sectionKicker}><span>04</span> Your work, connected</div>
            <h2>Keep what works.<br /><em>Connect what matters.</em></h2>
          </div>
          <p>Bring your existing business tools into a shared, governed workspace. No parallel universe required.</p>
        </div>
        <div className={styles.connectionsGrid}>
          {connections.map(({ name, icon: Icon }) => (
            <div className={styles.connectionItem} key={name}>
              <span className={styles.connectionIcon}><Icon size={17} strokeWidth={1.7} /></span>
              <span>{name}</span>
              <span className={styles.connectionStatus}>Connected by design</span>
            </div>
          ))}
          <div className={`${styles.connectionItem} ${styles.contextItem}`}>
            <span className={styles.connectionIcon}><Sparkles size={17} strokeWidth={1.7} /></span>
            <span>People &amp; AI context</span>
            <span className={styles.connectionStatus}>Shared, with boundaries</span>
          </div>
        </div>
      </section>

      <section className={styles.finalCta}>
        <div className={styles.ctaOrb} aria-hidden="true"><span /><span /><span /></div>
        <div className={styles.ctaCopy}>
          <div className={styles.sectionKicker}><span>SPINEWORKSPACE PLATFORM</span></div>
          <h2>Make the whole<br />workspace work together.</h2>
          <p>One shared context layer for the tools, people, and AI already moving your business forward.</p>
          <Link href="/overview" className={styles.primaryButton}>
            Explore the platform <ArrowRight size={16} />
          </Link>
        </div>
        <div className={styles.ctaAside}>
          <span className={styles.ctaAsideLabel}>THE PROMISE</span>
          <p>More connected.<br />Never less in control.</p>
          <ShieldCheck size={19} />
        </div>
      </section>

      <footer className={styles.footer}>
        <Link className={styles.footerBrand} href="/" aria-label="SpineWorkspace home">
          <LogoMark src={`${process.env.NEXT_BASE_PATH || ""}/logo-primary.svg`} size="sm" aria-label="SpineWorkspace" />
          <span>SpineWorkspace</span>
        </Link>
        <span className={styles.footerNote}>A shared governance and context layer for work.</span>
        <div className={styles.footerLinks}>
          <a href="#platform">Platform</a>
          <a href="#principles">Principles</a>
          <Link href="/overview">Platform sign in <ArrowUpRight size={13} /></Link>
        </div>
        <span className={styles.copyright}>© SpineWorkspace</span>
      </footer>
    </main>
  );
}
