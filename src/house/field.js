import { mountMark } from './mark';
import { connections, readings } from './readings';
import { positions } from './thesis.js';
import markup from './home.html?raw';
import { records, passages } from './records.js';
import './memory.css';
document.querySelector('#root').innerHTML = markup;
const $ = (s) => document.querySelector(s);

const { lines, readings: ids } = positions.at(-1);
const earlier = positions
  .slice(0, -1)
  .map((position) => '<h3>Version ' + position.version + '</h3><p>' + position.lines.join(' ') + '</p>')
  .join('');
$('#thesis').insertAdjacentHTML(
  'beforeend',
  lines.map((l, i) => `<button data-read="${ids[i]}">${l}</button>`).join('') +
    '<button data-action="go" data-value="2" style="font:16px A;color:var(--gold);margin-top:24px">Follow the research　↓</button>',
);
const pathFor = (s) =>
  (s.startsWith('#')
    ? 'docs/drafts/v1-archive/' + s.slice(1)
    : s.startsWith('@')
      ? 'content/writing/' + s.slice(1)
      : 'fieldwork/' + s) + '.md';
let ascending = false,
  trail = [],
  active,
  offset = 0,
  last;
try {
  last = localStorage.getItem('toni.last');
} catch {}
function stamp(key) {
  return records[key][0] === 'Round 001' ? '2026-09-11~' : records[key][0];
}
function label(date) {
  return date === 'Round 001'
    ? 'Round 001 · Sep 2026'
    : new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
}
function list() {
  const term = $('#find').value.toLowerCase().trim();
  const order = Object.keys(records).sort((a, b) => stamp(b).localeCompare(stamp(a)));
  let html = '',
    prev = '';
  for (const key of ascending ? order.reverse() : order) {
    const r = records[key],
      [date, , , title, caption] = r;
    if (!r.join(' ').toLowerCase().includes(term)) continue;
    const g =
      date === 'Round 001'
        ? 'Round 001 · September 2026 · Days unrecorded'
        : new Date(stamp(key) + 'T00:00:00Z').toLocaleDateString('en-GB', {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
          });
    if (prev !== g) html += '<h3>' + g + '</h3>';
    prev = g;
    html +=
      `<button class=entry data-read="${key}"><small>${date === 'Round 001' ? 'Probe' : label(date).slice(0, 6)}</small><span><strong>${title}</strong><em>${caption}</em></span>↗</button>`.replace(
        '>Probe<',
        key === 'soap' ? '>Method<' : '>Probe<',
      );
  }
  $('#entries').innerHTML = html || '<p>No matches. Try “control” or “error”.</p>';
  $('#resume').innerHTML = Object.hasOwn(records, last)
    ? `<button data-read="${last}">Continue reading　 /　 ${records[last][3]} ↗</button>`
    : '';
}
$('#order').onclick = (e) => {
  ascending = !ascending;
  e.target.textContent = ascending ? 'Oldest first ↑' : 'Newest first ↓';
  list();
  scrollTo(0, scrollY + $('.tools').getBoundingClientRect().top - innerHeight * 0.11);
};
$('#find').oninput = () => {
  list();
  if (scrollY > innerHeight * 2.5) scrollTo(0, innerHeight * (innerWidth <= 760 ? 2.88 : 2.2));
};
list();
function openRecord(key, back = false) {
  if (!active) offset = scrollY;
  else if (!back) trail.push([active, scrollY]);
  const reading = readings.find((r) => r.id === connections[key]);
  active = last = key;
  if (location.hash !== '#research/' + key) history.pushState(null, '', '#research/' + key);
  document.title = records[key][3] + ' · toni.ltd';
  try {
    localStorage.setItem('toni.last', key);
  } catch {}
  const [date, path, source, title, caption, a, b, c, other, link] = records[key];
  $('#voice').innerHTML =
    '<small>From the record　 /　 ' +
    label(date) +
    '</small><blockquote>“' +
    passages[key] +
    '”</blockquote>';
  dirty = true;
  $('#list').hidden = true;
  $('#reader').hidden = false;
  $('#reader').innerHTML =
    `<div class=return><button data-action="leave" >← All research</button>${trail.length ? '<button data-action="previous" data-value="">Previous reading ↶</button>' : ''}</div>
 <small>${label(date)}　 /　 ${source}</small>
 <h2>${title}</h2><p class=lead>${caption}</p><p>${a}</p><blockquote><small>From the record</small>“${passages[key]}”</blockquote>
 ${key === 'apollo' ? '<audio controls src="/audio/a11-1202-alarm.opus"></audio>' : ''}
 <p>${b}</p>${key === 'cause' ? '<div class=trial><button data-action="trial" data-value="false">Observe</button><button data-action="trial" data-value="true">Hold X at zero</button><output id=odds></output></div>' : ''}
 <p>${c}</p>
 ${['seed', 'close', 'finite', 'error', 'control'].includes(key) ? '<a href="/now?revision">What we gave up　 /　 Read the two texts ↗</a>' : ''}
 ${reading ? '<a href="/now?leaf=' + reading.id + '">Across the map　 /　 ' + reading.title + ' ↗</a>' : ''}
 ${key === 'seed' ? '<details><summary>Compare the current thesis</summary>' + earlier + '<h3>Current position</h3><p>' + lines.join(' ') + '</p></details>' : ''}
 ${key === 'close' ? '<button class="link" data-read="seed">Revisit the frozen hypothesis ↗</button>' : ''}
 ${path.startsWith('@') ? '<a href="/read/' + path.slice(1) + '">Read the complete essay →</a>' : ''}
 <a href="https://github.com/p-toni/geometry/blob/471cebe5f4626ca024bf048a83714e52ebade973/${pathFor(path)}" target="_blank" rel=noopener>Original record ↗<br>${pathFor(path)}</a>
 <small>Read together　 /　 Editorial connection · December 2026</small>
 <button class=entry data-read="${other}"><strong>${records[other][3]} ↗</strong><em>${link}</em></button>`;
  if (key === 'states' && innerWidth <= 760)
    $('#reader .lead').insertAdjacentHTML(
      'afterend',
      `<button class=link data-action="leave" >Try the four states ↗</button>`,
    );
  if (key === 'cause') trial(false);
  scrollTo(0, 2 * innerHeight);
  $('#archive').inert = false;
  $('.return button').focus({ preventScroll: true });
}
function previous() {
  let [id, y] = trail.pop();
  openRecord(id, true);
  scrollTo(0, y);
}
function leave(y = offset) {
  if (location.hash.startsWith('#research/')) history.replaceState(null, '', '#research');
  document.title = 'toni.ltd';
  dirty = true;
  active = null;
  trail = [];
  $('#reader').innerHTML = '';
  $('#reader').hidden = true;
  $('#list').hidden = false;
  list();
  scrollTo(0, y);
}
window.onkeydown = (e) => {
  if (e.key === 'Escape' && active) leave();
};
// Transition weights in tenths from equivalence-partitions-diverge.md.
// C and D have identical rows, so equality here extends to every future horizon.
const visibleNow = [0, 0, 1, 2];
const transition = [
  [0, 0, 8, 2],
  [0, 0, 2, 8],
  [5, 5, 0, 0],
  [5, 5, 0, 0],
];
const future = transition.map((row) =>
  [0, 1, 2].map((v) => row.reduce((sum, w, j) => sum + (visibleNow[j] === v ? w : 0), 0)),
);
function partition(label, values, caption, text) {
  const keys = values.map((v) => JSON.stringify(v));
  const unique = [...new Set(keys)];
  return [label, keys.map((k) => unique.indexOf(k)), unique.map((k) => caption(JSON.parse(k))), text];
}
const modes = [
  partition(
    'Now',
    visibleNow,
    String,
    'A and B show the same number. Can we safely forget which one we saw?',
  ),
  partition(
    'Forecast',
    future,
    (v) => Math.max(...v) * 10 + '% → ' + v.indexOf(Math.max(...v)),
    'A and B diverge. C and D have identical odds for every future sequence.',
  ),
  partition(
    'Next is zero?',
    future.map((v) => v[0]),
    (v) => (v === 10 ? 'Yes' : 'No'),
    'Both pairs can merge. A narrower question lets us carry less.',
  ),
];
let targets = [],
  centers = [-1.5, -0.5, 0.5, 1.5];
function lens(i) {
  const [, groups, labels, text] = modes[i];
  targets = groups.map((g) => g - (labels.length - 1) / 2);
  $('#names').innerHTML = labels
    .map(
      (l, j) =>
        `<span><b>${'ABCD'
          .split('')
          .filter((_, k) => groups[k] === j)
          .join(' + ')}</b><br>${l}</span>`,
    )
    .join('');
  $('#result').textContent = text;
  document.querySelectorAll('#modes button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
}
$('#modes').innerHTML = modes
  .map(([name], i) => `<button data-action="lens" data-value="${i}">${name}</button>`)
  .join('');
lens(0);

function trial(fixed) {
  const pair = (u, copy) => String(fixed ? 0 : u) + String(copy && fixed ? 0 : u);
  $('#odds').innerHTML =
    [true, false]
      .map(
        (copy) =>
          (copy ? 'Y copies X' : 'Y copies U') + ' → ' + [0, 1].map((u) => pair(u, copy)).join(' or '),
      )
      .join('<br>') + '<br>Pairs (X,Y) · equally likely';
}

let canvas = $('canvas');
let pos = 0,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  x = 0,
  y = 0,
  mx = 0,
  my = 0,
  time = 0,
  dirty = true;
mountMark($('.tonimark'));
function toggle() {
  $('.tonimark').toggleAttribute('data-paused', paused);
  $('#motion').setAttribute('aria-label', paused ? 'Resume motion' : 'Pause motion');
  $('#motion').textContent = paused ? '▶' : 'Ⅱ';
  dirty = true;
}
toggle();
$('#motion').onclick = () => {
  paused = !paused;
  toggle();
};
function go(n) {
  if (active) leave(scrollY);
  const hash = ['#purpose', '#thesis', '#research'][n];
  if (location.hash !== hash) history.pushState(null, '', hash);
  scrollTo({ top: n * innerHeight, behavior: paused ? 'instant' : 'smooth' });
}
$('#track input').oninput = (e) => scrollTo(0, (e.target.value * innerHeight) / 100);
window.onpointermove = (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
};
let gl = canvas.getContext('webgl', { alpha: false, antialias: false });
const { sin, cos, PI } = Math;
let seed = 145;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const data = new Float32Array((4 * (390 * 280 + 16000) + 5 * 4200 + 5500) * 6);
let cursor = 0;
function point(a, b, c, d, e, f) {
  data[cursor++] = a;
  data[cursor++] = b;
  data[cursor++] = c;
  data[cursor++] = d;
  data[cursor++] = e;
  data[cursor++] = f;
}
// Independent shells on the viewing axis. Angular ripples concentrate matter into folds.
for (let k = 0; k < 4; k++) {
  for (let j = 0; j < 390; j++) {
    let a = rand() * 6.283,
      b = Math.acos(rand() * 2 - 1),
      length = 0.15 + rand() * 1.6;
    const r0 = 0.95 + 0.1 * rand(),
      hot = rand() ** 5;
    for (let i = 0; i < 280; i++) {
      let u = a + (i / 280) * length,
        v = b + 0.17 * sin(u * 3 + b * 8 + k) + 0.046 * sin(9 * u + 3 * b) + 0.015 * sin(u * 24 + b * 9);
      let r =
        r0 + 0.046 * sin(6 * u + 4 * v + k) * sin(5 * v) + 0.022 * cos(16 * v + u * 3) + 0.006 * rand();
      let h = (rand() - 0.5) * (j % 5 === 0 ? 0.19 : 0.012);
      point(
        r * sin(v) * cos(u) + h,
        r * cos(v) + h,
        r * sin(v) * sin(u),
        k,
        hot + rand() * 0.23,
        rand(),
      );
    }
  }
  for (let i = 0; i < 16000; i++) {
    let a = rand() * 6.283,
      r = 1.06 + rand() ** 3 * 0.94,
      b = rand() * 6.283;
    point(r * cos(a) * sin(b), r * sin(a) * sin(b), r * cos(b), k, rand() ** 6, rand());
  }
}
for (let j = 0; j < 5; j++)
  for (let i = 0; i < 4200; i++) {
    let t = (i * PI) / 2100,
      r = 1.5 + j * 0.157;
    point(r * cos(t), r * sin(t) * (0.21 + j * 0.048), r * sin(t), 4, j, rand());
  }
for (let i = 0; i < 5500; i++) point(rand() * 2 - 1, rand() * 2 - 1, rand(), 5, rand() ** 9, rand());
const vertexCount = data.length / 6;
let program;
try {
  if (gl) {
    program = gl.createProgram();
    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    shader(
      gl.VERTEX_SHADER,
      `
 attribute vec3 p,f;
 uniform vec4 offsets; uniform float align,dim; uniform vec2 screen,center,eye;
 uniform float zoom,theta,t,dpr;
 varying vec3 color;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
 float k=f.x;
 vec3 q=p;
 vec2 xy;
 if(k<4.5){
 q.xz=rot(t*.037+eye.x*.22)*q.xz;
 q.yz=rot(eye.y*.24)*q.yz;
 if(k<3.5){
 q*=1.+.018*sin(q.y*7.+t*.32+k);
 float group=k<.5?offsets.x:k<1.5?offsets.y:k<2.5?offsets.z:offsets.w;
 q.z+=mix((k-1.5)*2.68,group*2.95,align);
 }
 q.xz=rot(-theta)*q.xz;
 q.xy=rot(.38*cos(theta))*q.xy;
 xy=center+zoom*q.xy;
 float rim=pow(1.-abs(p.z),4.);
 vec3 tint=vec3(1.,.46,.17);
 if(k==1.)tint=vec3(1.,.78,.44);
 if(k==2.)tint=vec3(.54,.82,1.);
 if(k==3.)tint=vec3(.38,.56,1.);
 tint=mix(vec3(1.,.55,.24),tint,smoothstep(.0,.65,theta));
 float light=.18+pow(max(0.,dot(normalize(p),normalize(vec3(-.7,.65,.15)))),3.)*1.75;
 color=tint*(.055+f.y*.36)*(light+rim*.82);
 gl_PointSize=dpr*(1.15+f.z*1.4+step(.995,f.z)*3.);
 if(k>3.5){color=(1.-align)*vec3(.32,.24,.18)*(.32+f.z);gl_PointSize=dpr*1.12;}
 }else{
 xy=screen*(p.xy*.6+.5)+eye*p.z*90.;
 gl_PointSize=dpr*(1.+f.y*3.);
 color=vec3(.72,.81,.94)*(.09+f.y*.88)*(.86+.14*sin(t+f.z*94.));
 }
 color*=dim;gl_Position=vec4(xy/screen*2.-1.,0.,1.);
 }`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `
 precision mediump float;
 varying vec3 color;
 void main(){
 vec2 d=gl_PointCoord*2.-1.;
 gl_FragColor=vec4(color*pow(max(0.,1.-dot(d,d)),2.),1.);
 }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Link failed');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    ['p', 'f'].forEach((name, i) => {
      let loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, i * 12);
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
  }
} catch {
  const next = canvas.cloneNode();
  canvas.replaceWith(next);
  canvas = next;
  gl = null;
}
function resize() {
  document.body.style.minHeight = 3 * innerHeight + 'px';
  const d = Math.min(devicePixelRatio, 1.6);
  canvas.width = innerWidth * d;
  canvas.height = innerHeight * d;
  gl?.viewport(0, 0, canvas.width, canvas.height);
  dirty = true;
}
canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());
window.onresize = resize;
resize();
const clamp = (v) => Math.min(1, Math.max(0, v)),
  mix = (a, b, t) => a + (b - a) * t;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || (!dirty && frame.rendered && now - frame.rendered < 32 && frame.y === scrollY))
    return;
  frame.rendered = now;
  const w = innerWidth,
    h = innerHeight,
    m = w <= 760,
    d = canvas.width / w;
  const n = clamp(scrollY / (2 * h)) * 2;
  const moved = frame.y !== scrollY;
  frame.y = scrollY;
  const changing = centers.some((v, i) => Math.abs(v - targets[i]) > 0.001);
  centers = centers.map((v, i) => (paused ? targets[i] : mix(v, targets[i], 0.12)));
  if (n === pos && !dirty && !changing && !moved && (paused || !gl || (active && active !== 'states')))
    return;
  dirty = false;
  pos = n;
  if (!paused) {
    time += Math.min(0.05, (now - (frame.last || now)) / 1000);
    x += (mx - x) * 0.05;
    y += (my - y) * 0.05;
  }
  frame.last = now;
  const s = clamp(n - 1),
    a = (n * PI) / 4;
  let cx = mix(m ? 0.5 : 0.735, 0.5, s) * w,
    cy = mix(m ? 0.72 : 0.51, m ? 0.525 : 0.49, s) * h;
  let z = mix(
    Math.min(w * (m ? 0.335 : 0.193), h * (m ? 0.168 : 0.33)),
    w * (m ? 0.068 : 0.064),
    clamp(n) * 0.78 + s * 0.22,
  );
  z *= 1 - (m ? 0.26 : 0.39) * Math.sin((n * PI) / 2);
  const blend = s * s * (3 - 2 * s);
  const span = Math.min(w * (m ? 0.103 : 0.047), h * (m ? 0.084 : 0.087));
  cx = mix(cx, w * (m ? 0.5 : 0.24), blend);
  cy = mix(cy, h * (m ? 0.72 : 0.615) + (m ? Math.max(0, scrollY - 2 * h) : 0), blend);
  z = mix(z, span, blend);
  const visible = n > 1.68;
  const fade = clamp((n - 1.68) / 0.32);
  document.body.classList.toggle('reading', visible);
  $('#archive').inert = !visible;
  $('#archive').style.opacity = fade;
  $('#archive').style.pointerEvents = visible ? 'auto' : 'none';
  const reading = active && active !== 'states';
  $('#voice').setAttribute('aria-hidden', String(!reading || !visible));
  $('#voice').style.opacity = reading ? fade : 0;
  $('#instrument').style.visibility = visible && !reading && !(m && active) ? 'visible' : 'hidden';
  if (reading && !m) {
    cx = mix(cx, 0, blend);
    cy = mix(cy, h * 0.12, blend);
    z *= 1 + blend * 0.85;
  }
  $('#instrument').style.opacity = fade;
  if (m && active) cy += blend * h * 2;
  document.querySelectorAll('#names span').forEach((el, i, all) => {
    el.style.left = cx + (i - (all.length - 1) / 2) * span * 2.95 + 'px';
    el.style.top = h * (m ? 0.28 : 0.385) + span * 1.16 + 'px';
  });
  $('main').style.background =
    `radial-gradient(circle at ${cx - z * 0.66}px ${h - cy - z * 0.56}px,rgba(255,138,50,${0.16 * (1 - n / 2)}),transparent ${z * 0.92}px)`;
  if (!gl)
    canvas.style.background = `radial-gradient(circle at ${cx}px ${h - cy}px,#321c12,transparent ${z * 1.9}px),linear-gradient(130deg,#08090c,#0c0c10)`;
  if (!gl && canvas.getContext('2d')) {
    const ctx = canvas.getContext('2d');
    ctx.globalAlpha = reading ? 0.09 : 1;
    ctx.setTransform(d, 0, 0, d, cx * d, (h - cy) * d);
    ctx.clearRect(-cx, cy - h, w, h);
    ctx.rotate(-0.38 * cos(a));
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#ff823d66', '#ffcb8166', '#8edaff66', '#668aff66'][i];
      const offset = mix((i - 1.5) * 2.68, centers[i] * 2.95, blend) * sin(a);
      for (let j = i * 125200 * 6; j < (i + 1) * 125200 * 6; j += 60) {
        ctx.fillRect(z * (offset + data[j] * cos(a) + data[j + 2] * sin(a)), -z * data[j + 1], 1, 1);
      }
    }
  }
  if (gl) {
    gl.clearColor(0.024, 0.029, 0.042, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const loc = (name) => gl.getUniformLocation(program, name);
    gl.uniform4fv(loc('offsets'), reading ? [0, 0, 0, 0] : centers);
    gl.uniform1f(loc('align'), blend);
    gl.uniform2f(loc('center'), cx, cy);
    gl.uniform2f(loc('screen'), w, h);
    gl.uniform2f(loc('eye'), x, y);
    for (const [key, v] of Object.entries({
      dim: reading ? 1 - 0.91 * blend : 1,
      theta: a,
      t: time,
      dpr: d,
      zoom: z,
    }))
      gl.uniform1f(loc(key), v);
    gl.drawArrays(gl.POINTS, 0, vertexCount);
  }
  document.querySelectorAll('nav button')[2].setAttribute('aria-current', n >= 1.5);
  document.querySelectorAll('section').forEach((el, i) => {
    let opacity = clamp(1 - Math.max(0, Math.abs(n - i) - 0.22) * 3.56);
    el.style.opacity = opacity;
    el.style.visibility = opacity && Math.round(n) === i ? 'visible' : 'hidden';
    el.style.transform = `translateY(calc(-50% + ${(i - n) * 85}px))`;
    document.querySelectorAll('nav button')[i].setAttribute('aria-current', Math.round(n) === i);
  });
  $('#track input').value = n * 100;
  $('output').textContent = String(Math.round(45 * n)).padStart(2, '0') + '°';
  $('#next').textContent =
    n < 0.5 ? 'Scroll to explore ↓' : n < 1.5 ? 'Explore research ↓' : 'Back to purpose ↑';
}
requestAnimationFrame(frame);

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action, value, read } = button.dataset;
  if (read && Object.hasOwn(records, read)) openRecord(read);
  if (action === 'go') go(Number(value));
  if (action === 'previous') previous();
  if (action === 'leave') leave(Math.max(offset, innerHeight * 2));
  if (action === 'trial') trial(value === 'true');
  if (action === 'lens') lens(Number(value));
  if (button.id === 'next') go(pos < 0.5 ? 1 : pos < 1.5 ? 2 : 0);
});
function restore() {
  const key = location.hash.split('/')[1];
  if (active) {
    active = null;
    trail = [];
    $('#reader').innerHTML = '';
    $('#reader').hidden = true;
    $('#list').hidden = false;
    dirty = true;
    document.title = 'toni.ltd';
    list();
  }
  if (location.hash === '#research/chronology') {
    scrollTo(0, scrollY + $('#list').getBoundingClientRect().top - innerHeight * 0.12);
    return;
  }
  if (location.hash.startsWith('#research/') && Object.hasOwn(records, key)) openRecord(key);
  else
    scrollTo(
      0,
      innerHeight * (location.hash.startsWith('#research') ? 2 : location.hash === '#thesis' ? 1 : 0),
    );
}
window.addEventListener('popstate', restore);
history.scrollRestoration = 'manual';
if (location.hash) restore();
