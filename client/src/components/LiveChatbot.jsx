import { useState } from 'react';

export default function LiveChatbot() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! 👋 Ask me anything about Blake\'s projects, skills, or experience!' }
  ]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const faqResponses = {
    'java': 'Blake has 10+ years of Java experience, specializing in Spigot/Paper plugins and Maven projects.',
    'node': 'Blake builds web apps and bots with Node.js and Express, like the Café Kitchen Display and this CV website.',
    'react': 'Blake uses React with Vite to build fast, interactive UIs like this CV website.',
    'projects': 'Blake has 7 projects to explore: Café Kitchen Display, Shard, CV Website, Bank Notes, LoL Match Announcer, PieChart, and 3x3 Hammer Pickaxe.',
    'experience': 'Blake has worked as a Software Developer, Café Team Member, and Director of two companies.',
    'hire': 'Blake is available for work! Contact him through the form at the bottom of the page.',
    'discord': 'Blake built a Discord bot that tracks League of Legends match results.',
    'minecraft': 'Blake specializes in Minecraft server plugins and created the MC Server List.',
    'default': 'That\'s a great question! Check out the projects section or contact Blake directly for more details.'
  };

  const handleSend = () => {
    if (!input.trim()) return;

    setMessages(prev => [...prev, { role: 'user', text: input }]);

    const lowerInput = input.toLowerCase();
    let response = faqResponses.default;

    for (const [key, value] of Object.entries(faqResponses)) {
      if (lowerInput.includes(key)) {
        response = value;
        break;
      }
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    }, 300);

    setInput('');
  };

  return (
    <>
      <button 
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open chat"
      >
        💬
      </button>
      
      {isOpen && (
        <div className="chatbot-panel">
          <div className="chatbot-header">
            <h3>Ask Blake</h3>
            <button onClick={() => setIsOpen(false)}>✕</button>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
          <div className="chatbot-input">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a question..."
            />
            <button onClick={handleSend}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}
