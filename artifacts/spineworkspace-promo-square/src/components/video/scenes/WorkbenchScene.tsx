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
      <div className="absolute disp" style={{ left: '8%', right: '8%', top: '6%', fontSize: '7.4vmin', fontWeight: 600, lineHeight: 1.02 }}>
        <Rise delay={0.2}>The Twin prepares.</Rise><Rise delay={0.45} style={{ color: C.blue }}>People decide.</Rise>
      </div>
      <motion.div className="card absolute" initial={{ opacity: 0, y: 140, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.2, duration: 1, ease }}
        style={{ left: '10%', right: '10%', top: '24%', height: '59%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: C.ink, color: C.ice, padding: '1.5vmin 2.4vmin', display: 'flex', alignItems: 'center', gap: '1.8vmin' }}>
          <span className="mono" style={{ fontSize: '1.74vmin', fontWeight: 600 }}>WORKBENCH</span>
          {['Accounts', 'Approvals'].map((n, i) => (
            <span key={n} style={{ fontSize: '1.74vmin', padding: '0.55vmin 1.2vmin', borderRadius: 8, background: i === 0 ? C.blue : 'transparent', opacity: i === 0 ? 1 : 0.6 }}>{n}</span>
          ))}
        </div>
        <div style={{ padding: '2vmin 2.4vmin' }}>
          <div className="mono" style={{ fontSize: '1.49vmin', color: C.muted }}>ACCOUNT · ILLUSTRATIVE</div>
          <div style={{ fontSize: '3.1vmin', fontWeight: 600, margin: '0.4vmin 0 1.4vmin' }}>Harbor Freight Lines</div>
          {[['Renewal risk flagged', C.warn], ['Escalation #2 resolved', C.ok]].map(([t, c], i) => (
            <motion.div key={t} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.2, ease }}
              style={{ display: 'flex', gap: '1.4vmin', alignItems: 'center', padding: '1.2vmin 1.4vmin', background: C.surf, borderRadius: 12, marginBottom: '0.9vmin', fontSize: '2.3vmin' }}>
              <span style={{ width: '1.2vmin', height: '1.2vmin', borderRadius: 99, background: c }} />{t}
            </motion.div>
          ))}
        </div>
        <div style={{ flex: 1, borderTop: `1px solid ${C.border}`, padding: '2vmin 2.4vmin', background: '#F9FCFF', position: 'relative' }}>
          <div className="mono" style={{ fontSize: '1.74vmin', color: C.cyan, fontWeight: 600 }}>TWIN · DRAFT</div>
          <div style={{ fontSize: '2.5vmin', lineHeight: 1.35, marginTop: '1vmin' }}>{DRAFT.slice(0, chars)}<span style={{ color: C.blue }}>▍</span></div>
          <div className="mono" style={{ fontSize: '1.6vmin', color: C.muted, marginTop: '1vmin' }}>awaiting human decision</div>
          <motion.div initial={{ opacity: 0, scale: 1.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} transition={{ delay: 3.7, type: 'spring', stiffness: 260, damping: 16 }}
            style={{ position: 'absolute', right: '2.2vmin', bottom: '2vmin', border: `4px solid ${C.ok}`, color: C.ok, borderRadius: 14, padding: '1.1vmin 2vmin', background: '#fff' }}>
            <div className="mono" style={{ fontSize: '2.7vmin', fontWeight: 600 }}>APPROVED</div>
            <div style={{ fontSize: '1.7vmin' }}>by Priya Raman · Account lead</div>
          </motion.div>
        </div>
      </motion.div>
    </Shell>
  );
}
