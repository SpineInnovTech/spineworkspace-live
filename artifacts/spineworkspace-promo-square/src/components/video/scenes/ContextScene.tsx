import { motion } from 'framer-motion';
import { C, Eyebrow, Rise, Shell, ease } from './common';

const ROWS = [
  { k: 'Records', v: 'Renewal opportunity · CRM', c: C.blue },
  { k: 'Evidence', v: '3 open escalations · Support', c: C.warn },
  { k: 'Goals', v: 'Renew before Q3 close', c: C.cyan },
  { k: 'Decisions', v: 'Exec sponsor review agreed', c: C.ink },
  { k: 'Outcomes', v: 'Escalation #2 verified resolved', c: C.ok },
];

export function ContextScene() {
  return (
    <Shell>
      <div className="absolute" style={{ left: '7%', width: '40%', top: '46%', transform: 'translateY(-50%)' }}>
        <Eyebrow delay={0.2}>Fabric</Eyebrow>
        <div className="disp" style={{ fontSize: '6.8vmin', fontWeight: 600, lineHeight: 1.04, marginTop: '2.4vmin' }}>
          <Rise delay={0.35}>One shared</Rise><Rise delay={0.45}>context.</Rise>
          <Rise delay={0.6} style={{ color: C.blue }}>Built from</Rise><Rise delay={0.7} style={{ color: C.blue }}>what you</Rise><Rise delay={0.8} style={{ color: C.blue }}>already own.</Rise>
        </div>
      </div>
      <motion.div className="card absolute" initial={{ opacity: 0, y: 120, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.3, duration: 0.9, ease }}
        style={{ left: '50%', right: '7%', top: '10%', padding: '3vmin', boxSizing: 'border-box' }}>
        <div className="mono" style={{ fontSize: '1.7vmin', color: C.muted }}>ILLUSTRATIVE EXAMPLE · FICTIONAL ACCOUNT</div>
        <div style={{ fontSize: '3.2vmin', fontWeight: 600, margin: '0.8vmin 0 1.6vmin' }}>Harbor Freight Lines — renewal</div>
        {ROWS.map((r, i) => (
          <motion.div key={r.k} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 + i * 0.5, duration: 0.6, ease }}
            style={{ display: 'flex', alignItems: 'center', gap: '2vmin', padding: '1.4vmin 0', borderTop: `1px solid ${C.border}` }}>
            <span style={{ width: '0.8vmin', height: '5.2vmin', background: r.c, borderRadius: 4 }} />
            <div>
              <div className="mono" style={{ fontSize: '1.8vmin', color: C.muted }}>{r.k.toUpperCase()}</div>
              <div style={{ fontSize: '2.6vmin', marginTop: '0.3vmin' }}>{r.v}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </Shell>
  );
}
