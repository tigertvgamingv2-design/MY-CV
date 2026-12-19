import { useEffect, useRef, useState } from 'react';
import { useApp, useScrollLock } from '../context.jsx';
import { createHub } from './hub.js';

const START = { step: 0, text: 'Order anything you like on the kiosk. Try adding an allergy before you place it.' };

/** Full-screen demo: the real self-order kiosk next to the real kitchen screen, sharing live orders. */
export default function LiveDemo() {
  const { closeDemo } = useApp();
  const dialogRef = useRef(null);
  const kitchenRef = useRef(null);
  const [run, setRun] = useState(0); // goes up on "Start again", which reloads both screens
  const [status, setStatus] = useState(START);
  const [view, setView] = useState('kiosk'); // small screens show one at a time
  const [unseen, setUnseen] = useState(false);
  useScrollLock(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const onChange = (method, body, ticket) => {
    if (method === 'PUT' && ticket?.srv === 'Kiosk') {
      const items = Object.values(ticket.items);
      const food = items.some((x) => x.s === 'boh');
      // Show the station that has the new order.
      kitchenRef.current?.contentDocument?.querySelector(`#tabs [data-st="${food ? 'boh' : 'foh'}"]`)?.click();
      setUnseen(true);
      setStatus({
        step: 1,
        text: `Order ${ticket.num} is on the ${food ? 'kitchen' : 'drinks'} screen${ticket.allergies?.length ? ', with the allergy warning' : ''}. Press its green Bump button when it's made.`,
      });
    } else if (method === 'PATCH' && body.complete) {
      setStatus({ step: 3, text: `Order ${ticket.num} is delivered. That's the whole journey, from customer to table.` });
    } else if (method === 'PATCH' && (body.ts?.boh || body.ts?.foh)) {
      const tab = body.ts.boh ? 'Food run' : 'Drinks run';
      setStatus({ step: 2, text: `Order ${ticket.num} is ready. Open the ${tab} tab to see what the runner sees.` });
    }
  };

  // The stand-in server has to exist before the two pages load.
  const hubRun = useRef(-1);
  const latest = useRef(onChange);
  latest.current = onChange;
  if (hubRun.current !== run) {
    hubRun.current = run;
    localStorage.removeItem('demo-kitchen');
    window.__cafeDemo = createHub((...args) => latest.current(...args));
  }

  const restart = () => {
    setRun((n) => n + 1);
    setStatus(START);
    setView('kiosk');
    setUnseen(false);
  };
  const show = (v) => {
    setView(v);
    if (v === 'kitchen') setUnseen(false);
  };

  return (
    <dialog className="demo" ref={dialogRef} aria-labelledby="demo-title" onCancel={(e) => { e.preventDefault(); closeDemo(); }}>
      <header className="demo__bar">
        <div className="demo__title">
          <h2 id="demo-title">Café kitchen display</h2>
          <p className="muted small">Live demo of the real app, with a made-up menu. Nothing is saved or sent.</p>
        </div>
        <button className="btn btn--ghost btn--small" onClick={restart}>Start again</button>
        <button className="icon-btn" onClick={closeDemo} aria-label="Close the demo">✕</button>
      </header>

      <div className="demo__status">
        <ol className="demo__steps" aria-hidden="true">
          {['Order', 'Make', 'Deliver'].map((s, i) => (
            <li key={s} className={i < status.step ? 'done' : i === status.step ? 'now' : ''}>{s}</li>
          ))}
        </ol>
        <p aria-live="polite">{status.text}</p>
      </div>

      <div className="demo__switch" role="group" aria-label="Choose a screen">
        <button className="chip chip--btn" aria-pressed={view === 'kiosk'} onClick={() => show('kiosk')}>Kiosk</button>
        <button className="chip chip--btn" aria-pressed={view === 'kitchen'} onClick={() => show('kitchen')}>
          Kitchen{unseen && view !== 'kitchen' && <span className="demo__new">New order</span>}
        </button>
      </div>

      <div className="demo__screens" data-view={view} key={run}>
        <Screen name="kiosk" label="Customer kiosk" src="/demo/order.html" width={740} />
        <Screen name="kitchen" label="Kitchen screen" src="/demo/kitchen.html" width={1180} frameRef={kitchenRef} />
      </div>
    </dialog>
  );
}

/** Shows a page at the width of the device it was designed for, scaled to fit the space. */
function Screen({ name, label, src, width, frameRef }) {
  const boxRef = useRef(null);
  const [box, setBox] = useState(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, []);

  // On a phone, go no smaller than about half size so the buttons stay easy to tap.
  const w = box && Math.min(width, Math.max(box.w / 0.55, 560));
  const scale = box && box.w / w;
  return (
    <section className={`demo__screen demo__screen--${name}`}>
      <h3>{label}</h3>
      <div className="demo__frame" ref={boxRef}>
        {box && <iframe ref={frameRef} title={label} src={src} style={{ width: w, height: box.h / scale, transform: `scale(${scale})` }} />}
      </div>
    </section>
  );
}
