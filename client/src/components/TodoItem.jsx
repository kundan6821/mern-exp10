import { useState } from 'react';

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(todo.text);

  const handleSave = () => {
    if (text.trim() && text.trim() !== todo.text) {
      onEdit(todo._id, text.trim());
    }
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') { setText(todo.text); setEditing(false); }
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <button
        className={`todo-check ${todo.completed ? 'checked' : ''}`}
        onClick={() => onToggle(todo._id, !todo.completed)}
        aria-label="Toggle complete"
      >
        {todo.completed && '✓'}
      </button>

      {editing ? (
        <input
          className="todo-edit-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          autoFocus
        />
      ) : (
        <span
          className="todo-text"
          onDoubleClick={() => !todo.completed && setEditing(true)}
          title={todo.completed ? '' : 'Double-click to edit'}
        >
          {todo.text}
        </span>
      )}

      <div className="todo-actions">
        {!todo.completed && (
          <button className="icon-btn edit-btn" onClick={() => setEditing(true)} title="Edit">✏️</button>
        )}
        <button className="icon-btn delete-btn" onClick={() => onDelete(todo._id)} title="Delete">🗑️</button>
      </div>
    </div>
  );
}
