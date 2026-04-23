import { useState, useEffect } from 'react';
import TodoItem from '../components/TodoItem';
import api from '../api/axios';

const FILTERS = ['All', 'Active', 'Completed'];

export default function TodoPage() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/todos')
      .then((res) => setTodos(res.data))
      .catch(() => setError('Failed to load todos'))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await api.post('/todos', { text: text.trim() });
      setTodos((prev) => [res.data, ...prev]);
      setText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add todo');
    }
  };

  const handleToggle = async (id, completed) => {
    try {
      const res = await api.put(`/todos/${id}`, { completed });
      setTodos((prev) => prev.map((t) => t._id === id ? res.data : t));
    } catch (err) {
      setError('Failed to update todo');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError('Failed to delete todo');
    }
  };

  const handleEdit = async (id, newText) => {
    try {
      const res = await api.put(`/todos/${id}`, { text: newText });
      setTodos((prev) => prev.map((t) => t._id === id ? res.data : t));
    } catch (err) {
      setError('Failed to edit todo');
    }
  };

  const handleClearCompleted = async () => {
    const completed = todos.filter((t) => t.completed);
    await Promise.all(completed.map((t) => api.delete(`/todos/${t._id}`)));
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filtered = todos.filter((t) => {
    if (filter === 'Active') return !t.completed;
    if (filter === 'Completed') return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>✅ My Todos</h1>
        <p className="page-subtitle">Experiment 3.3.1 — CRUD Operations</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="todo-container">
        {/* Add Todo */}
        <form onSubmit={handleAdd} className="todo-add-form">
          <input
            id="todo-input"
            className="todo-add-input"
            type="text"
            placeholder="What needs to be done?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" id="add-todo-btn">Add</button>
        </form>

        {/* Filters */}
        <div className="todo-filters">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="todo-stats">
          <span>{activeCount} item{activeCount !== 1 ? 's' : ''} left</span>
          {completedCount > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={handleClearCompleted}>
              Clear completed ({completedCount})
            </button>
          )}
        </div>

        {/* Todo List */}
        {loading ? (
          <div className="loading-placeholder">
            {[1,2,3].map((i) => <div key={i} className="skeleton todo-skeleton" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>{filter === 'All' ? '🎉 All clear! Add your first todo above.' : `No ${filter.toLowerCase()} todos.`}</p>
          </div>
        ) : (
          <div className="todo-list">
            {filtered.map((todo) => (
              <TodoItem
                key={todo._id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
