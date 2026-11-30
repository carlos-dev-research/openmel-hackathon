import { CATEGORIES } from "../schema";
import { Layout } from "./Layout";

const MCP_CMD = "claude mcp add --transport http miami-guide http://localhost:3000/mcp";

const FEEDS = [
  { title: "Places", text: "Restaurants, cafés, bars, shops and beaches across nine neighborhoods.", color: "var(--flamingo)" },
  { title: "Dish of the day", text: "What the kitchen is cooking today, with the price, straight from the owner.", color: "var(--coral)" },
  { title: "Availability", text: "Open, busy, full or closed right now, so nobody walks to a full house.", color: "var(--palm)" },
  { title: "Weather", text: "Sun or rain on the ground, so a beach plan can become a museum plan.", color: "var(--aqua)" },
];

export function Home() {
  return (
    <Layout title="Miami Local Guide">
      <section class="hero">
        <div class="hero-inner">
          <div>
            <h1>
              Miami Local Guide
              <span class="sub">ask like a local</span>
            </h1>
            <p>
              A guide that AI agents can call for live Miami data. Tourists get advice that fits the hour, the weather and
              their plans. Local businesses keep their listing current by chatting.
            </p>
            <div class="cta-row">
              <a class="btn btn-tourist" href="/tourist">
                <span class="btn-emoji" aria-hidden="true">🏖️</span> I'm a Tourist
              </a>
              <a class="btn btn-business" href="/business">
                <span class="btn-emoji" aria-hidden="true">🍽️</span> I'm a Business
              </a>
            </div>
          </div>
          <div class="sun" aria-hidden="true"></div>
        </div>
        <div class="horizon" aria-hidden="true"></div>
      </section>

      <main class="wrap">
        <h2>What agents can ask it</h2>
        <p class="lede">
          The guide is an MCP server. Any AI agent that speaks MCP can look up local data that owners update every day.
        </p>
        <div class="feeds">
          {FEEDS.map((f) => (
            <div class="feed" style={`--c:${f.color}`}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>

        <h2>Six ways to spend the day</h2>
        <p class="lede">Every listing belongs to one of these sections.</p>
        <div class="sections">
          {Object.entries(CATEGORIES).map(([id, c]) => (
            <a class="section-card" href={`/tourist#${id}`}>
              <span class="emo" aria-hidden="true">{c.emoji}</span>
              <span class="lbl">{c.label}</span>
            </a>
          ))}
        </div>

        <h2>Add it to your agent</h2>
        <p class="lede">Run this in a terminal, then ask Claude Code where to get ceviche today.</p>
        <div class="code-card">
          <code id="mcp-cmd">{MCP_CMD}</code>
          <button
            class="copy"
            type="button"
            onclick="navigator.clipboard.writeText(document.getElementById('mcp-cmd').textContent).then(()=>{this.textContent='Copied'})"
          >
            Copy
          </button>
        </div>
      </main>
      <footer class="site-foot">Made for a Miami hackathon. Runs on localhost.</footer>
    </Layout>
  );
}
