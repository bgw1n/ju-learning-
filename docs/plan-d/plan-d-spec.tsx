import { Page, Section, Text, Callout, Table, Grid, ProsCons, Steps, Rows, Properties, Status, TableOfContents, Fragment, CSSProperties, ReactNode, ChangeEvent, useState } from "grok/canvas";

/* ---------- mock-UI palette: each mock paints its own filled surface, so it reads in light and dark ---------- */
const M = {
  bg: "#F4F8FF", card: "#FFFFFF", ink: "#1E2A3A", sub: "#5B6B80", line: "#D6E0EE",
  green: "#2E9E5B", greenSoft: "#DDF3E4", amber: "#E8A317", amberSoft: "#FCEFCF",
  red: "#D64545", redSoft: "#FADBDB", blue: "#2F6FDE", blueSoft: "#DCE8FD",
  grey: "#C5CEDA", greySoft: "#EEF1F5", gold: "#F5B301", meadow: "#DFF1E2",
};

function Device({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ background: M.bg, color: M.ink, border: "2px solid " + M.line, borderRadius: 20, overflow: "hidden", boxSizing: "border-box", width: "100%" }}>
      <div style={{ background: M.blue, color: "#FFFFFF", padding: "6px 14px", fontSize: 12, display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span>{title}</span>
        <span>mockup, sample numbers</span>
      </div>
      <div style={{ padding: 16 }}>{children}</div>
    </div>
  );
}

const flexRow = (extra?: CSSProperties): CSSProperties => ({ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", ...extra });

function chip(text: string, bg: string, fg: string) {
  return <span style={{ background: bg, color: fg, borderRadius: 12, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>{text}</span>;
}

function bar(pct: number, color: string) {
  return (
    <div style={{ background: M.greySoft, borderRadius: 6, height: 10, width: "100%" }}>
      <div style={{ background: color, borderRadius: 6, height: 10, width: pct + "%" }} />
    </div>
  );
}

function box(children: ReactNode, extra?: CSSProperties) {
  return <div style={{ background: M.card, border: "1px solid " + M.line, borderRadius: 14, padding: 12, boxSizing: "border-box", ...extra }}>{children}</div>;
}

type StopState = "done" | "next" | "todo" | "locked";

function tile(pic: string, word: string, tag: string, state: StopState) {
  const ring = state === "done" ? M.green : state === "next" ? M.blue : M.grey;
  const fill = state === "done" ? M.greenSoft : state === "next" ? M.blueSoft : M.greySoft;
  return (
    <div key={word} style={{ flex: "1 1 92px", minWidth: 88, maxWidth: 140, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
      <div style={{ position: "relative", width: 76, height: 76, borderRadius: 38, background: fill, border: "4px solid " + ring, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, opacity: state === "locked" ? 0.55 : 1, boxSizing: "border-box" }}>
        {pic}
        {state === "done" ? <div style={{ position: "absolute", right: -6, top: -6, width: 26, height: 26, borderRadius: 13, background: M.green, color: "#FFFFFF", fontSize: 16, lineHeight: "26px", fontWeight: 700 }}>✓</div> : null}
      </div>
      <div style={{ fontSize: 14, fontWeight: 600 }}>{word}</div>
      <div style={{ fontSize: 11, color: M.sub }}>{tag}</div>
      {state === "next" ? <div style={{ background: M.green, color: "#FFFFFF", borderRadius: 12, padding: "4px 16px", fontWeight: 700, fontSize: 16 }}>Go!</div> : null}
    </div>
  );
}

function coinGrid(filled: number) {
  const cells: ReactNode[] = [];
  for (let i = 0; i < 100; i++) {
    cells.push(<div key={i} style={{ aspectRatio: "1", borderRadius: "50%", background: i < filled ? M.gold : M.greySoft, border: "1px solid " + (i < filled ? M.amber : M.line), boxSizing: "border-box" }} />);
  }
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(10, minmax(0, 1fr))", gap: 3, width: "100%", maxWidth: 230 }}>{cells}</div>;
}

function weekStrip(days: { d: string; v: string }[]) {
  return (
    <div style={flexRow({ justifyContent: "space-between", gap: 6 })}>
      {days.map((x) => (
        <div key={x.d} style={{ textAlign: "center", flex: "1 1 40px" }}>
          <div style={{ fontSize: 11, color: M.sub }}>{x.d}</div>
          <div style={{ fontSize: 26, lineHeight: "34px" }}>{x.v}</div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Plan A mocks ---------- */
function mockADaily() {
  return (
    <Device title="Dorian · Today's Mission (after he logs in)">
      <div style={flexRow({ justifyContent: "space-between" })}>
        <div style={{ fontSize: 24, fontWeight: 700 }}>☀️ Today's Mission</div>
        <div style={{ fontSize: 22 }}>🔊</div>
      </div>
      <div style={{ fontSize: 13, color: M.sub, margin: "2px 0 14px" }}>Tap any picture you like, or press Go! Stars: 2 of 5</div>
      <div style={flexRow({ alignItems: "flex-start", justifyContent: "center", gap: 8 })}>
        {tile("☀️", "Warm-up", "start", "done")}
        {tile("🌱", "Sight words", "new: four, five, here", "done")}
        {tile("🎵", "Rhyme", "review", "next")}
        {tile("🔧", "Fix-it", "a tricky one", "todo")}
        {tile("🎁", "Pick a game", "bonus", "todo")}
      </div>
      <div style={{ marginTop: 14 }}>
        {box(
          <div style={flexRow({ justifyContent: "space-between" })}>
            <span style={{ fontSize: 15 }}>🧰 Finish all 5 to open the treasure box</span>
            <span style={{ fontSize: 13, color: M.sub }}>Free play is always there: 🏠</span>
          </div>
        )}
      </div>
    </Device>
  );
}

function mockAKid() {
  return (
    <Device title="Dorian · My Stars">
      <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>⭐ My Stars</div>
      {box(
        <div>
          {weekStrip([{ d: "Mon", v: "⭐" }, { d: "Tue", v: "⭐" }, { d: "Wed", v: "⭐" }, { d: "Thu", v: "3/5" }, { d: "Fri", v: "·" }, { d: "Test", v: "📝" }])}
          <div style={{ marginTop: 6, fontSize: 18 }}>🔥 3 days in a row</div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div style={flexRow({ alignItems: "flex-start", gap: 14 })}>
          {coinGrid(42)}
          <div style={{ flex: "1 1 120px" }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>🪙 42</div>
            <div style={{ fontSize: 13, color: M.sub }}>Each row is 10. Fill 10 rows for the treasure!</div>
            <div style={{ fontSize: 22, marginTop: 6 }}>🏆 🔊</div>
          </div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div>
          <div style={{ fontSize: 12, color: M.sub, marginBottom: 6 }}>Game stars (already on the site today)</div>
          <div style={flexRow({ gap: 14, fontSize: 22 })}>
            <span>🔤⭐⭐</span><span>👀⭐</span><span>🧱⭐⭐⭐</span><span>🎵⭐</span><span>🔢⭐⭐</span>
          </div>
        </div>
      )}
    </Device>
  );
}

function workRow(n: string, title: string, why: string, tip: string, action: string) {
  return (
    <div key={n} style={{ ...flexRow({ alignItems: "flex-start", gap: 10 }), padding: "8px 0", borderTop: "1px solid " + M.line }}>
      <div style={{ width: 26, height: 26, borderRadius: 13, background: M.redSoft, color: M.red, fontWeight: 700, textAlign: "center", lineHeight: "26px" }}>{n}</div>
      <div style={{ flex: "1 1 220px" }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
        <div style={{ fontSize: 12, color: M.sub }}>{why}</div>
        <div style={{ fontSize: 13 }}>{tip}</div>
      </div>
      <div style={{ background: M.blue, color: "#FFFFFF", borderRadius: 8, padding: "5px 10px", fontSize: 12, fontWeight: 600 }}>{action}</div>
    </div>
  );
}

function tabBar(tabs: string[], active: number) {
  return (
    <div style={flexRow({ gap: 6, borderBottom: "2px solid " + M.line, paddingBottom: 0 })}>
      {tabs.map((t, i) => (
        <div key={t} style={{ padding: "6px 12px", fontSize: 13, fontWeight: 600, color: i === active ? M.blue : M.sub, borderBottom: i === active ? "3px solid " + M.blue : "3px solid transparent", marginBottom: -2 }}>{t}</div>
      ))}
    </div>
  );
}

function mockAParent() {
  return (
    <Device title="Grown-up page · Dorian (new top of page, no scrolling to find the answer)">
      <div style={flexRow({ justifyContent: "space-between", marginBottom: 10 })}>
        <div style={flexRow({ gap: 6 })}>{chip("Dorian", M.blue, "#FFFFFF")}{chip("Julianna", M.greySoft, M.ink)}{chip("Family", M.greySoft, M.ink)}</div>
        <div style={{ fontSize: 13, color: M.sub }}>⚙ Settings: backup, voice, recordings, ideas</div>
      </div>
      <div style={flexRow({ alignItems: "stretch", gap: 10 })}>
        {box(<div><div style={{ fontSize: 12, color: M.sub }}>This week</div><div style={{ fontSize: 22, fontWeight: 700 }}>4 of 6 days</div><div style={{ fontSize: 13 }}>🔥 3 day streak</div></div>, { flex: "1 1 150px" })}
        {box(<div><div style={{ fontSize: 12, color: M.sub }}>Today's mission</div><div style={{ fontSize: 22, fontWeight: 700 }}>3 of 5 done</div>{bar(60, M.green)}</div>, { flex: "1 1 150px" })}
        {box(<div><div style={{ fontSize: 12, color: M.sub }}>Paper tokens</div><div style={{ fontSize: 22, fontWeight: 700 }}>10 to hand out</div><div style={{ fontSize: 12, color: M.blue, fontWeight: 600 }}>Mark as given · total 42 of 100</div></div>, { flex: "1 1 150px" })}
      </div>
      <div style={{ height: 10 }} />
      {box(
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Work on this next</div>
          {workRow("1", "Sight word: here", "Missed first try 4 of the last 6 times", "Read it on 3 sticky notes around the house.", "Add to tomorrow")}
          {workRow("2", "How many more make 10?", "Ten-frame rounds: 5 of 10 right", "Use 10 coins: hide some, he says how many.", "Add to tomorrow")}
          {workRow("3", "Take away from 7", "Missed 3 of the last 4", "Eat 7 grapes, take some away, count what is left.", "Add to tomorrow")}
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(<div style={flexRow({ gap: 8 })}><span style={{ fontWeight: 700, fontSize: 14 }}>Going well</span>{chip("Letter sounds s a t m p n", M.greenSoft, M.green)}{chip("Count to 30", M.greenSoft, M.green)}{chip("Rhyme", M.greenSoft, M.green)}</div>)}
      <div style={{ height: 10 }} />
      {tabBar(["Overview", "Reading", "Math", "Tokens", "Settings"], 0)}
      <div style={{ fontSize: 13, padding: "8px 2px", color: M.sub, lineHeight: 1.9 }}>
        ▸ Sight words: 9 known, 3 learning<br />
        ▸ Letters and Build a word: levels and stars<br />
        ▸ Counting and adding: level and tricky facts<br />
        ▸ Each tab opens its tables, collapsed by default
      </div>
    </Device>
  );
}

/* ---------- Plan B mocks ---------- */
function mockBMap() {
  const pts: number[][] = [[50, 215], [145, 120], [250, 200], [350, 105], [450, 195], [525, 70]];
  const info: string[][] = [["☀️", "Camp", "done"], ["🌲", "Word Woods", "done"], ["⛰️", "Number Hills", "done"], ["🌊", "Rhyme River", "next"], ["🌉", "Fix-it Bridge", "locked"], ["🏝️", "Treasure", "locked"]];
  const d = "M " + pts.map((p) => p[0] + " " + p[1]).join(" L ");
  return (
    <Device title="Dorian · Adventure Map (today)">
      <svg viewBox="0 0 580 290" width="100%" role="img" aria-label="A map with six stops. The first three are done, the fourth is next, the last two are locked.">
        <rect x="0" y="0" width="580" height="290" rx="16" fill={M.meadow} />
        <path d={d} fill="none" stroke={M.sub} strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
        {pts.map((p, i) => {
          const st = info[i][2];
          const fill = st === "done" ? M.greenSoft : st === "next" ? M.blueSoft : M.greySoft;
          const ring = st === "done" ? M.green : st === "next" ? M.blue : M.grey;
          return (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r="29" fill={fill} stroke={ring} strokeWidth="4" />
              <text x={p[0]} y={p[1] + 11} textAnchor="middle" fontSize="30">{info[i][0]}</text>
              <text x={p[0]} y={p[1] + 54} textAnchor="middle" fontSize="13" fill={M.ink}>{info[i][1]}</text>
              {st === "done" ? <text x={p[0] + 24} y={p[1] - 22} textAnchor="middle" fontSize="20" fill={M.green}>✓</text> : null}
              {st === "next" ? (
                <g>
                  <rect x={p[0] - 28} y={p[1] - 72} width="56" height="28" rx="14" fill={M.green} />
                  <text x={p[0]} y={p[1] - 52} textAnchor="middle" fontSize="17" fontWeight="700" fill="#FFFFFF">Go!</text>
                </g>
              ) : null}
              {st === "locked" ? <text x={p[0] + 22} y={p[1] - 22} textAnchor="middle" fontSize="16">🔒</text> : null}
            </g>
          );
        })}
      </svg>
      <div style={{ fontSize: 13, color: M.sub, marginTop: 8 }}>Stops open in order. Tap a stop right away, or wait for the voice. Free play opens at Treasure.</div>
    </Device>
  );
}

function mockBKid() {
  const stones: ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const done = i < 4;
    stones.push(
      <div key={i} style={{ flex: "1 1 40px", minWidth: 36, textAlign: "center" }}>
        <div style={{ height: 40, borderRadius: 20, background: done ? M.gold : M.greySoft, border: "2px solid " + (done ? M.amber : M.line), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, boxSizing: "border-box" }}>{(i + 1) * 10}</div>
      </div>
    );
  }
  return (
    <Device title="Dorian · Treasure Trail">
      <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>🗺️ Treasure Trail</div>
      {box(
        <div>
          <div style={{ fontSize: 13, color: M.sub, marginBottom: 6 }}>Each stone is 10 coins. 100 coins opens the treasure! 🔊</div>
          <div style={flexRow({ gap: 4, flexWrap: "wrap", alignItems: "stretch" })}>{stones}<div style={{ fontSize: 34 }}>🏆</div></div>
          <div style={{ fontSize: 14, marginTop: 6 }}>🪙 42 coins: 4 stones done, 6 to go</div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div>
          <div style={{ fontSize: 12, color: M.sub, marginBottom: 4 }}>This week's islands</div>
          {weekStrip([{ d: "Mon", v: "🏝️" }, { d: "Tue", v: "🏝️" }, { d: "Wed", v: "🏝️" }, { d: "Thu", v: "🚩" }, { d: "Fri", v: "🔒" }, { d: "Test", v: "🏰" }])}
          <div style={{ fontSize: 16, marginTop: 4 }}>👣 3 days of footprints</div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(<div style={flexRow({ gap: 10, fontSize: 28 })}><span style={{ fontSize: 12, color: M.sub }}>Sticker book</span><span>🐶</span><span>🐱</span><span>🦄</span><span>🐢</span><span style={{ opacity: 0.3 }}>🐠</span><span style={{ opacity: 0.3 }}>🦋</span></div>)}
    </Device>
  );
}

type Heat = { skill: string; cells: string[]; next?: string };
const HEAT: Heat[] = [
  { skill: "Sight words: this week (four, five, here)", cells: ["n", "n", "r", "a", "r", "n"], next: "Practice here" },
  { skill: "Sight words: earlier weeks", cells: ["g", "g", "g", "a", "g", "n"] },
  { skill: "Letter sounds", cells: ["g", "n", "g", "g", "g", "n"] },
  { skill: "Build a word", cells: ["a", "a", "g", "n", "a", "n"] },
  { skill: "Counting", cells: ["g", "g", "g", "g", "n", "n"] },
  { skill: "Adding to 10", cells: ["a", "n", "a", "g", "a", "n"] },
  { skill: "Take away", cells: ["r", "n", "r", "n", "a", "n"], next: "Take away from 7" },
  { skill: "Ten frames (new game)", cells: ["n", "n", "n", "n", "n", "n"], next: "Needs the new game" },
];
const HEAT_COLORS: { [k: string]: string } = { g: M.green, a: M.amber, r: M.red, n: M.greySoft };

function mockBParent() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <Device title="Grown-up page · Dorian · Skills grid">
      <div style={flexRow({ gap: 8, marginBottom: 10 })}>
        {chip("Work on: here", M.redSoft, M.red)}{chip("Work on: take away from 7", M.redSoft, M.red)}{chip("Work on: ten frames (new)", M.amberSoft, M.ink)}
        <span style={{ fontSize: 13, color: M.sub }}>Map today: 3 of 6 stops · coins 42 of 100</span>
      </div>
      {box(
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2.4fr) repeat(6, minmax(0, 1fr))", gap: 4, alignItems: "center" }}>
            <div />
            {days.map((x) => <div key={x} style={{ fontSize: 11, color: M.sub, textAlign: "center" }}>{x}</div>)}
            {HEAT.map((r) => (
              <Fragment key={r.skill}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{r.skill}{r.next ? <span style={{ color: M.red }}> ◂ {r.next}</span> : null}</div>
                {r.cells.map((c, i) => <div key={r.skill + i} style={{ height: 22, borderRadius: 5, background: HEAT_COLORS[c], border: c === "n" ? "1px dashed " + M.grey : "none" }} />)}
              </Fragment>
            ))}
          </div>
          <div style={flexRow({ gap: 12, marginTop: 10, fontSize: 12, color: M.sub })}>
            <span>■ <span style={{ color: M.green }}>strong</span></span><span>■ <span style={{ color: M.amber }}>getting there</span></span><span>■ <span style={{ color: M.red }}>needs work</span></span><span>□ not played</span>
          </div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div style={{ fontSize: 13 }}>
          <div style={{ fontWeight: 700 }}>Tap a square: Wed, Take away</div>
          <div style={{ color: M.sub }}>7 − 2 missed twice · 7 − 4 missed once · 7 − 3 right. Tip: use 7 grapes.</div>
        </div>,
        { border: "2px solid " + M.blue }
      )}
      <div style={{ fontSize: 13, color: M.sub, marginTop: 8 }}>⚙ Settings, backup, voice, recordings and ideas sit behind the gear, not above the grid.</div>
    </Device>
  );
}

/* ---------- Plan C mocks ---------- */
function mockCCoach() {
  return (
    <Device title="Dorian · Coach (today)">
      <div style={flexRow({ alignItems: "flex-start", gap: 12 })}>
        <div style={{ fontSize: 56 }}>🦉</div>
        <div style={{ flex: "1 1 180px", background: M.card, border: "2px solid " + M.line, borderRadius: 16, padding: 12 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>Great warm-up! 🔊</div>
          <div style={{ fontSize: 14 }}>Let's add one more ten-frame game. Then you pick.</div>
        </div>
      </div>
      <div style={{ marginTop: 12, ...flexRow({ gap: 8 }) }}>
        <span style={{ fontSize: 13, color: M.sub }}>Today:</span>
        {["●", "●", "●", "◐", "○", "○"].map((x, i) => <span key={i} style={{ fontSize: 24, color: i < 3 ? M.green : i === 3 ? M.blue : M.grey }}>{x}</span>)}
        <span style={{ fontSize: 12, color: M.sub }}>(coach may add 1 or 2)</span>
      </div>
      <div style={{ marginTop: 12 }}>
        {box(
          <div style={flexRow({ justifyContent: "space-between" })}>
            <div style={flexRow({ gap: 12 })}>
              <div style={{ fontSize: 44 }}>🔟</div>
              <div><div style={{ fontSize: 20, fontWeight: 700 }}>Ten frames</div><div style={{ fontSize: 12, color: M.sub }}>new this week · level 2</div></div>
            </div>
            <div style={{ background: M.green, color: "#FFFFFF", borderRadius: 14, padding: "10px 26px", fontWeight: 700, fontSize: 22 }}>Go!</div>
          </div>,
          { border: "3px solid " + M.blue }
        )}
      </div>
      <div style={{ marginTop: 10, fontSize: 13, color: M.sub }}>Coming up: 🎵 Rhyme, 🔧 a tricky word, 🎉 your pick</div>
    </Device>
  );
}

function ladder(pic: string, name: string, rung: number) {
  const rungs: ReactNode[] = [];
  for (let i = 3; i >= 1; i--) {
    rungs.push(<div key={i} style={{ height: 22, borderRadius: 6, background: i <= rung ? M.green : M.greySoft, border: "1px solid " + (i <= rung ? M.green : M.line), color: i <= rung ? "#FFFFFF" : M.sub, fontSize: 12, textAlign: "center", lineHeight: "22px", fontWeight: 700 }}>{i <= rung ? "⭐" : ""}</div>);
  }
  return (
    <div key={name} style={{ flex: "1 1 80px", minWidth: 72, display: "flex", flexDirection: "column", gap: 4, textAlign: "center" }}>
      {rungs}
      <div style={{ fontSize: 28 }}>{pic}</div>
      <div style={{ fontSize: 12, fontWeight: 600 }}>{name}</div>
    </div>
  );
}

function mockCKid() {
  return (
    <Device title="Dorian · My Ladders">
      <div style={flexRow({ alignItems: "flex-start", gap: 12, marginBottom: 12 })}>
        <div style={{ fontSize: 48 }}>🦉</div>
        <div style={{ flex: "1 1 180px", background: M.card, border: "2px solid " + M.line, borderRadius: 16, padding: 10 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>You climbed up in Counting! 🔊</div>
          <div style={{ fontSize: 13, color: M.sub }}>Next climb: Sight words</div>
        </div>
      </div>
      {box(<div style={flexRow({ alignItems: "flex-end", gap: 10 })}>{ladder("👀", "Words", 2)}{ladder("🔤", "Letters", 3)}{ladder("🔢", "Counting", 3)}{ladder("➕", "Adding", 1)}{ladder("➖", "Take away", 1)}</div>)}
      <div style={{ height: 10 }} />
      {box(<div style={flexRow({ justifyContent: "space-between" })}><span style={{ fontSize: 16 }}>🔥 3 days · 🪙 42</span><span style={{ fontSize: 13, color: M.sub }}>Each ladder has 3 steps. A step is 2 good rounds.</span></div>)}
    </Device>
  );
}

type Skill = { name: string; light: string; trend: string; pct: string; next: string };
const SKILLS: Skill[] = [
  { name: "Sight words, this week", light: "r", trend: "↗", pct: "40%", next: "Say here, four, five. Read on sticky notes." },
  { name: "Sight words, earlier", light: "g", trend: "→", pct: "92%", next: "Keep going" },
  { name: "Letter sounds", light: "g", trend: "→", pct: "95%", next: "Add b and u next" },
  { name: "Build a word", light: "a", trend: "↗", pct: "74%", next: "Do 3 -ug words aloud" },
  { name: "Counting", light: "g", trend: "↗", pct: "90%", next: "Count by 10s to 100" },
  { name: "Adding to 10", light: "a", trend: "→", pct: "70%", next: "Use 10 coins" },
  { name: "Take away", light: "r", trend: "↘", pct: "50%", next: "Take away from 7 with grapes" },
  { name: "Ten frames", light: "n", trend: "", pct: "new", next: "Starts this week" },
];
const LIGHT_COLORS: { [k: string]: string } = { g: M.green, a: M.amber, r: M.red, n: M.grey };

function mockCParent() {
  return (
    <Device title="Grown-up page · Dorian · One-screen report card">
      <div style={flexRow({ alignItems: "flex-start", gap: 12 })}>
        <div style={{ flex: "3 1 330px" }}>
          {box(
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "20px minmax(0, 1.4fr) 28px 46px minmax(0, 2fr)", gap: 6, alignItems: "center", fontSize: 12 }}>
                <div /><div style={{ color: M.sub }}>Skill</div><div /><div style={{ color: M.sub }}>Week</div><div style={{ color: M.sub }}>Next step</div>
                {SKILLS.map((s) => (
                  <Fragment key={s.name}>
                    <div style={{ width: 16, height: 16, borderRadius: 8, background: LIGHT_COLORS[s.light] }} />
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 16 }}>{s.trend}</div>
                    <div>{s.pct}</div>
                    <div style={{ color: s.light === "r" ? M.red : M.sub }}>{s.next}</div>
                  </Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
        <div style={{ flex: "2 1 200px", display: "flex", flexDirection: "column", gap: 10 }}>
          {box(<div><div style={{ fontSize: 12, color: M.sub }}>Today</div><div style={{ fontWeight: 700, fontSize: 18 }}>Done: 6 of 6</div><div style={{ fontSize: 12 }}>Coach added 1 ten-frame round</div><div style={{ fontSize: 12, color: M.blue, fontWeight: 600, marginTop: 4 }}>Tokens: 10 + 3 effort = 13 · Mark as given</div></div>)}
          {box(<div><div style={{ fontWeight: 700, fontSize: 14 }}>Weekly summary</div><div style={{ fontSize: 12, color: M.sub }}>Week of Nov 30 · 5 of 6 days · 2 skills to work on at home</div><div style={{ background: M.blue, color: "#FFFFFF", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 600, marginTop: 6, textAlign: "center" }}>🖨 Print summary</div></div>)}
          {box(<div style={{ fontSize: 12, color: M.sub }}>▸ Details by game · ▸ Missed items · ▸ Levels and stars · ⚙ Settings</div>)}
        </div>
      </div>
    </Device>
  );
}

/* ---------- Plan D (your mix) mocks ---------- */
function mockDMap() {
  const pts: number[][] = [[62, 238], [172, 135], [292, 228], [406, 125], [500, 222], [566, 82]];
  const info: string[][] = [
    ["☀️", "Warm-up", "5 questions", "done"],
    ["🌱", "New skill", "four, five, here", "done"],
    ["🎵", "Review", "Rhyme", "next"],
    ["🔧", "Fix-it", "a tricky one", "locked"],
    ["🎮", "Bonus", "you pick", "locked"],
    ["🎁", "Treasure", "free play opens", "chest"],
  ];
  const d = "M " + pts.map((p) => p[0] + " " + p[1]).join(" L ");
  return (
    <Device title="Dorian · Today's Map (after his PIN)">
      <div style={flexRow({ justifyContent: "space-between", marginBottom: 8 })}>
        <div style={{ fontSize: 24, fontWeight: 700 }}>🗺️ Today's Map</div>
        <div style={flexRow({ gap: 12 })}>{chip("🪙 4 of 10 today", M.amberSoft, M.ink)}<span style={{ fontSize: 22 }}>🔊</span></div>
      </div>
      <svg viewBox="0 0 620 330" width="100%" role="img" aria-label="A map with five stops and a treasure chest. The first two stops are done, the third is next, the rest are locked.">
        <rect x="0" y="0" width="620" height="330" rx="18" fill="#D9ECFF" />
        <text x="330" y="52" fontSize="34" opacity="0.85">☁️</text>
        <text x="60" y="44" fontSize="28" opacity="0.85">☁️</text>
        <ellipse cx="130" cy="340" rx="300" ry="100" fill="#CBE9CF" />
        <ellipse cx="500" cy="350" rx="300" ry="110" fill="#B9E0C0" />
        <path d={d} fill="none" stroke={M.sub} strokeWidth="5" strokeDasharray="2 11" strokeLinecap="round" />
        {pts.map((p, i) => {
          const st = info[i][3];
          const fill = st === "done" ? M.greenSoft : st === "next" ? M.blueSoft : st === "chest" ? M.amberSoft : M.greySoft;
          const ring = st === "done" ? M.green : st === "next" ? M.blue : st === "chest" ? M.amber : M.grey;
          const r = st === "chest" ? 37 : 31;
          return (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={r} fill={fill} stroke={ring} strokeWidth="5" />
              <text x={p[0]} y={p[1] + 12} textAnchor="middle" fontSize={st === "chest" ? 38 : 32}>{info[i][0]}</text>
              <text x={p[0]} y={p[1] + r + 22} textAnchor="middle" fontSize="14" fontWeight="700" fill={M.ink}>{info[i][1]}</text>
              <text x={p[0]} y={p[1] + r + 38} textAnchor="middle" fontSize="12" fill={M.sub}>{info[i][2]}</text>
              {st !== "chest" ? (
                <g>
                  <circle cx={p[0] + 27} cy={p[1] + 25} r="12" fill={M.gold} stroke={M.amber} strokeWidth="2" />
                  <text x={p[0] + 27} y={p[1] + 30} textAnchor="middle" fontSize="14" fontWeight="700" fill={M.ink}>2</text>
                </g>
              ) : null}
              {st === "done" ? (
                <g>
                  <circle cx={p[0] + 25} cy={p[1] - 25} r="12" fill={M.green} />
                  <text x={p[0] + 25} y={p[1] - 19} textAnchor="middle" fontSize="16" fontWeight="700" fill="#FFFFFF">✓</text>
                </g>
              ) : null}
              {st === "next" ? (
                <g>
                  <rect x={p[0] - 32} y={p[1] - 80} width="64" height="32" rx="16" fill={M.green} />
                  <text x={p[0]} y={p[1] - 57} textAnchor="middle" fontSize="19" fontWeight="700" fill="#FFFFFF">Go!</text>
                </g>
              ) : null}
              {st === "locked" || st === "chest" ? <text x={p[0] - 26} y={p[1] - 22} textAnchor="middle" fontSize="17">🔒</text> : null}
            </g>
          );
        })}
      </svg>
      <div style={{ fontSize: 13, color: M.sub, marginTop: 8 }}>Each stop is worth 2 coins. The chest gives none: it opens free play. Tap a stop right away, or wait for the voice.</div>
    </Device>
  );
}

function mockDKid() {
  return (
    <Device title="Dorian · My Stars (progress)">
      <div style={flexRow({ justifyContent: "space-between", marginBottom: 8 })}>
        <div style={{ fontSize: 24, fontWeight: 700 }}>⭐ My Stars</div>
        <span style={{ fontSize: 22 }}>🔊</span>
      </div>
      {box(
        <div>
          {weekStrip([{ d: "Mon", v: "⭐" }, { d: "Tue", v: "⭐" }, { d: "Wed", v: "⭐" }, { d: "Thu", v: "2/5" }, { d: "Fri", v: "·" }, { d: "Test", v: "📝" }])}
          <div style={flexRow({ justifyContent: "space-between", marginTop: 8 })}>
            <span style={{ fontSize: 20, fontWeight: 700 }}>🔥 3 days in a row</span>
            <span style={{ fontSize: 18, letterSpacing: 2 }}>● ● ○ ○ ○</span>
          </div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div style={flexRow({ alignItems: "flex-start", gap: 16 })}>
          {coinGrid(42)}
          <div style={{ flex: "1 1 130px" }}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>🪙 42</div>
            <div style={{ fontSize: 13, color: M.sub, marginTop: 2 }}>Each row is 10 coins. Fill all 10 rows to open the big treasure!</div>
            <div style={{ fontSize: 14, marginTop: 8 }}>Today: 🪙 4 so far</div>
            <div style={{ fontSize: 26, marginTop: 6 }}>🏆 🔊</div>
          </div>
        </div>
      )}
    </Device>
  );
}

type HeatD = { skill: string; cells: string[]; next?: string };
const HEAT_D: HeatD[] = [
  { skill: "Sight words: this week", cells: ["a", "r", "r", "r", "f", "f"], next: "here" },
  { skill: "Sight words: earlier weeks", cells: ["g", "g", "g", "n", "f", "f"] },
  { skill: "Letter sounds", cells: ["g", "n", "g", "n", "f", "f"] },
  { skill: "Build a word", cells: ["a", "a", "g", "n", "f", "f"] },
  { skill: "Counting", cells: ["g", "g", "g", "n", "f", "f"] },
  { skill: "Adding to 10", cells: ["a", "n", "a", "a", "f", "f"] },
  { skill: "Take away", cells: ["r", "n", "r", "n", "f", "f"], next: "7 take away" },
  { skill: "Ten frames (new in release 2)", cells: ["n", "n", "n", "n", "f", "f"] },
];
const HEAT_D_COLORS: { [k: string]: string } = { g: M.green, a: M.amber, r: M.red, n: M.greySoft, f: M.card };

function mockDParent() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <Device title="Grown-up page · Dorian · everything important on one screen">
      <div style={flexRow({ justifyContent: "space-between", marginBottom: 10 })}>
        <div style={flexRow({ gap: 6 })}>{chip("Dorian", M.blue, "#FFFFFF")}{chip("Julianna", M.greySoft, M.ink)}{chip("Family", M.greySoft, M.ink)}</div>
        <div style={{ fontSize: 13, color: M.sub }}>⚙ Settings: backup, voice, recordings, ideas</div>
      </div>
      <div style={flexRow({ alignItems: "stretch", gap: 10 })}>
        {box(<div><div style={{ fontSize: 12, color: M.sub }}>This week</div><div style={{ fontSize: 22, fontWeight: 700 }}>3 of 6 days</div><div style={{ fontSize: 13 }}>🔥 3 day streak</div></div>, { flex: "1 1 150px" })}
        {box(<div><div style={{ fontSize: 12, color: M.sub }}>Today's map</div><div style={{ fontSize: 22, fontWeight: 700 }}>2 of 5 stops</div>{bar(40, M.green)}<div style={{ fontSize: 12, color: M.blue, fontWeight: 600, marginTop: 4 }}>Open next stop</div></div>, { flex: "1 1 150px" })}
        {box(<div><div style={{ fontSize: 12, color: M.sub }}>Paper tokens</div><div style={{ fontSize: 22, fontWeight: 700 }}>4 earned today</div><div style={{ fontSize: 12, color: M.blue, fontWeight: 600 }}>Mark as given · total 42 of 100</div></div>, { flex: "1 1 150px" })}
      </div>
      <div style={{ height: 10 }} />
      {box(
        <div>
          <div style={flexRow({ justifyContent: "space-between" })}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Work on this next</span>
            <span style={{ fontSize: 12, color: M.sub }}>Built from the red squares below, then amber</span>
          </div>
          {workRow("1", "Sight word: here", "Red on Tue, Wed and Thu", "Read it on 3 sticky notes around the house.", "Use for Fix-it")}
          {workRow("2", "Take away from 7", "Red on Mon and Wed", "Eat 7 grapes, take some away, count what is left.", "Use for Fix-it")}
          {workRow("3", "Adding to 10", "Amber on 3 of 4 days", "Use 10 coins: hide some, he says how many.", "Use for Fix-it")}
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div>
          <div style={flexRow({ justifyContent: "space-between", marginBottom: 8 })}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Skills this week</span>
            <span style={{ fontSize: 12, color: M.sub }}>Tap a square to see what he missed</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2.4fr) repeat(6, minmax(0, 1fr))", gap: 4, alignItems: "center" }}>
            <div />
            {days.map((x) => <div key={x} style={{ fontSize: 11, textAlign: "center", fontWeight: x === "Thu" ? 700 : 400, color: x === "Thu" ? M.blue : M.sub }}>{x === "Thu" ? "Thu (today)" : x}</div>)}
            {HEAT_D.map((r) => (
              <Fragment key={r.skill}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{r.skill}{r.next ? <span style={{ color: M.red }}> ◂ {r.next}</span> : null}</div>
                {r.cells.map((c, i) => <div key={r.skill + i} style={{ height: 22, borderRadius: 5, background: HEAT_D_COLORS[c], border: c === "n" ? "1px dashed " + M.grey : c === "f" ? "1px solid " + M.line : "none" }} />)}
              </Fragment>
            ))}
          </div>
          <div style={flexRow({ gap: 12, marginTop: 10, fontSize: 12, color: M.sub })}>
            <span>■ <span style={{ color: M.green }}>strong</span></span><span>■ <span style={{ color: M.amber }}>getting there</span></span><span>■ <span style={{ color: M.red }}>needs work</span></span><span>▫ not played yet</span><span>□ later this week</span>
          </div>
        </div>
      )}
      <div style={{ height: 10 }} />
      {box(
        <div style={{ fontSize: 13 }}>
          <div style={{ fontWeight: 700 }}>Wed, Take away</div>
          <div style={{ color: M.sub }}>7 − 2 missed twice · 7 − 4 missed once · 7 − 3 right.</div>
        </div>,
        { border: "2px solid " + M.blue }
      )}
      <div style={{ height: 10 }} />
      {tabBar(["Overview", "Reading", "Math", "Tokens", "Settings"], 0)}
      <div style={{ fontSize: 13, color: M.sub, padding: "8px 2px" }}>The old tables (letters, words, sight words, counting, adding, levels and stars) sit behind the Reading and Math tabs, collapsed.</div>
    </Device>
  );
}

/* ---------- parent page navigation: two clickable mocks ---------- */
type KidName = "Dorian" | "Julianna" | "Family";
type SecDef = { id: string; name: string; icon: string };
const KIDS: KidName[] = ["Dorian", "Julianna", "Family"];
const SECS: SecDef[] = [
  { id: "today", name: "Today", icon: "☀️" },
  { id: "week", name: "This week", icon: "📅" },
  { id: "skills", name: "Skills grid", icon: "🟩" },
  { id: "fixit", name: "Fix-it list", icon: "🔧" },
  { id: "tokens", name: "Tokens", icon: "🪙" },
  { id: "words", name: "Words & games", icon: "🔤" },
  { id: "money", name: "Money lessons", icon: "💵" },
  { id: "reports", name: "Reports & print", icon: "🖨️" },
  { id: "settings", name: "Settings", icon: "⚙️" },
];
const STATUS: { [kid: string]: { [id: string]: string } } = {
  Dorian: { today: "Map: 2 of 5 stops", week: "3 of 6 days, streak 3", skills: "2 red, 3 amber", fixit: "3 to practice", tokens: "4 to hand out", words: "9 sight words known", money: "2 activities done", reports: "Weekly summary ready", settings: "Backup: 6 days ago" },
  Julianna: { today: "Spelling test Friday", week: "4 of 5 days", skills: "1 red, 2 amber", fixit: "3 words to practice", tokens: "10 to hand out", words: "Compound words week", money: "Lesson 6 open", reports: "2 test results", settings: "Backup: 6 days ago" },
  Family: { money: "5 of 8 lessons done", settings: "Backup: 6 days ago" },
};
const WORK: { [kid: string]: string[][] } = {
  Dorian: [["Sight word: here", "Red on Tue, Wed and Thu", "Read it on 3 sticky notes around the house."], ["Take away from 7", "Red on Mon and Wed", "Eat 7 grapes, take some away, count what is left."], ["Adding to 10", "Amber on 3 of 4 days", "Use 10 coins: hide some, he says how many."]],
  Julianna: [["Word: absorb", "Missed 3 of the last 4", "Say it, spell it aloud, write it twice."], ["Word: finally", "Missed 2 of the last 3", "Find the double l, then write it in a sentence."], ["Math fact: 6 + 9", "Amber on 3 of 4 days", "Make 10 first, then add the rest."]],
};
const GRID: { [kid: string]: HeatD[] } = {
  Dorian: HEAT_D,
  Julianna: [
    { skill: "Spelling words", cells: ["a", "g", "a", "r", "f", "f"], next: "absorb" },
    { skill: "Math fact flash cards", cells: ["g", "a", "a", "n", "f", "f"] },
    { skill: "Reading speed", cells: ["a", "n", "g", "n", "f", "f"] },
    { skill: "Money lessons", cells: ["n", "g", "n", "n", "f", "f"] },
  ],
};

function secsFor(kid: KidName): SecDef[] {
  return kid === "Family" ? SECS.filter((s) => s.id === "money" || s.id === "settings") : SECS;
}

function navBtn(label: string, active: boolean, onClick: () => void) {
  return (
    <button type="button" onClick={onClick} style={{ background: active ? M.blue : M.greySoft, color: active ? "#FFFFFF" : M.ink, border: "none", borderRadius: 12, padding: "5px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{label}</button>
  );
}

function workStrip(kid: KidName) {
  const w = WORK[kid];
  if (!w) return null;
  return box(
    <div>
      <div style={{ fontSize: 12, color: M.sub, marginBottom: 4 }}>Work on this next (from the red squares)</div>
      <div style={flexRow({ gap: 6 })}>{w.map((x, i) => <span key={i}>{chip((i + 1) + " " + x[0], i < 2 ? M.redSoft : M.amberSoft, i < 2 ? M.red : M.ink)}</span>)}</div>
    </div>
  );
}

function listRows(items: string[]) {
  return <div style={{ fontSize: 13, lineHeight: 2, color: M.ink }}>{items.map((x) => <div key={x} style={{ borderTop: "1px solid " + M.line }}>▸ {x}</div>)}</div>;
}

function skillGrid(rows: HeatD[]) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2.4fr) repeat(6, minmax(0, 1fr))", gap: 4, alignItems: "center" }}>
        <div />
        {days.map((x) => <div key={x} style={{ fontSize: 11, textAlign: "center", color: x === "Thu" ? M.blue : M.sub, fontWeight: x === "Thu" ? 700 : 400 }}>{x}</div>)}
        {rows.map((r) => (
          <Fragment key={r.skill}>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{r.skill}{r.next ? <span style={{ color: M.red }}> ◂ {r.next}</span> : null}</div>
            {r.cells.map((c, i) => <div key={r.skill + i} style={{ height: 22, borderRadius: 5, background: HEAT_D_COLORS[c], border: c === "n" ? "1px dashed " + M.grey : c === "f" ? "1px solid " + M.line : "none" }} />)}
          </Fragment>
        ))}
      </div>
      <div style={flexRow({ gap: 12, marginTop: 8, fontSize: 12, color: M.sub })}><span>■ strong</span><span>■ getting there</span><span>■ needs work</span><span>▫ not played</span></div>
    </div>
  );
}

function secBody(kid: KidName, id: string): ReactNode {
  if (kid === "Family") {
    if (id === "money") {
      return (<div>{box(<div><div style={{ fontWeight: 700 }}>Family lessons: 5 of 8 done</div>{bar(62, M.green)}<div style={{ fontSize: 12, color: M.sub, marginTop: 6 }}>Unlock panel: open a lesson early, lock it again, or mark it done.</div></div>)}<div style={{ height: 8 }} />{listRows(["Lesson 6: open", "Lesson 7: locked", "Ask a grown-up flags (family): none"])}</div>);
    }
    return (<div>{listRows(["Backup: Save and Load progress, include recordings", "Back up to Grok Bot by email", "Voice settings", "Ideas and changes"])}</div>);
  }
  const dorian = kid === "Dorian";
  const work = WORK[kid] || [];
  switch (id) {
    case "today":
      return (
        <div style={flexRow({ alignItems: "stretch", gap: 10 })}>
          {box(<div><div style={{ fontSize: 12, color: M.sub }}>{dorian ? "Today's map" : "Today"}</div><div style={{ fontSize: 20, fontWeight: 700 }}>{dorian ? "2 of 5 stops" : "2 games played"}</div>{bar(dorian ? 40 : 50, M.green)}</div>, { flex: "1 1 140px" })}
          {box(<div><div style={{ fontSize: 12, color: M.sub }}>Needs you</div><div style={{ fontSize: 20, fontWeight: 700 }}>{dorian ? "1 flag" : "No flags"}</div><div style={{ fontSize: 12, color: M.sub }}>{dorian ? "Add it up, screen 3" : "Nothing asked for"}</div></div>, { flex: "1 1 140px" })}
        </div>
      );
    case "week":
      return (
        <div>
          {weekStrip([{ d: "Mon", v: "⭐" }, { d: "Tue", v: "⭐" }, { d: "Wed", v: "⭐" }, { d: "Thu", v: "●" }, { d: "Fri", v: "·" }, { d: "Test", v: "📝" }])}
          {[["Mon", 82, M.green], ["Tue", 64, M.amber], ["Wed", 71, M.amber]].map((x) => (
            <div key={String(x[0])} style={{ display: "grid", gridTemplateColumns: "36px minmax(0, 1fr) 40px", gap: 8, alignItems: "center", marginTop: 6 }}><span style={{ fontSize: 12 }}>{String(x[0])}</span><div>{bar(Number(x[1]), String(x[2]))}</div><span style={{ fontSize: 12 }}>{String(x[1])}%</span></div>
          ))}
        </div>
      );
    case "skills":
      return skillGrid(GRID[kid]);
    case "fixit":
      return (<div>{work.map((x, i) => workRow(String(i + 1), x[0], x[1], x[2], "Use for Fix-it"))}</div>);
    case "tokens":
      return (
        <div style={flexRow({ alignItems: "flex-start", gap: 14 })}>
          {coinGrid(42)}
          <div style={{ flex: "1 1 150px", fontSize: 13 }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{dorian ? "4 to hand out" : "10 to hand out"}</div>
            <div style={{ background: M.blue, color: "#FFFFFF", borderRadius: 8, padding: "5px 10px", fontWeight: 600, display: "inline-block", margin: "6px 0" }}>Mark as given</div>
            <div style={{ color: M.sub }}>Thu: +{dorian ? 4 : 10} not given yet<br />Wed: +10 given<br />Tue: +10 given<br />Total 42 of 100</div>
          </div>
        </div>
      );
    case "words":
      return listRows(dorian
        ? ["Levels and stars (17 games, open the next level)", "Sight words: 9 known, 3 learning", "Letters", "Words built", "Counting to 30", "Adding within 10", "Preview the games (18)", "Sticker book"]
        : ["Spelling summary and week by week", "Hints", "Words she keeps missing", "Words, most missed first", "What she typed (misspellings)", "Scores by day and by game", "Math fact flash cards", "Reading speed", "Sticker book"]);
    case "money":
      return listRows(dorian ? ["Dorian's own money activities: 2 done", "Unlocks as the Family finishes each lesson"] : ["Her own money activities: 3 done", "Unlocks as the Family finishes each lesson"]);
    case "reports":
      return listRows(dorian ? ["Print weekly summary", "Export results (CSV)"] : ["Print weekly summary", "Test results (2)", "Proctor mode: start the test", "Export results (CSV)"]);
    default:
      return listRows(["Backup: Save and Load progress, include recordings", "Back up to Grok Bot by email", "Voice settings", dorian ? "Record sounds" : "Ideas and changes", dorian ? "Ideas and changes" : "Clear results (asks to confirm)", dorian ? "Clear kindergarten results (asks to confirm)" : "Sticker book reset"]);
  }
}

function secHeading(kid: KidName, s: SecDef) {
  return (
    <div style={{ fontSize: 18, fontWeight: 700, margin: "4px 0 8px" }}>{s.icon} {s.name} <span style={{ fontSize: 12, color: M.sub, fontWeight: 400 }}>{(STATUS[kid] || {})[s.id]}</span></div>
  );
}

function NavMenuMock() {
  const [kid, setKid] = useState<KidName>("Dorian");
  const [sec, setSec] = useState<string>("today");
  const list = secsFor(kid);
  const cur = list.find((s) => s.id === sec) || list[0];
  return (
    <Device title="Option 1 · one menu and a dropdown (clickable)">
      <div style={flexRow({ justifyContent: "space-between", marginBottom: 10 })}>
        <div style={flexRow({ gap: 6 })}>{KIDS.map((k) => <span key={k}>{navBtn(k, k === kid, () => setKid(k))}</span>)}</div>
        <select value={cur.id} onChange={(e: ChangeEvent<HTMLSelectElement>) => setSec(e.target.value)} aria-label="Choose a section" style={{ fontSize: 14, fontWeight: 600, padding: "6px 10px", borderRadius: 10, border: "2px solid " + M.blue, background: M.card, color: M.ink }}>
          {list.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
        </select>
      </div>
      {workStrip(kid)}
      <div style={{ height: 10 }} />
      {box(<div>{secHeading(kid, cur)}{secBody(kid, cur.id)}</div>)}
      <div style={{ fontSize: 12, color: M.sub, marginTop: 8 }}>Try it: switch the kid, then pick a section from the menu. Only that section shows, and the Work on this next strip stays on top.</div>
    </Device>
  );
}

function NavTilesMock() {
  const [kid, setKid] = useState<KidName>("Dorian");
  const [open, setOpen] = useState<string>("");
  const [jump, setJump] = useState<boolean>(false);
  const list = secsFor(kid);
  const cur = list.find((s) => s.id === open);
  return (
    <Device title="Option 2 · tile home with sub-pages (clickable)">
      <div style={flexRow({ justifyContent: "space-between", marginBottom: 10 })}>
        <div style={flexRow({ gap: 6 })}>{KIDS.map((k) => <span key={k}>{navBtn(k, k === kid, () => { setKid(k); setOpen(""); })}</span>)}</div>
        {navBtn(jump ? "Jump menu: on (my pick)" : "Jump menu: off", jump, () => setJump(!jump))}
      </div>
      {cur ? (
        <div>
          <div style={flexRow({ justifyContent: "space-between", marginBottom: 8 })}>
            <button type="button" onClick={() => setOpen("")} style={{ background: M.card, color: M.ink, border: "2px solid " + M.line, borderRadius: 12, padding: "5px 12px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>← Back</button>
            {jump ? (
              <select value={cur.id} onChange={(e: ChangeEvent<HTMLSelectElement>) => setOpen(e.target.value)} aria-label="Jump to a section" style={{ fontSize: 14, fontWeight: 600, padding: "6px 10px", borderRadius: 10, border: "2px solid " + M.blue, background: M.card, color: M.ink }}>
                {list.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
              </select>
            ) : null}
          </div>
          {box(<div>{secHeading(kid, cur)}{secBody(kid, cur.id)}</div>)}
        </div>
      ) : (
        <div>
          {workStrip(kid)}
          <div style={{ height: 10 }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
            {list.map((s) => (
              <button key={s.id} type="button" onClick={() => setOpen(s.id)} style={{ textAlign: "left", background: M.card, color: M.ink, border: "1px solid " + M.line, borderRadius: 14, padding: 12, cursor: "pointer", minHeight: 92 }}>
                <div style={{ fontSize: 26 }}>{s.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: M.sub }}>{(STATUS[kid] || {})[s.id]}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      <div style={{ fontSize: 12, color: M.sub, marginTop: 8 }}>Try it: tap a tile to open it, then Back. Turn the jump menu on to hop between sections without going back.</div>
    </Device>
  );
}

/* ---------- today's parent page, as a stack in page order ---------- */
type Blk = { label: string; h: number; kind: string };
const TODAY_STACK: Blk[] = [
  { label: "Header, who's page (Julianna, Dorian, Family), jump links", h: 56, kind: "setup" },
  { label: "Save and Load progress buttons, backup reminder", h: 48, kind: "setup" },
  { label: "Back up to Grok Bot (address, steps)", h: 96, kind: "setup" },
  { label: "Ideas and changes (text box)", h: 112, kind: "setup" },
  { label: "Voice settings", h: 96, kind: "setup" },
  { label: "Dorian: Progress (counts only: answers, rounds)", h: 60, kind: "progress" },
  { label: "Record sounds", h: 96, kind: "setup" },
  { label: "Kindergarten: 18 Preview buttons", h: 104, kind: "setup" },
  { label: "Levels and stars table (17 games)", h: 300, kind: "progress" },
  { label: "Letters table", h: 190, kind: "progress" },
  { label: "Words built table", h: 170, kind: "progress" },
  { label: "Sight words table", h: 260, kind: "progress" },
  { label: "Counting to 30 strip", h: 90, kind: "progress" },
  { label: "Adding table", h: 190, kind: "progress" },
  { label: "Money activities, flags, clear button", h: 150, kind: "other" },
];

function todayStack() {
  return (
    <div style={{ background: M.bg, border: "2px solid " + M.line, borderRadius: 16, padding: 12, display: "flex", flexDirection: "column", gap: 4, color: M.ink, boxSizing: "border-box" }}>
      {TODAY_STACK.map((b) => (
        <div key={b.label} style={{ height: b.h * 0.5, minHeight: 20, background: b.kind === "setup" ? M.greySoft : b.kind === "progress" ? M.amberSoft : M.blueSoft, border: "1px solid " + M.line, borderRadius: 6, padding: "2px 8px", fontSize: 12, display: "flex", alignItems: "center", overflow: "hidden", boxSizing: "border-box" }}>{b.label}</div>
      ))}
      <div style={flexRow({ gap: 12, fontSize: 12, color: M.sub, marginTop: 4 })}>
        <span>Grey: setup and tools</span><span>Amber: progress tables</span><span>Blue: other</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Page
      title="Dorian's site update: daily page, progress and parent page"
      summary="Your mix (Plan D) comes first, with mockups and a two-release build outline. Plans A, B and C stay below for reference. Nothing on the live site has changed."
      width="wide"
    >
      <TableOfContents items={[
        { label: "Your mix (Plan D)", id: "plan-d" },
        { label: "What the site does today", id: "today" },
        { label: "Why the parent page scrolls", id: "scroll" },
        { label: "Plan A: Today's Mission", id: "plan-a" },
        { label: "Plan B: Adventure Map", id: "plan-b" },
        { label: "Plan C: Coach mode", id: "plan-c" },
        { label: "Side by side", id: "compare" },
        { label: "Recommendation", id: "recommend" },
        { label: "What I could not confirm", id: "unknown" },
      ]} />

      <Callout tone="info" lead="About the mockups">
        The screens below are pictures of ideas, not working pages. The numbers in them are made up. Dorian's real answers are saved inside the browser on his own device, so I could not read his actual weak spots. The real page would pick them from his missed answers.
      </Callout>

      <Section heading="Your mix (Plan D)" id="plan-d">
        <Text>Plan D takes your circled picks from all three plans. Dorian logs in to a map of 5 stops in order, each worth 2 coins, ending at a chest that gives no extra coins. You get one grown-up screen with the answer on top.</Text>
        <Table
          columns={["Piece", "Your choice", "Comes from"]}
          rows={[
            ["Daily page", "Map of stops in order: 5 stops, then a treasure chest", "Plan B, cut from 6 stops to 5"],
            ["Items chosen by", "Fixed slots: Warm-up, New skill, Review, Fix-it weak spot, Bonus game", "Plan A"],
            ["His progress view", "Week strip, streak and 100-coin grid", "Plan A"],
            ["Parent page", "Skills grid, 8 skills by day, with a Work on this next row on top", "Plan B (top row idea from A)"],
            ["Tokens", "2 per stop, 10 a day. The chest gives none.", "Plan A"],
            ["New data", "Daily record, token ledger and map state", "Plan B"],
            ["Build effort", "About 2 releases", "Plan B"],
            ["Free play", "Opens at the chest. A grown-up can open it or the next stop any time.", "A decision for you: this replaces the earlier note that free play is always one tap away"],
          ]}
        />
        <Grid columns={2}>
          {mockDMap()}
          {mockDKid()}
        </Grid>
        {mockDParent()}
        <Table
          columns={["Stop", "Coins", "How it is chosen"]}
          rows={[
            ["1 Warm-up", "2", "The Warm-up he already has: 5 mixed questions at his own levels."],
            ["2 New skill", "2", "From this week's newsletter focus. Reading on packet days 1, 3 and 5, math on days 2 and 4."],
            ["3 Review", "2", "A game from an earlier week he has not played in 3 or more days, from the opposite subject of the new skill."],
            ["4 Fix-it", "2", "His top weak spot: not yet mastered and missed first try at least twice in his last three answers. If he has none, a challenge one level up."],
            ["5 Bonus", "2", "He picks one of his 3 most played games."],
            ["Chest", "0", "Opens free play and says Mission done. A grown-up taps Mark as given to match the paper coins."],
          ]}
        />
        <Text>How a square gets its color (an idea to confirm): green is 85% or more right on the first try that day, amber is 60% to 84%, red is under 60% or the same item missed twice, and dashed means not played yet. Work on this next picks the skills that were red on 2 or more of the last 3 days he played, with the most missed item first, then amber if fewer than 3 are red.</Text>
        <Section heading="Parent page navigation" id="parent-nav">
          <Text>The screen above is what the Today and Skills grid sections show. This part decides how you move between sections. Both mockups are clickable and use example data: switch the kid, then use the menu or the tiles.</Text>
          <Grid columns={2}>
            <NavMenuMock />
            <NavTilesMock />
          </Grid>
          <Table
            columns={["Card on the parent page today", "New section", "Note"]}
            rows={[
              ["Who's page switch (Julianna, Dorian, Family) and Jump to links", "Top bar switcher", "The Jump to links are replaced by the menu or the tiles"],
              ["Dorian: Progress (counts only)", "Today and This week", "Becomes the top row"],
              ["Ask a grown-up flags (each kid and Family)", "Today", "Shown as Needs you"],
              ["Julianna: Practice these next", "Fix-it list", "Dorian gets the same list"],
              ["Julianna: Words she keeps missing", "Fix-it list", "Full list stays in Words & games"],
              ["Julianna: Spelling summary, Week by week, Scores by day, Scores by game", "This week and Words & games", "Summary on This week, tables in Words & games"],
              ["Julianna: Hints, Words most missed, What she typed, Math fact flash cards, Reading, Sticker book", "Words & games", "One tidy list of collapsed tables"],
              ["Dorian: Levels and stars, Letters, Words built, Sight words, Counting, Adding", "Words & games", "Open the next level stays here"],
              ["Dorian: Kindergarten Preview buttons (18)", "Words & games", "Grouped into one Preview list"],
              ["New: skills by day", "Skills grid", "Release 2"],
              ["New: paper token count", "Tokens", "Release 1"],
              ["Money & Economics (each kid), Family progress, lesson unlock panel", "Money lessons", "Family stays a third entry in the switcher"],
              ["Julianna: Test results, Proctor mode, Export results (CSV)", "Reports & print", "Plus the new weekly summary print"],
              ["Save and Load progress, backup reminder, include recordings", "Settings", "Backup"],
              ["Back up to Grok Bot (email)", "Settings", "Backup by email"],
              ["Ideas and changes, Voice settings, Record sounds", "Settings", "Same controls"],
              ["Clear results, Clear kindergarten results, Reset stickers", "Settings", "Still ask before clearing"],
            ]}
          />
          <ProsCons
            prosHeading="Option 1: pros"
            consHeading="Option 1: cons"
            pros={["Fastest to build and to use once you know the names", "Work on this next is always on top", "Nothing to scroll"]}
            cons={["A dropdown hides what is inside, so you must know where to look", "No at-a-glance status for the other sections", "Small targets on a phone"]}
          />
          <ProsCons
            prosHeading="Option 2: pros"
            consHeading="Option 2: cons"
            pros={["Each tile shows a one-line status, so the home screen is a dashboard", "Big tap targets, easy on a phone or tablet", "Every section is one tap away and has its own page"]}
            cons={["One extra tap to go back, unless the jump menu is on", "Takes more screen design than a menu", "Tile statuses need small calculations"]}
          />
          <Text>My pick: tiles on the home screen, plus the same list as a jump dropdown inside every sub-page. The tile home answers where to work and what is open without a click, and the jump menu removes the extra tap when you move between sections. Option 1 alone is cheaper, but it hides the status that makes this page useful.</Text>
        </Section>
        <Section heading="Release 1: the daily habit">
          <Steps steps={[
            { title: "Map after the PIN", detail: "5 stops and the chest, using the games he already has. Stops open in order, and the grown-up page can open the next one." },
            { title: "Fixed slots", detail: "Warm-up, New skill, Review, Fix-it, Bonus. Fix-it uses the ranked weak spot list and the game's existing bring-back-missed behavior. Add the missing sight-word weeks (Nov 23, Nov 30)." },
            { title: "Daily record, map state and token ledger", detail: "Saved with his progress as optional fields, so old backup files still load. 2 coins a stop, 10 a day." },
            { title: "Kid progress view", detail: "Week strip, streak and the 100-coin grid." },
            { title: "Parent page top row", detail: "This week, today's map, tokens with Mark as given, and Work on this next from the ranked weak spots. The navigation is the tile home with a jump menu (see Parent page navigation), and the old tables move into Words & games. No more long scrolling." },
          ]} />
        </Section>
        <Section heading="Release 2: the deeper tracking">
          <Steps steps={[
            { title: "Skills grid", detail: "8 skills by day, colored from first-try results, with a tap-a-square panel that shows the missed items. Needs a file that maps every game to one of the 8 skills." },
            { title: "Work on this next from the red squares", detail: "Replaces the release 1 ranking, so the top row and the grid always agree." },
            { title: "Fix-it focus rounds", detail: "At least 5 of 10 questions on the weak item and its look-alikes, with hints on. Some games may need changes to take a focus item." },
            { title: "Newsletter math games", detail: "Ten frames (how many more make 10), groups of 10 and counting by 10s to 100, so the New skill stop has content on math days." },
            { title: "Tune with real data", detail: "Check the color cutoffs and the Fix-it rule after a week or two of his real answers." },
          ]} />
        </Section>
      </Section>

      <Section heading="The earlier plans, for reference" id="reference">
        <Text>Plans A, B and C are unchanged below. Plan D takes its map from B, its slots, progress view and tokens from A, and its parent grid from B.</Text>
      </Section>

      <Section heading="What the site does today" id="today">
        <Properties items={[
          { label: "Live site", value: "https://bgw1n.github.io/ju-learning-/" },
          { label: "Code", value: "GitHub repo bgw1n/ju-learning-, a plain HTML and JavaScript site. Whatever is on main goes live." },
          { label: "Latest version", value: "v19.1, published Nov 16 (main 8ef927d). The last Dorian change was v18; v19 and v19.1 were Julianna's Reading Speed." },
          { label: "Kid login", value: "A Who's playing screen with a 4-digit PIN for each person. Dorian's PIN opens his home: Warm-up, Reading, Math, Move and Stars as big pictures." },
          { label: "Where progress lives", value: "In the browser's saved data on the device he plays on. The grown-up page reads from the same browser. A backup file, or the Back up to Grok Bot email, copies it elsewhere." },
        ]} />
        <Table
          columns={["Piece", "Already on the site", "Missing today"]}
          rows={[
            ["Games", "17 leveled games (letter sounds, build a word, sight words, count to 30, add it up, which has more, look and tap, rhyme, shapes, push or pull, take away, rhyme sort, who is it, sort, picture graph, yesterday and tomorrow, missing number) plus a Warm-up", "Nothing tells him which to play. No game for ten frames as how many more make 10, groups of 10, or counting by 10s to 100"],
            ["Daily habit", "Warm-up: 5 to 12 mixed questions, with a check mark on his home once it is done today", "It is one button among many. No agenda, no finish, no reward moment"],
            ["His progress", "Stars and levels per game (2 good rounds in a row, or 5 right in a row, open the next level), animal stickers", "No streak, no week view, no link to the paper tokens"],
            ["What he missed", "Every answer is saved with the item, right or wrong on the first try, tries and hints. The games already bring back letters he missed lately", "Nothing ranks his weak spots across games, and no round can focus on one item"],
            ["Sight words", "Weekly word files through the week of Nov 16 (one, two, three)", "Weeks of Nov 23 and Nov 30 (four, five, here) are not on the site yet"],
            ["Tokens", "The Money lessons use your numbers: about 10 tokens a day, 5 tokens is $1, 100 tokens buys the treasure", "The site does not count paper tokens at all"],
          ]}
        />
      </Section>

      <Section heading="Why the parent page scrolls" id="scroll">
        {todayStack()}
        <Text>Order taken from the page's code; heights are rough. Before any of Dorian's progress shows, the page shows backup, email, ideas and voice tools. The progress that does show is a long run of tables, and none of them says what to work on. Julianna's view already has a Practice these next card, and Dorian's has nothing like it.</Text>
      </Section>

      <Section heading="What every plan shares" id="shared">
        <Rows rows={[
          { title: "The daily page opens right after his PIN", detail: "Free play (today's home) stays one tap away, so he can still click around." },
          { title: "He can tap right away", detail: "The voice may say the stop's name, but any tap stops it and starts the game. Each game keeps its Go! cue." },
          { title: "Same weakness rule in every plan (new)", detail: "A word, letter or fact counts as a weak spot when he has not mastered it and missed it first try at least twice in his last three answers. Rank by most recent misses." },
          { title: "Matches the paper packet (new)", detail: "Packet days 1, 3 and 5 are reading and days 2 and 4 are math. The screen follows the same topic each day, and day 6 is a test-style mix." },
          { title: "New saved data (new)", detail: "A daily record per day (which stops, done or not, right and total) and a token ledger. Both ride along in Save progress as optional fields, so old backup files still load." },
          { title: "Tokens stay paper (new)", detail: "The site never hands out or takes tokens. It shows a count that you confirm with one tap, so it always matches the paper ones. The number per day is one setting you can change." },
        ]} />
      </Section>

      <Section heading="Plan A: Today's Mission" id="plan-a">
        <Text>One short checklist with five stops. Simple, predictable, and the fastest to build. He can do the stops in any order, so he still feels in charge.</Text>
        <Grid columns={2}>
          {mockADaily()}
          {mockAKid()}
        </Grid>
        {mockAParent()}
        <Table
          columns={["Stop", "How it is chosen"]}
          rows={[
            ["1 Warm-up", "The Warm-up he already has: 5 mixed questions at his own levels."],
            ["2 New skill", "From this week's newsletter focus (for Nov 30: four, five, here; letters b and u; ten frames and groups of 10). Reading on packet days 1, 3 and 5; math on days 2 and 4."],
            ["3 Review", "A game from an earlier week he has not played in 3 or more days. It takes the opposite subject of the new skill, so a math day gets a reading review."],
            ["4 Fix-it", "His top weak spot. At least 5 of the 10 questions are that item or its look-alikes, with hints on. If he has none, he gets a challenge: one level up in his best game."],
            ["5 Bonus", "He picks one of his 3 most played games. No pressure."],
            ["Finish", "Treasure box opens, the voice says Mission done, and the screen says to show a grown-up for tokens. Packet day 6 is a mixed test-style round instead of review and bonus."],
          ]}
        />
        <Table
          columns={["Piece", "Already there", "New in Plan A"]}
          rows={[
            ["Daily page", "Warm-up with a done check mark", "Mission screen, 5 stops, daily record"],
            ["Weak spots", "Per-item stats (misses, last 3 answers, known or not)", "A ranked list across all games and a round that focuses on one item"],
            ["Kid progress", "Stars per game, stickers", "Week strip, streak, 10 by 10 coin grid"],
            ["Parent page", "All current tables", "Summary at the top, 5 tabs, Settings tab for backup, voice, recordings and ideas"],
            ["Tokens", "Money lessons numbers", "Token ledger and a Mark as given button"],
          ]}
        />
        <Text>Tokens: 10 a day when all five stops are done (2 each). The 10 by 10 grid he sees is a hundred chart and a savings goal at once, and a grown-up decides when it fills.</Text>
        <ProsCons
          pros={["Smallest build, probably one release", "Reuses the Warm-up, levels and per-item stats that exist", "Easy for a pre-reader: five pictures and a Go!", "Parent summary and Work on this next solve the scrolling"]}
          cons={["Same shape every day, so it may feel plain after a few weeks", "A fixed 5 stops can be too short for a fast finisher", "Weak spot is only as good as the one Fix-it round"]}
        />
      </Section>

      <Section heading="Plan B: Adventure Map" id="plan-b">
        <Text>Today's agenda is a path on a map with six stops that open in order. A treasure trail ties the daily work to the 100-token treasure. It is the most fun, and the biggest build.</Text>
        <Grid columns={2}>
          {mockBMap()}
          {mockBKid()}
        </Grid>
        {mockBParent()}
        <Table
          columns={["Stop", "How it is chosen"]}
          rows={[
            ["Camp", "The existing Warm-up."],
            ["Word Woods and Number Hills", "One new skill each, from the newsletter focus: reading in the Woods, math on the Hills. On a test day (packet day 6) both are the test mix."],
            ["Rhyme River", "Review: the game he has gone longest without."],
            ["Fix-it Bridge", "His top weak spot, same rule as Plan A. Finishing it repairs the bridge and opens Treasure."],
            ["Treasure Island", "His bonus pick. It opens free play and the chest."],
            ["Order", "Stops open in order, so he cannot skip the hard one. If he gets stuck, a grown-up can open the next stop from the parent page."],
          ]}
        />
        <Table
          columns={["Piece", "Already there", "New in Plan B"]}
          rows={[
            ["Daily page", "Warm-up, game shelves", "Map screen, stop unlock order, map art for 6 stops"],
            ["Weak spots", "Per-item stats", "Same ranked list and a Fix-it round"],
            ["Kid progress", "Stars, stickers, levels", "Treasure Trail of 10 stones (10 coins each), footprints, week islands"],
            ["Parent page", "All current tables", "Skills grid: 8 skills by 6 days, colored by how he did, with the next step beside any red row and details when you tap a square"],
            ["Tokens", "Money lessons numbers", "Ledger plus the trail. 2 tokens a stop, 12 a day, up to 15 with the bridge bonus"],
          ]}
        />
        <ProsCons
          pros={["Most exciting for a kindergartener", "The 100-coin trail makes saving up for the treasure something he can see", "The skills grid shows a whole week at once"]}
          cons={["Biggest build, likely two releases (map art, unlock rules, grid)", "Stops in a fixed order can frustrate a child who likes to click around", "The grid is the busiest parent screen of the three"]}
        />
      </Section>

      <Section heading="Plan C: Coach mode" id="plan-c">
        <Text>A friendly coach gives him a playlist that gets longer or shorter based on how he does. It fits a child who finishes fast, and gives you a one-screen report card.</Text>
        <Grid columns={2}>
          {mockCCoach()}
          {mockCKid()}
        </Grid>
        {mockCParent()}
        <Table
          columns={["If the quick check goes", "The coach does this"]}
          rows={[
            ["Below 60% right first try", "Playlist of 4. Adds an easy build-up round with hints and no timer."],
            ["60% to 85%", "Playlist of 5 or 6, a mix of new, review and weak spot."],
            ["Above 85%", "Playlist of 7 or 8. Adds a challenge one level up and a second new-skill round."],
            ["Always", "A fun break after every 3 rounds, a Go! cue before each one, and a cap of 8 rounds."],
          ]}
        />
        <Table
          columns={["Piece", "Already there", "New in Plan C"]}
          rows={[
            ["Daily page", "Warm-up, levels that rise after good rounds", "A 3-question quick check, an adaptive playlist, a coach voice"],
            ["Weak spots", "Per-item stats", "A skill list that maps every game to a skill, with a traffic light per skill"],
            ["Kid progress", "Stars per game", "Ladders: 3 steps per skill, each step is 2 good rounds, plus a coach message"],
            ["Parent page", "All current tables", "One screen: 8 skills with a light, trend, % and next step, today's status, and a printable weekly summary"],
            ["Tokens", "Money lessons numbers", "Ledger. 10 base plus up to 5 for effort (finishing the weak spot, not being right), so it rewards trying. Up to 20 on a long day"],
          ]}
        />
        <Text>The printable weekly summary could also guide the next paper packet: it lists the words and facts to repeat, which I could use when I build the packet.</Text>
        <ProsCons
          pros={["Fits a fast finisher: more to do when he is strong, easier when he struggles", "Best parent screen: a traffic light and a next step for every skill, plus a printout", "Rewards effort, not just right answers"]}
          cons={["The adaptive rules need testing and a few weeks of tuning", "A playlist that changes is harder to predict, for him and for you", "Needs a skill map for every game, a new file to keep up to date"]}
        />
      </Section>

      <Section heading="Side by side" id="compare">
        <Table
          columns={["", "A: Today's Mission", "B: Adventure Map", "C: Coach mode"]}
          rows={[
            ["Daily page", "Checklist of 5 stops, any order", "Map of 6 stops, in order", "Playlist of 4 to 8 that adapts"],
            ["His progress view", "Week strip, streak, 100-coin grid", "Treasure Trail, footprints, stickers", "Skill ladders, coach message"],
            ["Parent page", "Summary on top, 5 tabs", "Skills grid, 8 skills by 6 days", "One-screen report card, printable"],
            ["Items chosen by", "Fixed slots: new, review, weak spot, bonus", "Same slots as map stops", "Quick check score, then the same slots"],
            ["Token tie-in", "10 a day, 2 per stop", "12 a day, up to 15, plus the trail", "10 base plus up to 5 effort"],
            ["New data", "Daily record, token ledger", "Daily record, ledger, map state", "Daily record, ledger, skill map, quick check scores"],
            ["Rough build effort (my estimate)", "About 1 release", "About 2 releases", "About 1 to 2 releases, plus tuning"],
            ["Fun for Dorian", "Medium", "High", "Medium to high"],
            ["Parent clarity", "High", "Medium", "Highest"],
            ["Main risk", "May feel plain", "Fixed order may frustrate him", "Adaptive rules need tuning"],
          ]}
        />
      </Section>

      <Section heading="Recommendation" id="recommend">
        <Callout lead="Go with Plan D, your mix, in two releases.">
          Plan D fixes all three problems and matches your picks. Release 1 gives Dorian the daily map, a streak and coins, and gives you a top row that says where to work, so it is useful on its own. Release 2 adds the skills grid and focused Fix-it rounds once there is real data to color it. It is more work than A alone, about two releases. The one thing to watch is stops in order, which a child who likes to click around may push against, so free play opens at the chest and you can open it early.
        </Callout>
        <Steps steps={[
          { title: "You confirm Plan D", detail: "Including the free play choice. Nothing on the live site changes until you do." },
          { title: "Preview first", detail: "The games bot builds it on a preview branch, with screenshots, and nothing goes live." },
          { title: "You say Publish", detail: "Only then does it go to the live site." },
        ]} />
      </Section>

      <Section heading="What I could not confirm" id="unknown">
        <Rows rows={[
          { title: "Dorian's real weak spots", detail: "His answers live in the browser on his device, which this box cannot read. All numbers in the mockups are made up." },
          { title: "Whether the games can focus on one item", detail: "The games weight letters he missed lately. I did not check each of the 17 games, and some may need changes to take a focus item." },
          { title: "Which devices he and you use", detail: "If he plays on a tablet and you check on a laptop, the grown-up page cannot see his data until you restore a backup. This matters most for the parent summary." },
          { title: "Ten frames", detail: "The v15 notes mention ten frames, but I did not find a game for how many more make 10, groups of 10 or counting by 10s." },
          { title: "Newer commits", detail: "I read the live site files and the games bot's chat history up to Nov 16. A newer change could exist that I did not see." },
        ]} />
      </Section>
    </Page>
  );
}



