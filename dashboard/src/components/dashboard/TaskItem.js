'use client';

import { useState } from 'react';

const RESPONSE_CHAR_LIMIT = 350;

export default function TaskItem({
  task,
  onToggleComplete,
  onRequestHelp,
  onPullToChat,
  onArchive,
  onUnarchive,
  isJames = true,
  showArchived = false,
}) {
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [helpNote, setHelpNote] = useState(task.help_note || '');
  const [isPulling, setIsPulling] = useState(false);

  const displayResponse =
    task.samantha_response?.length > RESPONSE_CHAR_LIMIT
      ? task.samantha_response.substring(0, 347) + '...'
      : task.samantha_response;

  const handleRequestHelp = async () => {
    if (!helpNote.trim()) return;
    await onRequestHelp?.(task.id, helpNote);
    setHelpDialogOpen(false);
    setHelpNote('');
  };

  const handlePullToChat = async () => {
    if (task.response_pulled_to_chat) return;
    setIsPulling(true);
    try {
      await onPullToChat?.(task);
    } finally {
      setIsPulling(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 transition-colors hover:border-slate-600/50">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Completion checkbox - only James can complete */}
            {isJames && (
              <button
                onClick={() => onToggleComplete?.(task.id, !task.completed)}
                className="flex-shrink-0 w-5 h-5 rounded border-2 border-slate-500 flex items-center justify-center hover:border-emerald-500 transition-colors"
                aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
              >
                {task.completed && (
                  <span className="text-emerald-400 text-sm">✓</span>
                )}
              </button>
            )}
            <h3
              className={`font-medium ${
                task.completed ? 'text-slate-500 line-through' : 'text-slate-200'
              }`}
            >
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p className="mt-1 text-sm text-slate-400">{task.description}</p>
          )}

          {/* Badges row */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {task.needs_help && (
              <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-medium">
                ✦ Help requested
              </span>
            )}
            {task.samantha_response && (
              <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-medium">
                📨 Response ({task.samantha_response.length}/{RESPONSE_CHAR_LIMIT})
              </span>
            )}
          </div>

          {/* Help note (user question) */}
          {task.help_note && (
            <div className="mt-2 text-sm text-slate-400">
              <span className="font-medium text-purple-300">Your question:</span>{' '}
              {task.help_note}
            </div>
          )}

          {/* Samantha response section */}
          {task.samantha_response && (
            <div className="mt-3 pt-3 border-t border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-medium">
                  📨 Response ({task.samantha_response.length}/{RESPONSE_CHAR_LIMIT})
                </span>
                <button
                  onClick={handlePullToChat}
                  disabled={task.response_pulled_to_chat || isPulling}
                  className="text-xs px-3 py-1 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>💬</span>
                  {task.response_pulled_to_chat ? 'In chat' : 'Discuss'}
                </button>
              </div>
              <p className="text-sm text-slate-300">
                <span className="font-medium text-amber-300">Samantha:</span>{' '}
                {displayResponse}
              </p>
            </div>
          )}

          {/* Help button - only show when no response yet or for new help */}
          {isJames && !task.completed && (
            <button
              onClick={() => setHelpDialogOpen(true)}
              className="mt-2 text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              {task.needs_help ? '✎ Edit help request' : '+ Request help'}
            </button>
          )}

          {/* Archive / Unarchive */}
          {isJames && (
            <div className="mt-2">
              {showArchived ? (
                <button
                  onClick={() => onUnarchive?.(task.id)}
                  className="text-xs text-slate-400 hover:text-slate-300"
                >
                  ↶ Restore
                </button>
              ) : (
                <button
                  onClick={() => onArchive?.(task.id)}
                  className="text-xs text-slate-400 hover:text-slate-300"
                >
                  📦 Archive
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Help request dialog */}
      {helpDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-slate-800 rounded-xl border border-slate-600 p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-slate-200 mb-2">
              Request help from Samantha
            </h3>
            <textarea
              value={helpNote}
              onChange={(e) => setHelpNote(e.target.value)}
              placeholder="What do you need help with?"
              className="w-full h-24 px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              autoFocus
            />
            <div className="flex gap-2 mt-4 justify-end">
              <button
                onClick={() => {
                  setHelpDialogOpen(false);
                  setHelpNote(task.help_note || '');
                }}
                className="px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestHelp}
                disabled={!helpNote.trim()}
                className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send help request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
