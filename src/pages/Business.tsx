import { Layout } from "./Layout";

export function BusinessPage() {
  return (
    <Layout title="Business chat · Miami Local Guide" role="business" active="business">
      <div class="switch" role="group" aria-label="Show">
        <button type="button" data-show="chat" aria-pressed="true">Chat</button>
        <button type="button" data-show="side" aria-pressed="false">Your listing</button>
      </div>
      <div class="app">
        <section class="chat" aria-label="Chat">
          <div class="chat-head">
            <div>
              <h1>Get listed</h1>
              <div class="who">Answer a few questions. Come back each day to post your special.</div>
            </div>
            <button type="button" class="ghost" id="new-chat">New chat</button>
          </div>
          <div class="messages" id="messages" aria-live="polite">
            <div class="empty-chat" id="empty-chat">
              <p class="big">Put your place on the map</p>
              <p>Say what kind of business you run and the guide will take it from there. Try this:</p>
              <button type="button" class="hint">Hi, I own a small Peruvian restaurant and want to be listed.</button>
            </div>
          </div>
          <form class="composer" id="composer">
            <textarea id="input" rows={1} placeholder="Tell the guide about your business…" aria-label="Message"></textarea>
            <button class="send" id="send" type="submit">Send</button>
          </form>
        </section>
        <aside class="side" aria-label="Your MCP listing">
          <div class="side-head">
            <h2>Your MCP listing</h2>
            <p>This is what AI agents see when tourists ask.</p>
          </div>
          <div id="listing">
            <div class="panel-empty">
              <strong>No listing yet</strong>
              Your listing appears here as soon as the guide has your business name.
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  );
}
