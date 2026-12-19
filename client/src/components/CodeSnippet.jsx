import { useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-dark.css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-java';

const CODE_SNIPPETS = [
  {
    title: 'Real-time Order Sync (Café Kitchen Display)',
    language: 'javascript',
    code: `// Sync orders across all kitchen screens in real-time
const orders = new Map();

io.on('connection', (socket) => {
  socket.on('order:new', (order) => {
    orders.set(order.id, order);
    io.emit('orders:update', Array.from(orders.values()));
  });

  socket.on('order:complete', (orderId) => {
    orders.delete(orderId);
    io.emit('orders:update', Array.from(orders.values()));
  });
});`,
    explanation: 'Uses Socket.io to push live order updates to all connected screens, keeping kitchen and bar in sync without polling.'
  },
  {
    title: 'Modular Plugin Architecture (Shard)',
    language: 'java',
    code: `// Load and reload plugins without restarting
public void reloadModule(String name) {
  if (modules.containsKey(name)) {
    modules.get(name).shutdown();
    modules.remove(name);
  }
  
  Module module = loadModule(name);
  modules.put(name, module);
  module.initialize();
  
  broadcast("§6Module loaded: §f" + name);
}`,
    explanation: 'Allows server admins to load/reload modules live without downtime, with hot-swapping of features.'
  },
  {
    title: 'Secure License Verification',
    language: 'java',
    code: `// Verify plugin license at startup
public boolean verifyLicense(String key) {
  String hash = sha256(key + SECRET_SALT);
  
  try {
    HttpResponse resp = client.send(
      HttpRequest.newBuilder()
        .uri(URI.create(LICENSE_API + "?key=" + key))
        .build()
    );
    
    return resp.statusCode() == 200;
  } catch (Exception e) {
    return false; // Fail secure
  }
}`,
    explanation: 'Verifies plugin licenses by contacting a central server, with graceful fallback for offline scenarios.'
  }
];

export default function CodeSnippet() {
  const [current, setCurrent] = useState(0);
  const snippet = CODE_SNIPPETS[current];

  return (
    <section className="section code-snippet reveal">
      <div className="container">
        <div className="code-showcase">
          <div className="code-header">
            <h3>{snippet.title}</h3>
            <div className="code-nav">
              <button 
                onClick={() => setCurrent((current - 1 + CODE_SNIPPETS.length) % CODE_SNIPPETS.length)}
                aria-label="Previous snippet"
              >
                ←
              </button>
              <span>{current + 1} / {CODE_SNIPPETS.length}</span>
              <button 
                onClick={() => setCurrent((current + 1) % CODE_SNIPPETS.length)}
                aria-label="Next snippet"
              >
                →
              </button>
            </div>
          </div>

          <pre className={`language-${snippet.language}`}>
            <code>{snippet.code}</code>
          </pre>

          <p className="code-explanation">{snippet.explanation}</p>
        </div>
      </div>
    </section>
  );
}
