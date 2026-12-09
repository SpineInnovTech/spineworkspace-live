import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSceneTimer } from '@/lib/video';
import { C, Rise, Shell, ease } from './common';

const DRAFT = 'Prepared next step: schedule exec review with Harbor Freight, attach escalation summary.';

export function WorkbenchScene() {
  const [chars, setChars] = useState(0);
  useSceneTimer(Array.from({ length: 30 }, (_, i) => ({ time: 1400 + i * 55, callback: () => setChars(Math.round(((i + 1) / 30) * DRAFT.length)) })));
  return (
    <Shell>
      <div className="absolute disp" style={{ left: '6%', top: '7%', fontSize: '3.6vw', fontWeight: 600, display: 'flex', gap: '1.2vw' }}>
        <Rise delay={0.2}>The Twin prepares.</Rise><Rise delay={0.45} style={{ color: C.blue }}>People decide.</Rise>
      </div>
      <motion.div className="card absolute" initial={{ opacity: 0, y: 80, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.2, duration: 1, ease }}
        style={{ left: '6%', top: '22%', width: '88%', height: '68%', display: 'grid', gridTemplateColumns: '14% 1fr 34%', overflow: 'hidden' }}>
        <div style={{ background: C.ink, padding: '1.6vw', color: C.ice }}>
          <div className="mono" style={{ fontSize: '1vw', fontWeight: 600, marginBottom: '2vw' }}>WORKBENCH</div>
          {['Today', 'Accounts', 'Approvals', 'Outcomes'].map((n, i) => (
            <div key={n} style={{ fontSize: '1.1vw', padding: '0.7vw 0.8vw', borderRadius: 6, marginBottom: '0.4vw', background: i === 1 ? C.blue : 'transparent', opacity: i === 1 ? 1 : 0.6 }}>{n}</div>
          ))}
        </div>
        <div style={{ padding: '2vw' }}>
          <div className="mono" style={{ fontSize: '0.85vw', color: C.muted }}>ACCOUNT · ILLUSTRATIVE</div>
          <div style={{ fontSize: '1.9vw', fontWeight: 600, margin: '0.4vw 0 1.6vw' }}>Harbor Freight Lines</div>
          {[['Renewal risk flagged', C.warn], ['Escalation #2 resolved', C.ok], ['Sponsor meeting pending', C.blue]].map(([t, c], i) => (
            <motion.div key={t} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.2, ease }}
              style={{ display: 'flex', gap: '1vw', alignItems: 'center', padding: '1vw', background: C.surf, borderRadius: 8, marginBottom: '0.8vw', fontSize: '1.3vw' }}>
              <span style={{ width: '0.8vw', height: '0.8vw', borderRadius: 99, background: c }} />{t}
            </motion.div>
          ))}
        </div>
        <div style={{ borderLeft: `1px solid ${C.border}`, padding: '2vw', background: '#F9FCFF', position: 'relative' }}>
          <div className="mono" style={{ fontSize: '1vw', color: C.cyan, fontWeight: 600 }}>TWIN · DRAFT</div>
          <div style={{ fontSize: '1.45vw', lineHeight: 1.4, marginTop: '1vw', minHeight: '9vw' }}>{DRAFT.slice(0, chars)}<span style={{ color: C.blue }}>▍</span></div>
          <div className="mono" style={{ fontSize: '0.9vw', color: C.muted, marginTop: '1vw' }}>awaiting human decision</div>
          <motion.div initial={{ opacity: 0, scale: 1.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} transition={{ delay: 3.7, type: 'spring', stiffness: 260, damping: 16 }}
            style={{ position: 'absolute', left: '2vw', bottom: '2vw', border: `3px solid ${C.ok}`, color: C.ok, borderRadius: 10, padding: '0.8vw 1.4vw', background: '#fff' }}>
            <div className="mono" style={{ fontSize: '1.4vw', fontWeight: 600 }}>APPROVED</div>
            <div style={{ fontSize: '1vw' }}>by Priya Raman · Account lead</div>
          </motion.div>
        </div>
      </motion.div>
    </Shell>
  );
}
