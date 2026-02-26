'use client';

import { useState, useEffect, useCallback } from 'react';
import TaskItem from './TaskItem';

const API_BASE = '/api/tasks';

export default function JamesTasksWithArchive() {
  const [tasks, setTasks] = useState([]);
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const fetchTasks = useCallback(async (archived = false) => {
    try {
      const res = await fetch(`${API_BASE}?archived=${archived}`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      return data.tasks;
    } catch (err) {
      setError(err.message);
      return [];
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [active, archived] = await Promise.all([
        fetchTasks(false),
        fetchTasks(true),
      ]);
      setTasks(active);
      setArchivedTasks(archived);
    } finally {
      setLoading(false);
    }
  }, [fetchTasks]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleToggleComplete = async (taskId, completed) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, completed }),
      });
      if (!res.ok) throw new Error('Failed to update task');
      const { task } = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? task : t))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRequestHelp = async (taskId, helpNote) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, help_note: helpNote, needs_help: true }),
      });
      if (!res.ok) throw new Error('Failed to update task');
      const { task } = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? task : t))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePullToChat = async (task) => {
    try {
      const res = await fetch(`${API_BASE}/response`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: task.id }),
      });
      if (!res.ok) throw new Error('Failed to pull to chat');
      const { task: updatedTask } = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updatedTask : t))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTaskTitle.trim() }),
      });
      if (!res.ok) throw new Error('Failed to add task');
      const { task } = await res.json();
      setTasks((prev) => [task, ...prev]);
      setNewTaskTitle('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleArchive = async (taskId) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, archived: true }),
      });
      if (!res.ok) throw new Error('Failed to archive task');
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnarchive = async (taskId) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, archived: false }),
      });
      if (!res.ok) throw new Error('Failed to unarchive task');
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  const displayTasks = showArchived ? archivedTasks : tasks;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-100 mb-2">
          James&apos;s Tasks
        </h1>
        <p className="text-sm text-slate-400 mb-6">
          Only James can mark tasks complete. Samantha responds to help requests.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleAddTask} className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add new task..."
              className="flex-1 px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-500"
            >
              Add
            </button>
          </div>
        </form>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setShowArchived(false)}
            className={`px-4 py-2 rounded-lg ${
              !showArchived
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setShowArchived(true)}
            className={`px-4 py-2 rounded-lg ${
              showArchived
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Archived
          </button>
        </div>

        {loading ? (
          <div className="text-slate-400">Loading tasks...</div>
        ) : (
          <div className="space-y-3">
            {displayTasks.length === 0 ? (
              <div className="text-slate-500 text-center py-12">
                No {showArchived ? 'archived' : ''} tasks yet.
              </div>
            ) : (
              displayTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onRequestHelp={handleRequestHelp}
                  onPullToChat={handlePullToChat}
                  onArchive={handleArchive}
                  onUnarchive={handleUnarchive}
                  isJames={true}
                  showArchived={showArchived}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
