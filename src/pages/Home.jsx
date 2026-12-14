import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Home() {
  const { menu, user } = useApp();
  // Today's special comes from the database (the dish with isSpecial = true)
  const special = menu.find((item) => item.isSpecial && item.available);

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <span className="eyebrow">Fresh food · Made daily</span>
          <h1>Welcome to Blue Bay Bistro</h1>
          <p className="hero-text">
            Browse our menu, order for pickup or delivery, and book a table or a private event, all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-large">See the menu</Link>
            <Link to={user ? '/reservations' : '/login'} className="btn btn-large btn-outline">Book a table</Link>
          </div>
        </div>
        <div className="hero-art">🍝🍕🍰</div>
      </section>

      {special && (
        <div className="card">
          <span className="eyebrow">⭐ Today's special</span>
          <h2>{special.emoji} {special.name} · ${special.price.toFixed(2)}</h2>
          <p className="muted">{special.description}</p>
        </div>
      )}
    </div>
  );
}