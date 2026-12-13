// Ten-minute bins across the snapshot period, starting at midnight in Bangkok.
const counts = [133,193,232,356,345,308,303,299,208,121,258,213,186,190,279,245,325,283,309,368,249,469,302,326,384,509,707,417,382,288,522,591,446,412,367,345,405,665,604,592,325,400,634,657,688,941,1024,1029,1050,1230,1152,1212,1520,1811,1412,1793,1525,1634,1871,1479,1598,1629,1480,1567,1837,1474,1572,1281,1283,1108,1041,1181,1193,1638,1366,1091,1344,1439,1125,1432,1445,1444,1274,1400,1333,1403,1493,1278,1367,1365,1419,1554,1607,1704,1901,1768,1590,1782,1760,1899,1384,1038,1065,1030,1189,1107,944,800,931,794,803,786,748,753,621,570,400,470,517,475,441,520,540,465,368,269,235,427,502,483,405,282,371,440,475,556,597,445,372,535,335,213,132,228];
const clock = document.querySelector('.clock');
const dial = document.querySelector('#dial');
const hour = document.querySelector('#hour');
const value = document.querySelector('#value');
const peak = Math.max(...counts);
const sum = data => data.reduce((a,b) => a + b, 0);
const time = h => String(h).padStart(2,'0') + ':00';
const bars = [];

function draw(type, props, parent = dial) {
  const node = document.createElementNS(dial.namespaceURI, type);
  for (const [key, v] of Object.entries(props)) node.setAttribute(key, v);
  parent.append(node);
  return node;
}
for (const r of [95, 150, 210, 225]) {
  draw('circle', {r, fill:'none', stroke:'#18365030', 'stroke-dasharray':r===150 || r===210?'1 4':'none'});
}
counts.forEach((n,i) => {
  const group = draw('g', {transform:'rotate(' + 2.5*i + ')'});
  const tick = i%6 === 0;
  draw('line',{y1:tick?-215:-221,y2:-225,stroke:tick?'#183650':'#18365050'},group);
  const bar = draw('line',{y1:-103,y2:-103-105*n/peak,class:'bar'},group);
  bar.style.animationDelay = i*3 + 'ms';
  bars.push(bar);
  if (i%18 === 0) {
    const angle = i*Math.PI/72;
    draw('text',{x:243*Math.sin(angle), y:-243*Math.cos(angle)}).textContent = time(i/6).slice(0,2);
  }
});

let selected = -1;
function show(h) {
  selected = h;
  const total = h === -1;
  const label = total ? 'Claude Code' : time(h) + ' – ' + time(h+1);
  const number = sum(total ? counts : counts.slice(h*6,h*6+6)).toLocaleString('en-US');
  clock.classList.toggle('active', !total);
  bars.forEach((bar,i) => bar.classList.toggle('selected', Math.floor(i/6)===h));
  hour.textContent = label;
  value.textContent = number;
  clock.setAttribute('aria-valuenow', h+1);
  clock.setAttribute('aria-valuetext', (total?'All hours':label) + ', ' + number + ' tool calls');
}
clock.tabIndex = 0;
show(-1);
function locate(event) {
  const box = clock.getBoundingClientRect();
  const x = event.clientX - box.left - box.width/2;
  const y = event.clientY - box.top - box.height/2;
  const h = Math.hypot(x,y) < box.width*.19 ? -1 :
    Math.floor((Math.atan2(x,-y)*12/Math.PI + 24 + 1/12)%24);
  if (h!==selected) show(h);
}
clock.addEventListener('pointermove', e => { if (e.pointerType==='mouse') locate(e); });
clock.addEventListener('pointerleave', e => { if (e.pointerType==='mouse') show(-1); });
clock.addEventListener('click',locate);
clock.addEventListener('keydown', e => {
  const keys = {ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1};
  if (Object.hasOwn(keys,e.key)) show(Math.max(-1,Math.min(23,selected+keys[e.key])));
  else if (e.key==='Home'||e.key==='Escape') show(-1);
  else if (e.key==='End') show(23);
  else return;
  e.preventDefault();
});
clock.addEventListener('blur', () => show(-1));

for (const quote of document.querySelectorAll('blockquote')) {
  const button = document.createElement('button');
  button.textContent = 'Copy prompt';
  button.setAttribute('aria-live','polite');
  quote.after(button);
  button.addEventListener('click',async () => {
    try {
      await navigator.clipboard.writeText(quote.textContent);
      button.textContent = 'Copied ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(quote);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Text selected · Copy manually';
    }
  });
  button.addEventListener('blur', () => { button.textContent = 'Copy prompt'; });
}
