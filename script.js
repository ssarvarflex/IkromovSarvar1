/* =====================
   ROUTER
===================== */
function goTo(id, title) {
  document.querySelectorAll('.page').forEach(function(p) {
    p.classList.remove('active');
  });
  document.getElementById(id).classList.add('active');
  document.getElementById('backBtn').classList.remove('hidden');
  document.getElementById('topTitle').innerHTML = title;
  if (id === 'pg-todo') tRender();
}
 
function goHome() {
  document.querySelectorAll('.page').forEach(function(p) {
    p.classList.remove('active');
  });
  document.getElementById('pg-home').classList.add('active');
  document.getElementById('backBtn').classList.add('hidden');
  document.getElementById('topTitle').innerHTML = 'Men<em>ing</em> Ilovalarim';
}
 
/* =====================
   THEME
===================== */
function toggleTheme() {
  var h = document.documentElement;
  var t = h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  h.setAttribute('data-theme', t);
  localStorage.setItem('app-theme', t);
}
 
(function () {
  var saved = localStorage.getItem('app-theme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
  goHome();
})();
 
/* =====================
   CONTACT
===================== */
function addContact() {
  var n = document.getElementById('cName');
  var p = document.getElementById('cPhone');
  if (!n.value.trim() || !p.value.trim()) {
    alert("Ma'lumotlarni to'liq kiriting!");
    return;
  }
  var list = document.getElementById('contactList');
  var div = document.createElement('div');
  div.className = 'contact-item';
  div.innerHTML =
    '<div class="ci-info">' +
      '<b>' + n.value + '</b>' +
      '<span>' + p.value + '</span>' +
    '</div>' +
    '<button class="del-contact" onclick="this.parentElement.remove()">O\'chirish</button>';
  list.prepend(div);
  n.value = '';
  p.value = '';
  n.focus();
}
 
document.getElementById('cName').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') document.getElementById('cPhone').focus();
});
document.getElementById('cPhone').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') addContact();
});
 
/* =====================
   TODO
===================== */
var tasks = JSON.parse(localStorage.getItem('taskflow') || '[]');
var tCurFilter = 'all';
var tPriLbl = { high: 'Yuqori', medium: "O'rta", low: 'Past' };
 
function tSave() {
  localStorage.setItem('taskflow', JSON.stringify(tasks));
}
 
function tToast(msg) {
  var el = document.getElementById('tToast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function() { el.classList.remove('show'); }, 2200);
}
 
function tNow() {
  return new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}
 
function tAdd() {
  var inp = document.getElementById('tInput');
  var pri = document.getElementById('tPri').value;
  var val = inp.value.trim();
  if (!val) {
    inp.focus();
    inp.style.borderColor = '#f06a8a';
    setTimeout(function() { inp.style.borderColor = ''; }, 800);
    return;
  }
  tasks.unshift({ id: Date.now(), text: val, done: false, priority: pri, time: tNow() });
  inp.value = '';
  tSave();
  tRender();
  tToast('✅ Vazifa qo\'shildi!');
}
 
function tToggle(id) {
  var t;
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) { t = tasks[i]; break; }
  }
  if (t) {
    t.done = !t.done;
    tSave();
    tRender();
    tToast(t.done ? '🎉 Bajarildi!' : '↩️ Qayta faollashtirildi');
  }
}
 
function tDel(id) {
  var el = document.querySelector('[data-id="' + id + '"]');
  if (el) {
    el.classList.add('removing');
    setTimeout(function() {
      tasks = tasks.filter(function(x) { return x.id !== id; });
      tSave();
      tRender();
    }, 280);
  }
  tToast('🗑️ O\'chirildi');
}
 
function tEdit(id) {
  var t;
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) { t = tasks[i]; break; }
  }
  if (!t) return;
  var el = document.querySelector('[data-id="' + id + '"] .t-text');
  var orig = el.textContent;
  el.innerHTML = '<input class="t-edit-input" value="' + orig.replace(/"/g, '&quot;') + '">';
  var inp = el.querySelector('.t-edit-input');
  inp.focus();
  inp.select();
  inp.addEventListener('blur', function() {
    var v = inp.value.trim();
    if (v) { t.text = v; tSave(); }
    tRender();
  });
  inp.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') inp.blur();
    if (e.key === 'Escape') { inp.value = orig; inp.blur(); }
  });
}
 
function tFilter(f, btn) {
  tCurFilter = f;
  document.querySelectorAll('.t-f-btn').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  tRender();
}
 
function tClearDone() {
  var cnt = tasks.filter(function(t) { return t.done; }).length;
  if (!cnt) { tToast("Bajarilgan vazifalar yo'q"); return; }
  tasks = tasks.filter(function(t) { return !t.done; });
  tSave();
  tRender();
  tToast('🧹 ' + cnt + ' ta o\'chirildi');
}
 
function tRender() {
  var q = (document.getElementById('tSearch').value || '').toLowerCase();
  var f = tasks.filter(function(t) {
    if (tCurFilter === 'active') return !t.done;
    if (tCurFilter === 'done') return t.done;
    return true;
  }).filter(function(t) {
    return t.text.toLowerCase().indexOf(q) !== -1;
  });
 
  var list = document.getElementById('tList');
  if (!f.length) {
    list.innerHTML =
      '<div class="t-empty">' +
        '<span class="emoji">' + (q ? '🔍' : '📋') + '</span>' +
        '<p>' + (q ? 'Hech narsa topilmadi' : "Vazifalar yo'q.<br>Yangi vazifa qo'shing!") + '</p>' +
      '</div>';
  } else {
    list.innerHTML = f.map(function(t) {
      return '<div class="t-item' + (t.done ? ' done' : '') + '" data-id="' + t.id + '" data-priority="' + t.priority + '">' +
        '<button class="t-chk" onclick="tToggle(' + t.id + ')">&#10003;</button>' +
        '<div class="t-content">' +
          '<div class="t-text">' + t.text + '</div>' +
          '<div class="t-meta">' +
            '<span class="t-time">' + t.time + '</span>' +
            '<span class="t-badge">' + tPriLbl[t.priority] + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="t-acts">' +
          '<button class="t-ico t-edit" onclick="tEdit(' + t.id + ')">&#9999;&#65039;</button>' +
          '<button class="t-ico t-del" onclick="tDel(' + t.id + ')">&#128465;</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
 
  var tot = tasks.length;
  var dn  = tasks.filter(function(t) { return t.done; }).length;
  document.getElementById('tTotal').textContent = tot;
  document.getElementById('tDone').textContent  = dn;
  document.getElementById('tPend').textContent  = tot - dn;
  var pct = tot ? Math.round(dn / tot * 100) : 0;
  document.getElementById('tFill').style.width   = pct + '%';
  document.getElementById('tPct').textContent    = pct + '%';
  document.getElementById('tCntLbl').textContent = f.length + ' ta vazifa';
}
 
document.getElementById('tInput').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') tAdd();
});
 
tRender();
 
/* =====================
   CALCULATOR
===================== */
var cCur      = '0';
var cExprStr  = '';
var cOper     = null;
var cPrevV    = null;
var cJust     = false;
var cHist     = [];
var cHistOpen = false;
 
function cUpd(v, isRes, isErr) {
  var d = document.getElementById('cDisp');
  d.textContent = v;
  d.className = 'c-main';
  if (isRes) d.classList.add('rg');
  if (isErr) d.classList.add('err');
  d.classList.add('pop');
  setTimeout(function() { d.classList.remove('pop'); }, 250);
}
 
function cNum(n) {
  if (cJust) { cCur = n; cExprStr = ''; cJust = false; }
  else if (cCur === '0') { cCur = n; }
  else { cCur += n; }
  if (cCur.length > 14) cCur = cCur.slice(0, 14);
  cUpd(cCur);
  document.getElementById('cExpr').textContent = cExprStr + cCur;
}
 
function cDot() {
  if (cJust) { cCur = '0.'; cExprStr = ''; cJust = false; }
  else if (cCur.indexOf('.') === -1) { cCur += '.'; }
  cUpd(cCur);
  document.getElementById('cExpr').textContent = cExprStr + cCur;
}
 
function cCompute(a, b, op) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return b === 0 ? null : a / b;
  return b;
}
 
function cFmt(n) {
  if (n === null) return null;
  return parseFloat(n.toPrecision(10)).toString();
}
 
function cOp(op) {
  if (cOper && !cJust) {
    var r = cCompute(parseFloat(cPrevV), parseFloat(cCur), cOper);
    cCur = cFmt(r);
  }
  cPrevV = cCur;
  cOper  = op;
  var sym = { '+': '+', '-': '−', '*': '×', '/': '÷' }[op] || op;
  cExprStr = cCur + ' ' + sym + ' ';
  cCur     = '0';
  cJust    = false;
  cUpd(cPrevV);
  document.getElementById('cExpr').textContent = cExprStr;
}
 
function cCalc() {
  if (!cOper || cPrevV === null) return;
  var a   = parseFloat(cPrevV);
  var b   = parseFloat(cCur);
  var sym = { '+': '+', '-': '−', '*': '×', '/': '÷' }[cOper] || cOper;
  var full = cPrevV + ' ' + sym + ' ' + cCur;
 
  if (cOper === '/' && b === 0) {
    document.getElementById('cExpr').textContent = full + ' =';
    cUpd("Xato: 0ga bo'lish", false, true);
    cAddHist(full, 'Xato');
    cOper = null; cPrevV = null; cCur = '0'; cJust = true;
    return;
  }
 
  var res = cCompute(a, b, cOper);
  var rs  = cFmt(res);
  document.getElementById('cExpr').textContent = full + ' =';
  cUpd(rs, true);
  cAddHist(full, rs);
  cCur = rs; cOper = null; cPrevV = null; cJust = true;
}
 
function cClear() {
  cCur = '0'; cExprStr = ''; cOper = null; cPrevV = null; cJust = false;
  cUpd('0');
  document.getElementById('cExpr').textContent = '';
}
 
function cSign() {
  if (cCur === '0') return;
  cCur = cCur.charAt(0) === '-' ? cCur.slice(1) : '-' + cCur;
  cUpd(cCur);
}
 
function cPct() {
  var v = parseFloat(cCur);
  if (isNaN(v)) return;
  cCur = cFmt(cPrevV !== null && cOper ? (parseFloat(cPrevV) * v) / 100 : v / 100);
  cUpd(cCur);
}
 
function cAddHist(e, r) {
  cHist.unshift({ expr: e, res: r });
  if (cHist.length > 20) cHist.pop();
  cRendHist();
}
 
function cRendHist() {
  var list  = document.getElementById('cHistList');
  var empty = document.getElementById('cHistEmpty');
  if (!cHist.length) { empty.style.display = ''; return; }
  empty.style.display = 'none';
  list.innerHTML = cHist.map(function(h, i) {
    return '<div class="c-hist-item" onclick="cUseHist(' + i + ')">' +
      h.expr + ' = <span class="res">' + h.res + '</span></div>';
  }).join('');
}
 
function cUseHist(i) {
  cCur  = cHist[i].res;
  cJust = true;
  cUpd(cCur, true);
  document.getElementById('cExpr').textContent = cHist[i].expr + ' =';
}
 
function cHistToggle() {
  cHistOpen = !cHistOpen;
  document.getElementById('cHistList').classList.toggle('open', cHistOpen);
  document.getElementById('cHistTog').classList.toggle('c-hist-open', cHistOpen);
}
 
document.addEventListener('keydown', function(e) {
  if (!document.getElementById('pg-calc').classList.contains('active')) return;
  if ('0123456789'.indexOf(e.key) !== -1) { cNum(e.key); }
  else if (e.key === '.')       { cDot(); }
  else if (e.key === '+')       { cOp('+'); }
  else if (e.key === '-')       { cOp('-'); }
  else if (e.key === '*')       { cOp('*'); }
  else if (e.key === '/')       { e.preventDefault(); cOp('/'); }
  else if (e.key === 'Enter' || e.key === '=') { cCalc(); }
  else if (e.key === 'Escape')  { cClear(); }
  else if (e.key === '%')       { cPct(); }
  else if (e.key === 'Backspace') {
    if (cJust) return;
    cCur = cCur.length > 1 ? cCur.slice(0, -1) : '0';
    cUpd(cCur);
    document.getElementById('cExpr').textContent = cExprStr + cCur;
  }
});