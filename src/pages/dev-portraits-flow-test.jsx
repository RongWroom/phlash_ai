import React, { useEffect, useRef } from 'react';
import useOpenAIChatConcierge from 'hooks/useOpenAIChatConcierge';

// Developer utility to run an automated Portraits flow test
// Sequence: style(portraits) -> name -> budget -> location(city chip) -> date chip -> email -> search

const steps = [
  { label: 'Select Style: Portraits', input: 'action:ask_about_portraits', delay: 300 },
  { label: 'Submit Name', input: 'Sarah', delay: 300 },
  { label: 'Set Budget', input: 'action:set_budget_500_1000', delay: 300 },
  { label: 'Select Location', input: 'action:select_city_london', delay: 300 },
  { label: 'Select Date', input: 'action:set_date_next_weekend', delay: 300 },
  { label: 'Submit Email', input: 'sarah@example.com', delay: 300 },
];

export default function DevPortraitsFlowTest() {
  const {
    messages,
    chipActions,
    isLoading,
    isThinking,
    userContext,
    initializeConversationIfNeeded,
    handleUserMessage,
  } = useOpenAIChatConcierge();

  const runningRef = useRef(false);

  useEffect(() => {
    (async () => {
      await initializeConversationIfNeeded();
    })();
  }, [initializeConversationIfNeeded]);

  const runTest = async () => {
    if (runningRef.current) return;
    runningRef.current = true;

    // Run through the scripted steps with small delays
    for (const s of steps) {
      // eslint-disable-next-line no-console
      console.log(`[DEV TEST] ${s.label} -> ${s.input}`);
      await handleUserMessage(s.input);
      await new Promise((r) => setTimeout(r, s.delay));
    }

    runningRef.current = false;
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h1>Dev: Portraits Flow Test</h1>
      <p>This page runs an automated end-to-end test for the Portraits flow.</p>
      <button onClick={runTest} disabled={isLoading || isThinking} style={{ padding: '8px 12px', marginBottom: 16 }}>
        {isLoading || isThinking ? 'Running…' : 'Run Portraits Flow Test'}
      </button>

      <div style={{ marginBottom: 16 }}>
        <strong>Current Context:</strong>
        <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 6 }}>
{JSON.stringify({
  type: userContext.currentPhotographyType,
  budget: userContext.currentBudgetRange,
  location: userContext.userLocation || userContext.currentLocation,
  date: userContext.userDate,
  email: userContext.userEmail,
  awaitingName: userContext.awaitingName,
  awaitingEmail: userContext.awaitingEmail,
}, null, 2)}
        </pre>
      </div>

      <div>
        <strong>Messages</strong>
        <div style={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: 6, padding: 12 }}>
          {messages.map(m => (
            <div key={m.id} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: '#666' }}>{m.role}</div>
              <div>{typeof m.content === 'string' ? m.content : JSON.stringify(m.content)}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <strong>Chip Actions</strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {chipActions.map(a => (
            <span key={a.id} style={{ border: '1px solid #ddd', borderRadius: 16, padding: '4px 10px', background: '#fafafa' }}>
              {a.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
