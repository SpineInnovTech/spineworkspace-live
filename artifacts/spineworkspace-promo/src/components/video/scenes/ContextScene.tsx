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
      <div className="absolute" style={{ left: '6%', top: '28%', width: '36%' }}>
        <Eyebrow delay={0.2}>Fabric</Eyebrow>
        <div className="disp" style={{ fontSize: '4.2vw', fontWeight: 600, lineHeight: 1.05, marginTop: '1.6vw' }}>
          <Rise delay={0.35}>One shared context.</Rise>
          <Rise delay={0.55} style={{ color: C.blue }}>Built from what you already own.</Rise>
        </div>
      </div>
      <motion.div className="card absolute" initial={{ opacity: 0, y: 60, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.3, duration: 0.9, ease }}
        style={{ left: '48%', top: '12%', width: '45%', padding: '2vw', boxSizing: 'border-box' }}>
        <div className="mono" style={{ fontSize: '0.85vw', color: C.muted }}>ILLUSTRATIVE EXAMPLE · FICTIONAL ACCOUNT</div>
        <div style={{ fontSize: '2vw', fontWeight: 600, margin: '0.6vw 0 1.4vw' }}>Harbor Freight Lines — renewal</div>
        {ROWS.map((r, i) => (
          <motion.div key={r.k} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 + i * 0.5, duration: 0.6, ease }}
            style={{ display: 'flex', alignItems: 'center', gap: '1.2vw', padding: '0.95vw 0', borderTop: `1px solid ${C.border}` }}>
            <span style={{ width: '0.4vw', height: '2.2vw', background: r.c, borderRadius: 4 }} />
            <span className="mono" style={{ fontSize: '1vw', color: C.muted, width: '8vw' }}>{r.k.toUpperCase()}</span>
            <span style={{ fontSize: '1.45vw' }}>{r.v}</span>
          </motion.div>
        ))}
      </motion.div>
    </Shell>
  );
}
