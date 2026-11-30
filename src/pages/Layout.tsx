// Shared HTML shell + the one stylesheet for every page.
// Palette: Ocean Drive at dusk. Night indigo for structure, flamingo + coral for action,
// aqua for "live" data, palm green for open/available, sand for reading surfaces.

const CSS = `
:root{
  --night:#1c1640; --night-2:#2b2260; --flamingo:#ff2e88; --flamingo-ink:#d4126a;
  --coral:#ff7a59; --peach:#ffc29a; --aqua:#00c2c7; --aqua-ink:#00757a; --aqua-soft:#d9f6f6;
  --palm:#1f7a55; --palm-soft:#dcf2e6; --sand:#fff6ec; --sand-2:#fde8d6; --paper:#ffffff;
  --ink:#231c3d; --muted:#6b6283; --line:#eedccb; --danger:#b3123f; --danger-soft:#ffe1e8;
  --r-lg:22px; --r-md:14px; --r-sm:9px;
  --display:"Limelight", Georgia, serif;
  --body:ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--sand);color:var(--ink);font:16px/1.5 var(--body);-webkit-font-smoothing:antialiased}
a{color:inherit}
:focus-visible{outline:3px solid var(--aqua);outline-offset:2px}
button{font:inherit;cursor:pointer}

/* ---------- header ---------- */
.site-head{background:var(--night);color:#fff;display:flex;align-items:center;gap:16px;padding:12px 20px;
  border-bottom:4px solid transparent;border-image:linear-gradient(90deg,var(--flamingo),var(--coral),var(--peach),var(--aqua)) 1}
.logo{font-family:var(--display);font-size:22px;text-decoration:none;display:flex;align-items:center;gap:10px;letter-spacing:.02em}
.logo-sun{width:26px;height:26px;border-radius:50%;flex:none;
  background:repeating-linear-gradient(180deg,transparent 0 13px,var(--night) 13px 15px,transparent 15px 17px),
  linear-gradient(180deg,var(--peach),var(--coral) 50%,var(--flamingo))}
.site-nav{margin-left:auto;display:flex;gap:6px}
.site-nav a{text-decoration:none;padding:7px 14px;border-radius:999px;font-weight:600;font-size:15px;color:#f3edff}
.site-nav a:hover{background:var(--night-2)}
.site-nav a[aria-current="page"]{background:#fff;color:var(--night)}

/* ---------- home ---------- */
.hero{background:linear-gradient(180deg,var(--night) 0%,var(--night-2) 55%,#5a2a6e 100%);color:#fff;position:relative;overflow:hidden}
.hero-inner{max-width:1120px;margin:0 auto;padding:64px 24px 120px;display:grid;grid-template-columns:1.1fr .9fr;gap:32px;align-items:center;position:relative;z-index:1}
.hero h1{font-family:var(--display);font-weight:400;font-size:clamp(40px,6.4vw,76px);line-height:1.02;margin:0 0 18px;letter-spacing:.01em}
.hero h1 .sub{display:block;font-size:.5em;color:var(--peach);margin-top:10px}
.hero p{font-size:19px;max-width:34em;color:#e8e1fb;margin:0 0 28px}
.sun{width:min(380px,80vw);aspect-ratio:1;border-radius:50%;justify-self:center;
  background:
   repeating-linear-gradient(180deg,transparent 0 46%,transparent 46%,
     transparent 52%,var(--night-2) 52% 54.5%,transparent 54.5% 60%,var(--night-2) 60% 63.5%,
     transparent 63.5% 70%,#4a2868 70% 75%,transparent 75% 81%,#552a6c 81% 88%,transparent 88%),
   linear-gradient(180deg,#ffe3a3 0%,var(--peach) 25%,var(--coral) 55%,var(--flamingo) 100%);
  box-shadow:0 0 120px 10px rgba(255,46,136,.35)}
.horizon{position:absolute;left:0;right:0;bottom:0;height:90px;z-index:0;
  background:repeating-linear-gradient(180deg,rgba(0,194,199,.55) 0 3px,transparent 3px 14px),linear-gradient(180deg,transparent,rgba(0,194,199,.25))}
.cta-row{display:flex;flex-wrap:wrap;gap:14px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;border:0;border-radius:999px;
  padding:16px 28px;font-weight:700;font-size:18px;text-decoration:none;transition:transform .15s ease}
.btn:hover{transform:translateY(-2px)}
.btn-tourist{background:var(--flamingo);color:#fff;box-shadow:0 8px 0 -2px var(--flamingo-ink)}
.btn-business{background:var(--aqua);color:var(--night);box-shadow:0 8px 0 -2px var(--aqua-ink)}
.btn-emoji{font-size:22px}

.wrap{max-width:1120px;margin:0 auto;padding:56px 24px}
.wrap h2{font-family:var(--display);font-weight:400;font-size:34px;margin:0 0 8px;color:var(--night)}
.lede{color:var(--muted);max-width:40em;margin:0 0 28px;font-size:17px}
.feeds{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:56px}
.feed{background:var(--paper);border-radius:var(--r-md);padding:18px 18px 16px;border-top:6px solid var(--c,var(--flamingo))}
.feed h3{margin:0 0 4px;font-size:17px}
.feed p{margin:0;color:var(--muted);font-size:15px}
.sections{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-bottom:56px}
.section-card{background:var(--paper);border:2px solid var(--line);border-radius:var(--r-lg) var(--r-lg) var(--r-sm) var(--r-sm);
  padding:20px 10px 16px;text-align:center;text-decoration:none}
.section-card:hover{border-color:var(--flamingo)}
.section-card .emo{font-size:34px;display:block;margin-bottom:6px}
.section-card .lbl{font-weight:600;font-size:15px}
.code-card{background:var(--night);color:#f3edff;border-radius:var(--r-md);padding:22px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.code-card code{font:15px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;flex:1;min-width:0;overflow-x:auto;white-space:nowrap;color:var(--peach)}
.code-card .copy{background:var(--night-2);color:#fff;border:1px solid #5b4f96;border-radius:999px;padding:8px 16px;font-size:14px}
.site-foot{text-align:center;color:var(--muted);font-size:14px;padding:24px}

/* ---------- app (chat pages) ---------- */
.app{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);height:calc(100vh - 62px);height:calc(100dvh - 62px)}
.chat{display:flex;flex-direction:column;min-height:0;background:var(--sand);border-right:2px solid var(--line)}
.chat-head{display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:2px solid var(--line)}
.chat-head h1{font-family:var(--display);font-weight:400;font-size:24px;margin:0;color:var(--night)}
.chat-head .who{color:var(--muted);font-size:14px}
.ghost{margin-left:auto;background:transparent;border:2px solid var(--line);border-radius:999px;padding:6px 14px;font-size:14px;font-weight:600;color:var(--ink)}
.ghost:hover{border-color:var(--flamingo);color:var(--flamingo-ink)}
.messages{flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:12px}
.msg{max-width:85%;padding:12px 16px;border-radius:18px;word-wrap:break-word;overflow-wrap:anywhere}
.msg p{margin:0 0 8px}.msg p:last-child{margin:0}
.msg ul{margin:4px 0 8px;padding-left:20px}
.msg.user{align-self:flex-end;background:var(--flamingo);color:#fff;border-bottom-right-radius:6px;white-space:pre-wrap}
.msg.assistant{align-self:flex-start;background:var(--paper);border:2px solid var(--line);border-bottom-left-radius:6px}
.msg.error{align-self:center;background:var(--danger-soft);color:var(--danger);border:1px solid #f5a3b8;font-size:15px}
.typing{display:inline-flex;gap:5px;align-items:center;padding:16px 18px}
.typing i{width:8px;height:8px;border-radius:50%;background:var(--coral);animation:bob 1s infinite ease-in-out}
.typing i:nth-child(2){animation-delay:.15s;background:var(--flamingo)}.typing i:nth-child(3){animation-delay:.3s;background:var(--aqua)}
@keyframes bob{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-6px);opacity:1}}
.empty-chat{margin:auto;text-align:center;max-width:26em;color:var(--muted)}
.empty-chat .big{font-family:var(--display);font-size:26px;color:var(--night);margin:0 0 8px}
.hint{display:block;width:100%;margin-top:14px;background:var(--paper);border:2px dashed var(--coral);border-radius:var(--r-md);
  padding:14px 16px;text-align:left;color:var(--ink);font-size:15px}
.hint:hover{border-style:solid;background:#fff3ec}
.composer{display:flex;gap:10px;padding:14px 20px 18px;border-top:2px solid var(--line);background:var(--sand)}
.composer textarea{flex:1;resize:none;min-height:52px;max-height:160px;border:2px solid var(--line);border-radius:var(--r-md);
  padding:13px 14px;font:inherit;background:var(--paper);color:var(--ink)}
.composer textarea:focus{outline:none;border-color:var(--aqua)}
.send{background:var(--flamingo);color:#fff;border:0;border-radius:var(--r-md);padding:0 22px;font-weight:700}
.send:disabled{background:#e9b3cb;cursor:wait}

.side{min-height:0;overflow-y:auto;background:linear-gradient(180deg,var(--sand-2),var(--sand) 220px)}
.side-head{padding:16px 20px 0}
.side-head h2{font-family:var(--display);font-weight:400;font-size:24px;margin:0;color:var(--night)}
.side-head p{margin:2px 0 0;color:var(--muted);font-size:14px}
.tabs{display:flex;gap:8px;overflow-x:auto;padding:14px 20px;scrollbar-width:thin}
.tab{flex:none;border:2px solid var(--line);background:var(--paper);border-radius:999px;padding:7px 14px;font-size:14px;font-weight:600;color:var(--ink);white-space:nowrap}
.tab .n{color:var(--muted);font-weight:500;margin-left:4px}
.tab[aria-selected="true"]{background:var(--night);border-color:var(--night);color:#fff}
.tab[aria-selected="true"] .n{color:var(--peach)}
.tab.special[aria-selected="false"]{border-color:var(--coral)}
.cards{display:grid;gap:14px;padding:0 20px 24px}
.place{background:var(--paper);border-radius:var(--r-md);padding:16px 18px;border:2px solid transparent;text-align:left;width:100%;color:var(--ink);display:block}
button.place:hover{border-color:var(--aqua)}
.place-top{display:flex;align-items:flex-start;gap:10px}
.place h3{margin:0;font-size:18px;line-height:1.25}
.place .meta{color:var(--muted);font-size:14px;margin-top:2px}
.place .price{margin-left:auto;font-weight:700;color:var(--palm);flex:none}
.place .desc{font-size:14px;color:var(--ink);margin:8px 0 0}
.badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.badge{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--sand-2);color:var(--ink)}
.badge.open{background:var(--palm-soft);color:var(--palm)}
.badge.closed{background:#eee8f3;color:var(--muted)}
.badge.av-open{background:var(--palm-soft);color:var(--palm)}
.badge.av-busy{background:#fff0c7;color:#8a5a00}
.badge.av-full{background:var(--danger-soft);color:var(--danger)}
.badge.av-closed{background:#eee8f3;color:var(--muted)}
.tag{font-size:12px;color:var(--aqua-ink);background:var(--aqua-soft);padding:3px 9px;border-radius:999px}
.today{margin-top:12px;border-radius:var(--r-sm);padding:10px 12px;background:linear-gradient(90deg,#fff0e8,#ffe6f1);border-left:4px solid var(--flamingo)}
.today .dish{font-weight:700}
.today .dish-price{color:var(--flamingo-ink);font-weight:700;margin-left:6px}
.today .note{font-size:14px;color:var(--muted);margin-top:4px}
.panel-empty{margin:24px 20px;padding:28px;border:2px dashed var(--line);border-radius:var(--r-lg);text-align:center;color:var(--muted)}
.panel-empty strong{display:block;color:var(--night);font-size:18px;margin-bottom:4px}

/* business listing */
.listing{margin:16px 20px 28px;background:var(--paper);border-radius:var(--r-lg);overflow:hidden}
.listing-hero{background:linear-gradient(120deg,var(--night),var(--night-2) 60%,#5a2a6e);color:#fff;padding:20px 22px}
.listing-hero h3{font-family:var(--display);font-weight:400;font-size:30px;margin:0;line-height:1.1}
.listing-hero .meta{color:#e0d8f6;margin-top:6px;font-size:15px}
.live{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--night);background:var(--aqua);padding:3px 10px;border-radius:999px;margin-bottom:10px}
.live::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--night)}
.listing-body{padding:18px 22px 22px;display:grid;gap:18px}
.listing-body h4{margin:0 0 8px;font-size:15px;color:var(--night)}
.listing-body .addr{color:var(--muted);font-size:14px;margin:0}
.hours{border-collapse:collapse;width:100%;font-size:14px}
.hours td{padding:5px 0;border-bottom:1px solid var(--line)}
.hours td:first-child{text-transform:capitalize;font-weight:600;width:70px}
.hours tr.is-today td{color:var(--flamingo-ink)}
.menu{list-style:none;margin:0;padding:0}
.menu li{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}
.menu .mname{font-weight:600}
.menu .mdesc{display:block;font-size:13px;color:var(--muted)}
.menu .mprice{margin-left:auto;font-weight:700;color:var(--palm);flex:none}
.muted{color:var(--muted);font-size:14px;margin:0}

.switch{display:none}

@media (max-width:860px){
  .hero-inner{grid-template-columns:1fr;padding:40px 20px 110px}
  .sun{width:220px;grid-row:1;justify-self:start}
  .feeds{grid-template-columns:repeat(2,1fr)}
  .sections{grid-template-columns:repeat(3,1fr)}
  .app{grid-template-columns:1fr;height:auto;min-height:calc(100dvh - 62px)}
  .switch{display:flex;gap:8px;padding:10px 16px;background:var(--sand);border-bottom:2px solid var(--line);position:sticky;top:0;z-index:2}
  .switch button{flex:1;border:2px solid var(--line);background:var(--paper);border-radius:999px;padding:8px;font-weight:700;color:var(--ink)}
  .switch button[aria-pressed="true"]{background:var(--night);color:#fff;border-color:var(--night)}
  .chat{border-right:0;height:calc(100dvh - 62px - 58px)}
  body.show-side .chat{display:none}
  body:not(.show-side) .side{display:none}
  .site-head{padding:10px 16px}.logo{font-size:18px}
  .messages,.composer{padding-left:16px;padding-right:16px}
}
@media (max-width:480px){
  .feeds{grid-template-columns:1fr}
  .sections{grid-template-columns:repeat(2,1fr)}
  .site-nav a{padding:6px 10px}
  .logo span.txt{display:none}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

export function Layout(props: { title: string; children: any; role?: "tourist" | "business"; active?: "tourist" | "business" }) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{props.title}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Limelight&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </head>
      <body data-role={props.role}>
        <header class="site-head">
          <a class="logo" href="/">
            <span class="logo-sun" aria-hidden="true"></span>
            <span class="txt">Miami Local Guide</span>
          </a>
          <nav class="site-nav">
            <a href="/tourist" aria-current={props.active === "tourist" ? "page" : undefined}>Tourist</a>
            <a href="/business" aria-current={props.active === "business" ? "page" : undefined}>Business</a>
          </nav>
        </header>
        {props.children}
        {props.role ? <script src="/static/chat.js" defer></script> : null}
      </body>
    </html>
  );
}
