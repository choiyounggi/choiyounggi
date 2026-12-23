// README 의 헤더와 프로젝트 그림(profile/art-*.svg)을 만든다.
// 실행: node scripts/gen-art.mjs
// 글꼴은 Google Fonts 에서 쓰는 글자만 받아 SVG 안에 넣는다. (Black Han Sans, Gothic A1 / OFL)
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'profile');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

// 라이트는 낮 경기, 다크는 야간 경기
const THEMES = {
  light: { sky: '#FFF3D9', card: '#FFF8EA', edge: '#F0DDB4', grass: '#6DB580', stripe: '#62A975', dirt: '#DDA36A', ink: '#26231F', sub: '#665C4E', pop: '#E4502A', prop: '#FFFFFF', ok: '#2F8052' },
  dark: { sky: '#141B34', card: '#1A2240', edge: '#2E3A63', grass: '#23604B', stripe: '#1F5644', dirt: '#8A5F3E', ink: '#F6EEDC', sub: '#B4BCD6', pop: '#FF8A4C', prop: '#2A3560', ok: '#6FD39A' },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function font(name, family, text) {
  const chars = [...new Set(text)].sort().join('');
  const res = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%3A/g, ':').replace(/%40/g, '@')}&text=${encodeURIComponent(chars)}`, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`글꼴 CSS 실패 ${family}: ${res.status}`);
  const urls = [...(await res.text()).matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`글꼴 파일이 1개가 아니다 ${family}: ${urls.length}`);
  const file = await fetch(urls[0]);
  if (!file.ok) throw new Error(`글꼴 파일 실패 ${family}: ${file.status}`);
  return `@font-face{font-family:${name};src:url(data:font/woff2;base64,${Buffer.from(await file.arrayBuffer()).toString('base64')})}`;
}

async function save(file, w, h, label, css, body) {
  const pick = (cls) => [...body.matchAll(new RegExp(`<text[^>]*class="${cls}[^"]*"[^>]*>([^<]*)`, 'g'))].map((m) => m[1]).join('');
  const plain = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const fonts = [await font('H', 'Black Han Sans', plain(pick('h')))];
  if (pick('b')) fonts.push(await font('B', 'Gothic A1:wght@600', plain(pick('b'))));
  writeFileSync(join(out, file), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<style>${fonts.join('')}
.h{font-family:H,'Apple SD Gothic Neo','Malgun Gothic',sans-serif}.b{font-family:B,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;font-weight:600}
.box{transform-box:fill-box;transform-origin:center}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
${body}
</svg>
`);
  console.log(file);
}

// 졸라맨. (x, y)는 발 위치, 팔다리는 끝점 좌표로 준다.
function man(t, x, y, { s = 1, arms = [[-14, -26], [14, -26]], legs = [[-10, 0], [10, 0]], cap = true, extra = '' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${t.ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
<path d="M0-52V-24M0-24L${legs[0]}M0-24L${legs[1]}"/>${arms.map((a) => `<path d="M0-45L${a}"/>`).join('')}
<circle cx="0" cy="-63" r="10" fill="${t.card}"/>${cap ? `<path d="M-11-66A11 11 0 0 1 11-66L20-65" fill="${t.pop}" stroke="${t.pop}" stroke-width="3"/>` : ''}${extra}</g>`;
}

const HEAD = {
  ko: { name: '최영기', big: ['반복되는 일은', '못 참는 개발자'], sub: '두 번까지는 직접, 세 번째부터는 도구가 합니다', balls: ['새벽 릴리즈', '데이터 추출', '블로그 정리'], hit: '딱!' },
  en: { name: 'Younggi Choi', big: ['I can’t stand', 'repetitive work'], sub: 'Twice by hand. The third time, a tool does it.', balls: ['release', 'data export', 'blog drafts'], hit: 'crack!' },
};

function header(lang, theme) {
  const t = THEMES[theme], c = HEAD[lang];
  const stars = [[70, 36], [330, 30], [420, 74], [505, 34], [806, 84], [700, 26], [452, 128]];
  const sky = theme === 'dark'
    ? stars.map(([x, y], i) => `<circle class="star" style="animation-delay:${-i * 0.7}s" cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.3}" fill="${t.ink}"/>`).join('') + `<circle cx="590" cy="48" r="22" fill="#F6E3A6"/><circle cx="581" cy="42" r="20" fill="${t.sky}"/>`
    : `<circle cx="590" cy="48" r="22" fill="#FFC24B"/><g class="cloud" fill="#FFFFFF"><ellipse cx="500" cy="52" rx="34" ry="11"/><ellipse cx="518" cy="43" rx="19" ry="12"/></g>`;
  const stripes = Array.from({ length: 6 }, (_, i) => `<path d="M${i * 160 - 20} 300L${i * 160 + 30} 236H${i * 160 + 110}L${i * 160 + 60} 300Z" fill="${t.stripe}"/>`).join('');
  const css = `
.star{animation:tw 3.5s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}
.cloud{animation:cl 24s ease-in-out infinite alternate}@keyframes cl{to{transform:translateX(60px)}}
.bx{animation:bx 3s linear infinite}.by{animation:by 3s linear infinite}
@keyframes bx{0%,14%{transform:translateX(44px);opacity:0}15%{transform:translateX(44px);opacity:1}44%{transform:translateX(-62px)}85%,99%{transform:translateX(270px);opacity:1}100%{transform:translateX(270px);opacity:0}}
@keyframes by{0%,15%{transform:translateY(-8px)}44%{transform:translateY(6px);animation-timing-function:cubic-bezier(.2,.6,.5,1)}85%,100%{transform:translateY(-230px)}}
.bat{transform-origin:0 0;animation:bat 3s infinite}@keyframes bat{0%,36%{transform:rotate(-96deg);animation-timing-function:ease-in}44%{transform:rotate(0)}54%,72%{transform:rotate(-165deg)}73%,100%{transform:rotate(-96deg)}}
.arm{transform-origin:0 0;animation:arm 3s infinite}@keyframes arm{0%,5%{transform:rotate(0)}10%{transform:rotate(70deg);animation-timing-function:ease-in}16%,45%{transform:rotate(-55deg)}70%,100%{transform:rotate(0)}}
.hit{animation:hit 3s infinite;opacity:0}@keyframes hit{0%,43%{opacity:0;transform:scale(.4)}46%{opacity:1;transform:scale(1.15)}58%{opacity:1;transform:scale(1)}66%,100%{opacity:0;transform:scale(1)}}
.l{opacity:0;animation:l 9s infinite step-end}.l0{opacity:1}@keyframes l{0%{opacity:1}33.33%,100%{opacity:0}}`;
  const long = lang === 'en';
  const body = `<defs><clipPath id="r"><rect width="860" height="300" rx="16"/></clipPath></defs><g clip-path="url(#r)">
<rect width="860" height="300" fill="${t.sky}"/>${sky}
<rect y="236" width="860" height="64" fill="${t.grass}"/>${stripes}
<ellipse cx="566" cy="262" rx="62" ry="13" fill="${t.dirt}"/><ellipse cx="772" cy="262" rx="46" ry="11" fill="${t.dirt}"/>
<text class="h" x="44" y="66" font-size="22" fill="${t.pop}">${c.name}</text>
<text class="h" x="42" y="122" font-size="${long ? 46 : 52}" fill="${t.ink}">${c.big[0]}</text>
<text class="h" x="42" y="176" font-size="${long ? 46 : 52}" fill="${t.ink}">${c.big[1]}</text>
<text class="b" x="45" y="211" font-size="16.5" fill="${t.sub}">${c.sub}</text>
${man(t, 556, 262, { s: 1.35, arms: [[17, -40], [15, -35]], legs: [[-15, 0], [15, 0]] })}
<g transform="translate(578 210)"><g class="bat"><path d="M0 0H20" stroke="${t.dirt}" stroke-width="5" stroke-linecap="round"/><path d="M20 0H56" stroke="${t.dirt}" stroke-width="10" stroke-linecap="round"/></g></g>
${man(t, 772, 262, { s: 1.35, arms: [[-15, -34]], legs: [[-13, 0], [10, 0]], cap: false })}
<g transform="translate(772 201)"><g class="arm"><path d="M0 0L-21-18" stroke="${t.ink}" stroke-width="6" stroke-linecap="round"/></g></g>
<g transform="translate(640 154)"><g class="hit box"><text class="h" font-size="30" fill="${t.pop}" text-anchor="middle">${c.hit}</text></g></g>
<g transform="translate(686 203)"><g class="bx"><g class="by"><circle r="8" fill="#FFFFFF" stroke="${theme === 'dark' ? '#C9402A' : t.ink}" stroke-width="2"/><path d="M-4-6Q0 0-4 6M4-6Q0 0 4 6" fill="none" stroke="${t.pop}" stroke-width="1.5"/>
${c.balls.map((b, i) => `<g class="l l${i}" style="animation-delay:${i * 3 - 9}s"><text class="b" y="-17" font-size="15" text-anchor="middle" fill="${t.ink}">${b}</text></g>`).join('')}</g></g></g>
</g>`;
  return save(`art-header${lang === 'en' ? '-en' : ''}-${theme}.svg`, 860, 300, `${c.name}. ${c.big.join(' ')}. ${c.sub}`, css, body);
}

const bubble = (t, x, y, w, txt, cls = '', color = t.ink) => `<g class="${cls}"><path d="M${x} ${y}h${w}a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-${w / 2 - 4}l-6 8-3-8h-${w / 2 - 5}a8 8 0 0 1-8-8v-14a8 8 0 0 1 8-8z" fill="${t.prop}" stroke="${t.ink}" stroke-width="2"/><text class="b" x="${x + w / 2}" y="${y + 20}" font-size="13" text-anchor="middle" fill="${color}">${esc(txt)}</text></g>`;

// 그림은 오른쪽 x 250~410, 바닥 y 150
const TILES = [
  { id: 'linkly', stack: 'Python · MLIR',
    ko: ['LLM이 읽고 쓰기 쉬운', '프로그래밍 언어'], en: ['A programming language', 'made easy for LLMs'],
    css: `.go{animation:go 3.2s infinite}@keyframes go{0%{transform:translateX(0);opacity:0}15%{opacity:1}45%{transform:translateX(44px);opacity:1}52%,100%{transform:translateX(44px);opacity:0}}.o{animation:o 3.2s infinite}@keyframes o{0%,55%{transform:translateX(-30px);opacity:0}70%,92%{transform:none;opacity:1}100%{opacity:0}}`,
    art: (t) => man(t, 272, 150, { arms: [[16, -38], [-12, -26]] })
      + `<g class="go"><rect x="288" y="98" width="22" height="26" rx="3" fill="${t.prop}" stroke="${t.ink}" stroke-width="2"/><path d="M293 106h12M293 112h8M293 118h10" stroke="${t.pop}" stroke-width="2"/></g>`
      + `<g class="o"><rect x="372" y="108" width="34" height="22" rx="4" fill="${t.pop}"/><text class="h" x="389" y="124" font-size="15" text-anchor="middle" fill="${t.card}">01</text></g>`
      + `<rect x="326" y="88" width="42" height="62" rx="6" fill="${t.ink}"/><circle cx="347" cy="106" r="6" fill="${t.pop}"/><path d="M336 124h22M336 134h22" stroke="${t.card}" stroke-width="3"/>` },
  { id: 'groundwork', stack: 'Shell · TypeScript',
    ko: ['위험한 명령 앞에서', '에이전트를 멈춰 세웁니다'], en: ['Stops an agent before', 'it runs a risky command'],
    css: `.cmd{animation:cmd 3s infinite}@keyframes cmd{0%{transform:translateX(26px)}35%,60%{transform:none}48%{transform:translateX(5px)}100%{transform:translateX(26px)}}.stop{animation:st 3s infinite}@keyframes st{0%,28%{transform:rotate(0)}38%{transform:rotate(-14deg)}50%,100%{transform:rotate(0)}}`,
    art: (t) => man(t, 270, 150, { arms: [[18, -46], [-12, -28]] })
      + `<g class="stop" style="transform-origin:290px 106px"><path d="M290 112V84" stroke="${t.ink}" stroke-width="4"/><path d="M282 48h16l11 11v16l-11 11h-16l-11-11v-16z" fill="${t.pop}"/><path d="M281 67h18" stroke="${t.card}" stroke-width="5"/></g>`
      + `<g class="cmd"><rect x="322" y="104" width="66" height="28" rx="6" fill="${t.ink}"/><text class="b" x="355" y="123" font-size="14" text-anchor="middle" fill="${t.card}">rm -rf</text><path d="M334 132v16l-5 2M374 132v16l-5 2" fill="none" stroke="${t.ink}" stroke-width="4" stroke-linecap="round"/></g>` },
  { id: 'dev-loop', stack: 'Shell',
    ko: ['일을 쪼개 여러 세션에', '나눠 맡깁니다'], en: ['Splits the work across', 'several sessions'],
    css: `.m{animation:m 1.4s ease-in-out infinite alternate}@keyframes m{to{transform:translateY(-7px)}}`,
    art: (t) => [262, 324, 386].map((x, i) => man(t, x, 150, { s: 0.85, arms: [[-13, -72], [13, -72]] }) + `<g class="m" style="animation-delay:${-i * 0.5}s"><rect x="${x - 18}" y="50" width="36" height="27" rx="4" fill="${[t.pop, t.dirt, t.ok][i]}"/><path d="M${x - 7} 64l5 5 9-10" fill="none" stroke="${t.card}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('') },
  { id: 'jev-gate', stack: 'Python',
    ko: ['근거 없는 “다 했습니다”를', '돌려보냅니다'], en: ['Turns away a “done”', 'that has no evidence'],
    say: { ko: ['다 했어요!', '증거는?'], en: ['Done!', 'Proof?'] },
    css: `.q1{animation:q1 4s infinite}@keyframes q1{0%{opacity:0}8%,90%{opacity:1}100%{opacity:0}}.q2{animation:q2 4s infinite}@keyframes q2{0%,35%{opacity:0}43%,90%{opacity:1}100%{opacity:0}}`,
    art: (t, l) => man(t, 288, 150, { s: 0.9, arms: [[-14, -62], [14, -62]], cap: false }) + man(t, 382, 150, { s: 0.9, arms: [[-16, -32], [12, -28]] })
      + bubble(t, 254, 44, 62, TILES[3].say[l][0], 'q1') + bubble(t, 354, 44, 48, TILES[3].say[l][1], 'q2', t.pop) },
  { id: 'cliclaw', stack: 'TypeScript',
    ko: ['밖에서 폰으로 시키면', '맥이 일합니다'], en: ['Text from your phone,', 'your Mac does the work'],
    css: `.w{opacity:.2;animation:w 1.8s infinite}@keyframes w{0%{opacity:.15}30%{opacity:1}70%,100%{opacity:.15}}.k{animation:k .5s steps(2) infinite}@keyframes k{50%{opacity:.2}}`,
    art: (t) => man(t, 268, 150, { arms: [[17, -48], [15, -34]] }) + `<rect x="283" y="92" width="13" height="22" rx="3" fill="${t.pop}"/>`
      + [306, 317, 328].map((x, i) => `<circle class="w" style="animation-delay:${i * 0.3}s" cx="${x}" cy="102" r="3.2" fill="${t.pop}"/>`).join('')
      + `<rect x="342" y="84" width="62" height="44" rx="5" fill="${t.prop}" stroke="${t.ink}" stroke-width="4"/><path d="M334 150h78l-8-18h-62z" fill="${t.ink}"/><path d="M352 98l7 6-7 6" fill="none" stroke="${t.ok}" stroke-width="3.5" stroke-linecap="round"/><path class="k" d="M366 111h14" stroke="${t.ok}" stroke-width="3.5"/>` },
  { id: 'auto-naver-blog', stack: 'TypeScript',
    ko: ['사진을 넣으면 네이버', '블로그 초안이 나옵니다'], en: ['Photos in, a Naver', 'blog draft out'],
    css: `.p{stroke-dasharray:60;animation:p 3.6s infinite}@keyframes p{0%{stroke-dashoffset:60}40%,90%{stroke-dashoffset:0}100%{stroke-dashoffset:60}}.pen{animation:pen .45s ease-in-out infinite alternate}@keyframes pen{to{transform:translate(4px,-3px)}}`,
    art: (t) => man(t, 284, 150, { arms: [[24, -48], [-12, -26]] }) + `<g class="pen"><path d="M306 104l18-14" stroke="${t.pop}" stroke-width="6" stroke-linecap="round"/></g>`
      + `<rect x="332" y="46" width="70" height="104" rx="5" fill="${t.prop}" stroke="${t.ink}" stroke-width="3"/><rect x="340" y="54" width="54" height="36" rx="3" fill="${t.ok}"/><circle cx="383" cy="63" r="4" fill="${t.card}"/><path d="M342 90l15-20 12 13 8-7 15 14z" fill="${t.card}" opacity=".75"/>`
      + [102, 114, 126, 138].map((y, i) => `<path class="p" style="animation-delay:${i * 0.25}s" d="M342 ${y}h${i === 3 ? 28 : 50}" stroke="${t.sub}" stroke-width="3.5"/>`).join('') },
];

function tile(p, lang, theme) {
  const t = THEMES[theme], c = p[lang];
  const body = `<rect x="1" y="1" width="418" height="178" rx="14" fill="${t.card}" stroke="${t.edge}" stroke-width="2"/>
<path d="M244 151H410" stroke="${t.grass}" stroke-width="5" stroke-linecap="round"/>
<text class="h" x="22" y="48" font-size="26" fill="${t.pop}">${p.id}</text>
${c.map((l, i) => `<text class="b" x="22" y="${82 + i * 23}" font-size="16" fill="${t.ink}">${esc(l)}</text>`).join('')}
<text class="b" x="22" y="155" font-size="13" fill="${t.sub}">${p.stack}</text>
${p.art(t, lang)}`;
  return save(`art-${p.id}${lang === 'en' ? '-en' : ''}-${theme}.svg`, 420, 180, `${p.id}: ${c.join(' ')}`, p.css, body);
}

for (const theme of Object.keys(THEMES))
  for (const lang of ['ko', 'en'])
    await Promise.all([header(lang, theme), ...TILES.map((p) => tile(p, lang, theme))]);
