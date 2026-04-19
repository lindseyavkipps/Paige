export default function Onboard({ onDone }) {
  return (
    <div className="app">
      <div className="onboard">
        <div className="onboard-icon">p.</div>
        <h1>Meet Paige.</h1>
        <p>
          Paige is a reading companion — a warm, thoughtful voice who'll talk with you before you start each book
          and again after you finish. No star-ratings-on-Goodreads, no notifications. Just two conversations per book,
          saved to a private journal that becomes a map of your reading year.
        </p>
        <p>
          Everything lives in your browser. You'll add a Claude API key in Settings so Paige can talk back —
          it stays on your device and is never sent anywhere except to Anthropic.
        </p>
        <div className="onboard-actions">
          <button className="btn btn-primary" onClick={onDone}>Let's go</button>
        </div>
      </div>
    </div>
  );
}
