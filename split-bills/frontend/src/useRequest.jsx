import { useState } from 'react';

// Tracks "in progress", success and error state for one request at a time.
export function useRequest() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function run(action, success) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      if (success) setMessage({ type: 'ok', text: success });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const notice = message && <p role="status" className={message.type}>{message.text}</p>;
  return { busy, run, notice };
}
