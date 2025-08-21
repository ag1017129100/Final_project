import React, { useState } from 'react';

function RepairAssistantUI() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResponse('');
    try {
      const res = await fetch('http://localhost:8001/tavily/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await res.json();
      setResponse(data.response || data.error || 'No answer available');
    } catch (error) {
      setResponse('❌ Error: Could not reach backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold">AI Repair Assistant</h3>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask your repair question..."
          className="flex-1 rounded-xl bg-white/10 text-white placeholder-white/50 p-3 focus:outline-none focus:ring-2 focus:ring-blue-600/60"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 px-4 h-10 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Asking…' : 'Ask'}
        </button>
      </form>

      {response && (
        <div className="bg-white/5 rounded-xl p-3 mt-3 text-white/90 text-sm">
          <div className="text-white/70 text-xs font-medium mb-1">Answer:</div>
          <div className="whitespace-pre-wrap leading-relaxed">{response}</div>
        </div>
      )}
    </div>
  );
}

export default RepairAssistantUI;

