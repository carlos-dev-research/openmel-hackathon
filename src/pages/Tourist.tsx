import { Layout } from "./Layout";

export function TouristPage() {
  return (
    <Layout title="Tourist chat · Miami Local Guide" role="tourist" active="tourist">
      <div class="switch" role="group" aria-label="Show">
        <button type="button" data-show="chat" aria-pressed="true">Chat</button>
        <button type="button" data-show="side" aria-pressed="false">Explore</button>
      </div>
      <div class="app">
        <section class="chat" aria-label="Chat">
          <div class="chat-head">
            <div>
              <h1>Ask a local</h1>
              <div class="who">English or Spanish. It knows the time, the weather and today's specials.</div>
            </div>
            <button type="button" class="ghost" id="new-chat">New chat</button>
          </div>
          <div class="messages" id="messages" aria-live="polite">
            <div class="empty-chat" id="empty-chat">
              <p class="big">Where to tonight?</p>
              <p>Tell me where you're staying, who you're with and your budget. Try this:</p>
              <button type="button" class="hint">
                I'm staying in Brickell with my partner, mid-range budget. Where should we go for dinner tonight?
              </button>
            </div>
          </div>
          <form class="composer" id="composer">
            <textarea id="input" rows={1} placeholder="Ask about food, beaches, bars…" aria-label="Message"></textarea>
            <button class="send" id="send" type="submit">Send</button>
          </form>
        </section>
        <aside class="side" aria-label="Explore">
          <div class="side-head">
            <h2>Explore</h2>
            <p>Live listings. Click a place to ask about it.</p>
          </div>
          <div class="tabs" id="tabs" role="tablist"></div>
          <div class="cards" id="cards"></div>
        </aside>
      </div>
    </Layout>
  );
}
