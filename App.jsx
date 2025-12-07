import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchTodos(); }, []);

  async function fetchTodos() {
    setLoading(true);
    const res = await fetch(API_BASE + '/api/todos');
    const data = await res.json();
    setTodos(data);
    setLoading(false);
  }

  async function addTodo(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await fetch(API_BASE + '/api/todos', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ title: text })
    });
    const newTodo = await res.json();
    setTodos(t => [newTodo, ...t]);
    setText('');
  }

  async function toggle(todo) {
    const res = await fetch(API_BASE + `/api/todos/${todo.id}`, {
      method: 'PUT',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ done: !todo.done })
    });
    const updated = await res.json();
    setTodos(t => t.map(x => x.id === updated.id ? updated : x));
  }

  async function remove(id) {
    await fetch(API_BASE + `/api/todos/${id}`, { method: 'DELETE' });
    setTodos(t => t.filter(x => x.id !== id));
  }

  return (
    <div className="container">
      <h1>WebApp — Todos</h1>
      <form onSubmit={addTodo} className="add-form">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="New todo..." />
        <button type="submit">Add</button>
      </form>
      {loading ? <p>Loading...</p> : (
        <ul className="todo-list">
          {todos.map(td => (
            <li key={td.id} className={td.done ? 'done' : ''}>
              <label>
                <input type="checkbox" checked={td.done} onChange={() => toggle(td)} />
                <span>{td.title}</span>
              </label>
              <button className="del" onClick={() => remove(td.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
