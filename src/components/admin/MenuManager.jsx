import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

const CATEGORIES = ['Starters', 'Mains', 'Desserts', 'Beverages'];
const EMPTY_FORM = {
  name: '', category: 'Mains', price: '', emoji: '🍽️', description: '',
  ingredients: '', dietary: '', available: true, isSpecial: false,
};

// Turns "a, b, c" into ['a', 'b', 'c']
function toList(text) {
  return text.split(',').map((s) => s.trim()).filter((s) => s !== '');
}

export default function MenuManager() {
  const { menu, addDish, updateDish, deleteDish } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null); // null = adding a NEW dish
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    // Checkboxes give true/false in "checked"; other inputs give text in "value"
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Quick checks before asking the server (the backend checks again)
    if (form.name.trim() === '' || form.description.trim() === '') {
      setError('Name and description are required.');
      return;
    }
    const price = Number(form.price);
    if (isNaN(price) || price <= 0) {
      setError('Price must be a number above 0.');
      return;
    }

    // Only the fields the backend needs
    const dish = {
      name: form.name, category: form.category, price, emoji: form.emoji, description: form.description,
      ingredients: toList(form.ingredients), dietary: toList(form.dietary),
      available: form.available, isSpecial: form.isSpecial,
    };

    setBusy(true);
    try {
      if (editingId === null) {
        await addDish(dish); // CREATE: POST /api/menu
      } else {
        await updateDish(editingId, dish); // UPDATE: PUT /api/menu/:id
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      setError('');
    } catch (err) {
      setError(err.message); // e.g. "name already exists"
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item) {
    setEditingId(item._id);
    // Put the dish into the form (arrays become "a, b" text for the inputs)
    setForm({
      name: item.name, category: item.category, price: String(item.price), emoji: item.emoji,
      description: item.description, ingredients: item.ingredients.join(', '), dietary: item.dietary.join(', '),
      available: item.available, isSpecial: item.isSpecial,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
  }

  async function handleDelete(item) {
    if (!window.confirm('Delete ' + item.name + '?')) return;
    try {
      await deleteDish(item._id); // DELETE: DELETE /api/menu/:id
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleAvailable(item) {
    try {
      // Flip available: true -> false, false -> true (customers see it on their next refresh)
      await updateDish(item._id, { available: !item.available });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="stack">
      {/* ---------- The add / edit form ---------- */}
      <form className="form card" onSubmit={handleSubmit}>
        <h2>{editingId === null ? '➕ Add a dish' : '✏️ Edit dish'}</h2>

        <div className="form-row">
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} />
          </label>
          <label>
            Category
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Price ($)
            <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} />
          </label>
          <label>
            Emoji
            <input name="emoji" value={form.emoji} onChange={handleChange} />
          </label>
        </div>

        <label>
          Description
          <input name="description" value={form.description} onChange={handleChange} />
        </label>
        <label>
          Ingredients (comma separated)
          <input name="ingredients" value={form.ingredients} onChange={handleChange} placeholder="rice, egg, onion" />
        </label>
        <label>
          Dietary tags (comma separated)
          <input name="dietary" value={form.dietary} onChange={handleChange} placeholder="vegetarian, gluten-free" />
        </label>

        <div className="checkbox-row">
          <label className="checkbox">
            <input type="checkbox" name="available" checked={form.available} onChange={handleChange} /> Available
          </label>
          <label className="checkbox">
            <input type="checkbox" name="isSpecial" checked={form.isSpecial} onChange={handleChange} /> Today's special
          </label>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="actions">
          <button className="btn" disabled={busy}>{editingId === null ? 'Add dish' : 'Save changes'}</button>
          {editingId !== null && (
            <button type="button" className="btn btn-outline" onClick={cancelEdit}>Cancel</button>
          )}
        </div>
      </form>

      {/* ---------- The table of all dishes ---------- */}
      <div className="table-wrap card">
        <table className="table">
          <thead>
            <tr>
              <th>Dish</th>
              <th>Category</th>
              <th>Price</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {menu.map((item) => (
              <tr key={item._id}>
                <td>{item.emoji} <strong>{item.name}</strong> {item.isSpecial && '⭐'}</td>
                <td>{item.category}</td>
                <td>${item.price.toFixed(2)}</td>
                <td>
                  <button className={item.available ? 'toggle on' : 'toggle'} onClick={() => toggleAvailable(item)}>
                    {item.available ? 'In stock' : 'Sold out'}
                  </button>
                </td>
                <td>
                  <div className="row-actions">
                    <button className="btn btn-small btn-outline" onClick={() => startEdit(item)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(item)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}