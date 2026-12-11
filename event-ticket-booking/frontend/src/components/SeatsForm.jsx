import { useState } from 'react';
import Message from './Message.jsx';

export default function SeatsForm({ onSave }) {
  const [seats, setSeats] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await onSave(Number(seats));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Message>{error}</Message>
      <label className="block">
        <span className="label">Seats to add</span>
        <input className="field" type="number" min="1" step="1" required value={seats} onChange={(e) => setSeats(e.target.value)} />
      </label>
      <button className="btn btn-primary w-full">Add seats</button>
    </form>
  );
}
