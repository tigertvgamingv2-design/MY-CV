// Loaded first by the demo copies of the kiosk and kitchen pages. Sends their server requests and
// live updates to the stand-in server on the CV page around them (client/src/demo/hub.js).
(() => {
  const hub = window.parent !== window && window.parent.__cafeDemo;
  if (!hub) { location.replace('/#demo'); return; } // opened on its own: go to the full demo

  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, options = {}) => {
    const path = String(url);
    if (!path.startsWith('api/')) return realFetch(url, options);
    const { status, body } = hub.request(options.method || 'GET', path, options.body ? JSON.parse(options.body) : undefined);
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };

  window.EventSource = class {
    constructor() {
      this.readyState = 0;
      this.handlers = {};
      setTimeout(() => {
        if (this.readyState === 2) return;
        this.readyState = 1;
        this.onopen?.();
        this.stop = hub.subscribe((event, data) => setTimeout(() => {
          if (this.readyState === 1) (this.handlers[event] || []).forEach((fn) => fn({ data: JSON.stringify(data) }));
        }));
      });
      window.addEventListener('pagehide', () => this.close());
    }
    addEventListener(event, fn) { (this.handlers[event] ||= []).push(fn); }
    close() { this.readyState = 2; this.stop?.(); }
  };
})();
