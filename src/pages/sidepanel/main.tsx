import React from 'react';
import { createRoot } from 'react-dom/client';
import '../popup/styles.css';
import { Popup } from '../popup/popup';
import { DiceRoller } from '../../components/DiceRoller';
import ReactDOM from 'react-dom';

function App() {
  const [showPopout, setShowPopout] = React.useState(false);
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const mql = window.matchMedia('(max-width: 820px)');
    const handler = () => setNarrow(mql.matches);
    handler();
    mql.addEventListener?.('change', handler);
    return () => mql.removeEventListener?.('change', handler);
  }, []);
  return (
    <div className="app" style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1fr 320px', gap: 8, width: '100%', height: '100vh', padding: 8, boxSizing: 'border-box' }}>
      <div style={{ minWidth: 0, height: '100%', overflow: 'auto' }}>
        <Popup />
      </div>
  <div style={{ borderLeft: narrow ? 'none' : '1px solid rgba(41,182,246,0.25)', paddingLeft: narrow ? 0 : 8, overflow: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0 }}>Dice Roller</h3>
          <button className="pill" onClick={() => setShowPopout(true)} title="Pop out dice roller">Pop out</button>
        </div>
        <div style={{ marginTop: 8 }}>
          <DiceRoller />
        </div>
      </div>
      {showPopout && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={(e) => { if (e.currentTarget === e.target) setShowPopout(false); }}>
          <div className="modal" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <div className="modal-title">Dice Roller</div>
              <button className="close-btn" onClick={() => setShowPopout(false)} aria-label="Close">×</button>
            </div>
            <div className="modal-body" style={{ padding: 12 }}>
              <DiceRoller />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
