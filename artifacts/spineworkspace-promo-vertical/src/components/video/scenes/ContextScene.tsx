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
      <div className="absolute" style={{ left: '8%', right: '8%', top: '8%' }}>
        <Eyebrow delay={0.2}>Fabric</Eyebrow>
        <div className="disp" style={{ fontSize: '9.5vw', fontWeight: 600, lineHeight: 1.02, marginTop: '2.5vw' }}>
          <Rise delay={0.35}>One shared context.</Rise>
          <Rise delay={0.55} style={{ color: C.blue }}>Built from what</Rise><Rise delay={0.7} style={{ color: C.blue }}>you already own.</Rise>
        </div>
      </div>
      <motion.div className="card absolute" initial={{ opacity: 0, y: 120, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.3, duration: 0.9, ease }}
        style={{ left: '6%', right: '6%', top: '36%', padding: '4vw', boxSizing: 'border-box' }}>
        <div className="mono" style={{ fontSize: '2.4vw', color: C.muted }}>ILLUSTRATIVE EXAMPLE · FICTIONAL ACCOUNT</div>
        <div style={{ fontSize: '5vw', fontWeight: 600, margin: '1.2vw 0 2.4vw' }}>Harbor Freight Lines — renewal</div>
        {ROWS.map((r, i) => (
          <motion.div key={r.k} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 + i * 0.5, duration: 0.6, ease }}
            style={{ display: 'flex', alignItems: 'center', gap: '3vw', padding: '2vw 0', borderTop: `1px solid ${C.border}` }}>
            <span style={{ width: '1vw', height: '6.5vw', background: r.c, borderRadius: 4 }} />
            <div>
              <div className="mono" style={{ fontSize: '2.5vw', color: C.muted }}>{r.k.toUpperCase()}</div>
              <div style={{ fontSize: '4vw', marginTop: '0.4vw' }}>{r.v}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </Shell>
  );
}
