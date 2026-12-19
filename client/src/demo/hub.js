import { MENU, startingOrders } from './menu.js';

/**
 * Stands in for the kitchen display's Node server, inside the visitor's own browser.
 * The kiosk and kitchen pages (in iframes) talk to it through public/demo/shim.js, using the same
 * requests and live events as the real server. Nothing leaves the page, and every visitor gets their own.
 */
export function createHub(onChange) {
  const tickets = Object.fromEntries(startingOrders().map((t) => [t.id, t]));
  const out = {};
  const listeners = new Set();
  let number = 1002;

  const copy = (v) => JSON.parse(JSON.stringify(v));
  const emit = (event, data) => listeners.forEach((fn) => fn(event, copy(data)));

  // Like the real server: staff screens never receive prices.
  const forStaff = ({ total, unpriced, pay, ...t }) => ({
    ...t,
    items: Object.fromEntries(Object.entries(t.items).map(([id, { price, ...x }]) => [id, x])),
  });
  const state = () => ({ tickets: Object.fromEntries(Object.entries(tickets).map(([id, t]) => [id, forStaff(t)])), out });

  return {
    request(method, path, body) {
      const ok = (data = { ok: true }) => ({ status: 200, body: copy(data) });
      const missing = { status: 404, body: { code: 'not_found', message: 'Not part of the demo' } };

      if (method === 'GET' && path === 'api/state') return ok(state());
      if (method === 'GET' && path === 'api/menu') return ok(MENU);
      if (method === 'GET' && path === 'api/info') return ok({ addresses: [], port: 0 });
      if (method === 'POST' && path === 'api/order-number') return ok({ number: ++number });

      const [, kind, id] = path.match(/^api\/(tickets|out)\/([\w.-]{1,60})$/) || [];
      if (!kind) return missing;
      const store = kind === 'tickets' ? tickets : out;
      if (method === 'PUT') store[id] = copy(body);
      else if (method === 'PATCH' && store[id]) merge(store[id], copy(body));
      else if (method === 'DELETE') delete store[id];
      else return missing;

      const data = store[id] ? (kind === 'tickets' ? forStaff(store[id]) : store[id]) : null;
      emit(kind === 'tickets' ? 'ticket' : 'out', { id, data });
      if (kind === 'tickets') onChange?.(method, copy(body ?? null), data);
      return ok();
    },
    subscribe(fn) {
      listeners.add(fn);
      fn('state', copy(state()));
      return () => listeners.delete(fn);
    },
  };
}

// The same rule as the real server: objects merge, everything else replaces.
function merge(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (k === '__proto__') continue;
    if (isObject(v) && isObject(a[k])) merge(a[k], v);
    else a[k] = v;
  }
}
const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
