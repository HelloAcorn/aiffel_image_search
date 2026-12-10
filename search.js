// 브라우저 안에서만 도는 아주 단순한 키워드 검색.
// 검색어를 공백으로 나눈 뒤, 각 단어를 제목·키워드·노드·설명·파일명과 비교해 점수를 더한다.
// 키워드와 파일명은 검색에만 쓰고 화면에는 보여 주지 않는다.

const $q = document.getElementById("q");
const $grid = document.getElementById("grid");
const $status = document.getElementById("status");
let items = [];

const norm = (s) => s.toLowerCase().normalize("NFC").replace(/[\s\-_:·()"'.,]+/g, "");

// 글자 2개씩 묶은 집합의 겹침 비율(Dice). "병렬" ↔ "병렬화"처럼 비슷한 말에 부분 점수를 준다.
function bigrams(s) {
  const out = new Set();
  if (s.length < 2) { if (s) out.add(s); return out; }
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}
function dice(a, b) {
  const A = bigrams(a), B = bigrams(b);
  if (!A.size || !B.size) return 0;
  let n = 0;
  for (const x of A) if (B.has(x)) n++;
  return (2 * n) / (A.size + B.size);
}

function scoreItem(item, terms) {
  const title = norm(item.title);
  const desc = norm(item.description);
  const file = norm(item.file);
  const nodes = [].concat(item.node || []).map(norm); // 노드는 하나(문자열) 또는 여러 개(배열)
  const kws = item.keywords.map(norm);
  let total = 0;

  for (const t of terms) {
    let best = 0;
    if (title === t) best = Math.max(best, 10);
    else if (title.includes(t)) best = Math.max(best, 6);

    kws.forEach((k) => {
      let s = 0;
      if (k === t) s = 8;
      else if (k.includes(t)) s = 5 * Math.min(1, t.length / k.length + 0.4);
      else if (t.includes(k) && k.length >= 2) s = 4;
      else {
        const d = dice(t, k);
        if (d >= 0.5) s = 3 * d;
      }
      best = Math.max(best, s);
    });

    if (nodes.some((n) => n.includes(t) || t.includes(n))) best = Math.max(best, 4);
    if (desc.includes(t)) best = Math.max(best, 2);
    if (file.includes(t)) best = Math.max(best, 2);
    total += best;
  }
  return total;
}

function render(list) {
  $grid.innerHTML = "";
  for (const item of list) {
    const card = document.createElement("article");
    card.className = "card";
    const src = "gifs/" + encodeURIComponent(item.file);
    card.innerHTML = `
      <a class="img" href="${src}" title="눌러서 한 장씩 보기"><img loading="lazy" alt=""><span class="hint"></span></a>
      <div class="body">
        <div class="nodes"></div>
        <h2></h2>
        <p></p>
        <div class="meta"><a download>다운로드</a></div>
      </div>`;
    card.querySelector("img").src = src;
    card.querySelector("img").alt = item.title;
    const nodes = card.querySelector(".nodes");
    for (const n of [].concat(item.node || [])) {
      const chip = document.createElement("span");
      chip.className = "node";
      chip.textContent = "노드 " + n;
      chip.onclick = () => { $q.value = n; update(); };
      nodes.appendChild(chip);
    }
    if (!nodes.children.length) nodes.remove();
    card.querySelector("h2").textContent = item.title;
    card.querySelector("p").textContent = item.description;
    card.querySelector("a[download]").href = src;
    card.querySelector(".hint").textContent = item.frames > 1 ? `▶ ${item.frames}장 넘겨 보기` : "크게 보기";
    card.querySelector("a.img").onclick = (e) => { e.preventDefault(); openViewer(item); };
    $grid.appendChild(card);
  }
}

function update() {
  const raw = $q.value.trim();
  const url = new URL(location.href);
  if (raw) url.searchParams.set("q", raw); else url.searchParams.delete("q");
  history.replaceState(null, "", url);

  if (!raw) {
    $status.textContent = `전체 ${items.length}개`;
    render(items);
    return;
  }
  const terms = raw.split(/\s+/).map(norm).filter(Boolean);
  const ranked = items
    .map((it, i) => ({ it, i, s: scoreItem(it, terms) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.it);

  $status.textContent = ranked.length
    ? `"${raw}" 검색 결과 ${ranked.length}개 (비슷한 순)`
    : `"${raw}"와 맞는 GIF가 없습니다. 다른 키워드를 써 보세요.`;
  render(ranked);
}

// ---------- 프레임 뷰어 ----------
// 카드를 누르면 frames/<파일명>/01.png 부터 한 장씩 띄운다. 그림을 누르거나 → 키로 다음 장, ← 키로 이전 장.
// frames 값이 없는 항목(정지 이미지)은 원본 한 장만 크게 띄운다.
const $v = document.getElementById("viewer");
const $vImg = $v.querySelector(".v-img");
const $vTitle = $v.querySelector(".v-title");
const $vCount = $v.querySelector(".v-count");
const $vGif = $v.querySelector(".v-gif");
const $vBar = $v.querySelector(".v-bar i");
let vItem = null, vIdx = 0, vPlaying = false;

const frameSrc = (item, i) => {
  if (!(item.frames > 1)) return "gifs/" + encodeURIComponent(item.file);
  const stem = item.file.replace(/\.[^.]+$/, "");
  return `frames/${encodeURIComponent(stem)}/${String(i + 1).padStart(2, "0")}.png`;
};

function showFrame() {
  const n = vItem.frames > 1 ? vItem.frames : 1;
  vPlaying = false;
  $vImg.src = frameSrc(vItem, vIdx);
  $vCount.textContent = n > 1 ? `${vIdx + 1} / ${n}` : "";
  $vBar.style.width = ((vIdx + 1) / n * 100) + "%";
  $vGif.textContent = "▶ GIF 재생";
  $v.classList.toggle("single", n === 1);
  // 다음 장 미리 받아 두기
  if (vIdx + 1 < n) new Image().src = frameSrc(vItem, vIdx + 1);
}
function step(d) {
  const n = vItem.frames > 1 ? vItem.frames : 1;
  if (n === 1) return;
  vIdx = (vIdx + d + n) % n;
  showFrame();
}
function openViewer(item) {
  vItem = item; vIdx = 0;
  $vTitle.textContent = item.title;
  $v.querySelector(".v-dl").href = "gifs/" + encodeURIComponent(item.file);
  showFrame();
  $v.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeViewer() {
  $v.hidden = true;
  $vImg.removeAttribute("src");
  document.body.style.overflow = "";
}
$vImg.onclick = () => step(1);
$v.querySelector(".v-next").onclick = () => step(1);
$v.querySelector(".v-prev").onclick = () => step(-1);
$v.querySelector(".v-close").onclick = closeViewer;
$v.onclick = (e) => { if (e.target === $v) closeViewer(); };
$vGif.onclick = () => {
  if (vPlaying) { showFrame(); return; }
  vPlaying = true;
  $vImg.src = "gifs/" + encodeURIComponent(vItem.file);
  $vCount.textContent = "GIF";
  $vGif.textContent = "■ 한 장씩 보기";
};
document.addEventListener("keydown", (e) => {
  if ($v.hidden) return;
  if (e.key === "Escape") closeViewer();
  else if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); step(1); }
  else if (e.key === "ArrowLeft") step(-1);
});

// 데이터는 gifs.js(window.GIFS)에서 온다. fetch를 쓰지 않아 index.html을 더블클릭해 열어도 동작한다.
items = window.GIFS || [];
const q0 = new URL(location.href).searchParams.get("q");
if (q0) $q.value = q0;
$q.addEventListener("input", update);
update();
