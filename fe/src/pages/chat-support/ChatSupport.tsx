import './ChatSupport.css'

function ChatSupport() {
  return (
    <main className="chat-support-page">
      <header className="chat-support-header">
        <p>SUPPORT</p>
        <h1>Chat Support</h1>
      </header>

      <section className="chat-support-panel" aria-label="Chat support">
        <div className="chat-conversation-area" aria-live="polite" />
        <div className="chat-composer">
          <textarea
            rows={2}
            aria-label="Message"
            placeholder="Type a message..."
          />
        </div>
      </section>
    </main>
  )
}

export default ChatSupport
