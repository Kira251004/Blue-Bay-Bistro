import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import aiData from '../data/aiData.js';

// Builds an answer from REAL data (the menu and orders loaded from the database).
// Returns '' when there's no live answer, so the dataset answer is used instead.
function liveAnswer(id, { menu, orders, user }) {
  const available = menu.filter((m) => m.available);
  const names = (list) => list.map((m) => m.name).join(', ');

  if (id === 'specials') {
    const special = available.find((m) => m.isSpecial);
    return special ? `Today's special is ${special.name} for $${special.price.toFixed(2)}.` : '';
  }
  if (id === 'vegetarian') {
    const veg = available.filter((m) => m.dietary.includes('vegetarian') && ['Starters', 'Mains'].includes(m.category));
    return veg.length > 0 ? `We offer ${names(veg)}.` : '';
  }
  if (id === 'gluten') {
    const gf = available.filter((m) => m.dietary.includes('gluten-free'));
    return gf.length > 0 ? `Yes! Our gluten-free options are ${names(gf)}.` : '';
  }
  if (id === 'last-order') {
    if (!user) return 'Please log in and I can check your last order.';
    const last = orders.find((o) => o.status !== 'Cancelled'); // orders come newest first
    if (!last) return "You haven't ordered yet. Why not try today's special?";
    const items = last.items.map((i) => `${i.qty} × ${i.name}`).join(' and ');
    return `Your previous order was ${items} (status: ${last.status}).`;
  }
  return ''; // recommend, dessert, hours: use the dataset answer
}

// Find the dataset entry whose keyword appears in the question
function getAnswer(question, data) {
  const text = question.toLowerCase();
  const match = aiData.find((entry) => entry.keywords.some((word) => text.includes(word)));
  if (!match) return { text: "Sorry, I don't know that yet. Try one of the questions below!", source: '' };

  const live = liveAnswer(match.id, data);
  return live
    ? { text: live, source: 'Live data from our database' }
    : { text: match.answer, source: 'Simulated AI dataset' };
}

export default function ChatBot() {
  const { menu, orders, user } = useApp(); // real data for smarter answers
  const [open, setOpen] = useState(false); // is the chat window open?
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hi! 👋 I'm the Blue Bay Bistro assistant. Ask me about our food." },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null); // points at an empty div at the end of the messages

  // After every new message, scroll down to the bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function send(question) {
    if (question.trim() === '') return;
    const answer = getAnswer(question, { menu, orders, user });
    // Add the customer's question AND the bot's answer to the list
    setMessages([...messages, { from: 'user', text: question }, { from: 'bot', ...answer }]);
    setInput('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  return (
    <>
      {/* The round button in the corner */}
      <button className="chat-fab" onClick={() => setOpen(!open)}>
        {open ? '✕' : '💬 Ask AI'}
      </button>

      {/* The chat window, only when open */}
      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <strong>🤖 AI Assistant</strong>
            <button className="alert-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chat-messages">
            {messages.map((m, index) => (
              <div key={index} className={'chat-msg ' + m.from}>
                <p>{m.text}</p>
                {m.source && <span className="chat-source">{m.source}</span>}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick-question buttons: the 6 sample questions from the dataset */}
          <div className="chat-suggestions">
            {aiData.slice(0, 6).map((entry) => (
              <button key={entry.question} onClick={() => send(entry.question)}>
                {entry.question}
              </button>
            ))}
          </div>

          <form className="chat-input" onSubmit={handleSubmit}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a question..." />
            <button className="btn">Send</button>
          </form>
        </div>
      )}
    </>
  );
}