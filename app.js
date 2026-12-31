/* منطق الاختبار: عرض الأسئلة، الحساب، النتيجة */

(function () {
  'use strict';

  var els = {
    intro: document.getElementById('screen-intro'),
    quiz: document.getElementById('screen-quiz'),
    result: document.getElementById('screen-result'),
    start: document.getElementById('btn-start'),
    back: document.getElementById('btn-back'),
    bar: document.getElementById('bar'),
    count: document.getElementById('count'),
    qtext: document.getElementById('qtext'),
    options: document.getElementById('options'),
    qbody: document.getElementById('qbody'),
    toast: document.getElementById('toast')
  };

  var TOTAL = QUESTIONS.length;
  var answers = new Array(TOTAL).fill(null);
  var index = 0;
  var locked = false;

  var AR = function (n) { return Number(n).toLocaleString('ar-EG', { useGrouping: false }); };

  /* ---------- أدوات ---------- */
  function show(screen) {
    [els.intro, els.quiz, els.result].forEach(function (s) {
      if (s === screen) {
        s.hidden = false;
        s.classList.remove('leaving');
        s.style.animation = 'none';
        void s.offsetHeight;
        s.style.animation = '';
      } else {
        s.hidden = true;
      }
    });
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { els.toast.classList.remove('show'); }, 2200);
  }

  /* ---------- الأسئلة ---------- */
  function renderQuestion(i) {
    var q = QUESTIONS[i];
    index = i;

    els.count.textContent = AR(i + 1) + ' / ' + AR(TOTAL);
    els.bar.style.width = ((i) / TOTAL * 100) + '%';
    els.qtext.textContent = q.q;

    els.options.innerHTML = '';
    var marks = ['أ', 'ب'];
    [q.a, q.b].forEach(function (opt, n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.setAttribute('data-n', String(n));
      var m = document.createElement('span');
      m.className = 'mark';
      m.textContent = marks[n];
      var t = document.createElement('span');
      t.className = 'txt';
      t.textContent = opt.text;
      b.appendChild(m);
      b.appendChild(t);
      b.addEventListener('click', function () { choose(n, b); });
      els.options.appendChild(b);
    });

    els.back.disabled = i === 0;
    locked = false;
  }

  function choose(n, btn) {
    if (locked) return;
    locked = true;
    answers[index] = n;
    btn.classList.add('chosen');

    var next = index + 1;
    setTimeout(function () {
      if (next < TOTAL) {
        renderQuestion(next);
      } else {
        els.bar.style.width = '100%';
        setTimeout(function () { renderResult(); }, 220);
      }
    }, 240);
  }

  function goBack() {
    if (index === 0) return;
    renderQuestion(index - 1);
  }

  /* ---------- الحساب ---------- */
  function score() {
    var c = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    for (var i = 0; i < TOTAL; i++) {
      var q = QUESTIONS[i];
      var pick = answers[i] === 0 ? q.a : (answers[i] === 1 ? q.b : null);
      if (pick) c[pick.pole] += 1;
    }
    var per = {};
    AXES.forEach(function (ax) {
      var a = ax.poles[0], b = ax.poles[1];
      var total = c[a] + c[b] || 1;
      per[ax.key] = {
        a: a, b: b,
        pa: Math.round(c[a] / total * 100),
        pb: 100 - Math.round(c[a] / total * 100)
      };
    });
    var code =
      (c.E >= c.I ? 'E' : 'I') +
      (c.S >= c.N ? 'S' : 'N') +
      (c.T >= c.F ? 'T' : 'F') +
      (c.J >= c.P ? 'J' : 'P');
    return { code: code, per: per, counts: c };
  }

  /* ---------- النتيجة ---------- */
  function renderResult() {
    var res = score();
    var t = TYPES[res.code];
    var letters = res.code.split('').map(function (ch, i) {
      return '<span style="animation-delay:' + (0.08 + i * 0.09).toFixed(2) + 's">' + ch + '</span>';
    }).join('');

    var axesHTML = AXES.map(function (ax) {
      var p = res.per[ax.key];
      var aWins = p.pa >= 50;
      return '' +
        '<div class="axis">' +
          '<div class="axis-head">' +
            '<span class="side ' + (aWins ? 'on' : '') + '"><b>' + ax.labels[p.a] + '</b><span class="pct">' + AR(p.pa) + '٪</span></span>' +
            '<span class="side ' + (aWins ? '' : 'on') + '"><b>' + ax.labels[p.b] + '</b><span class="pct">' + AR(p.pb) + '٪</span></span>' +
          '</div>' +
          '<div class="axis-bar"><i data-w="' + p.pa + '"></i></div>' +
          '<div class="axis-title">' + ax.title + '</div>' +
        '</div>';
    }).join('');

    var list = function (arr) {
      return arr.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    };

    els.result.innerHTML = '' +
      '<div class="verdict">' +
        '<div class="label">نمطك</div>' +
        '<div class="code">' + letters + '</div>' +
        '<div class="type-name">' + t.name + '</div>' +
        '<p class="tagline">' + t.tagline + '</p>' +
      '</div>' +

      '<div class="axes">' + axesHTML + '</div>' +

      '<div class="block"><h3>نقط قوتك</h3><ul>' + list(t.strengths) + '</ul></div>' +
      '<div class="block soft"><h3>اللي بيتعبك</h3><ul>' + list(t.weaknesses) + '</ul></div>' +
      '<div class="block"><h3>في العلاقات</h3><p>' + t.relationships + '</p></div>' +
      '<div class="block"><h3>في الشغل</h3><p>' + t.work + '</p></div>' +
      '<div class="block"><h3>اللي محتاجه من الناس</h3><p>' + t.needs + '</p></div>' +

      '<div class="result-actions">' +
        '<button class="btn primary" id="btn-share" type="button">شارك النتيجة</button>' +
        '<button class="btn ghost" id="btn-again" type="button">من الأول</button>' +
      '</div>' +
      '<p class="result-foot">اختبار النمط · عربي مصري</p>';

    show(els.result);

    requestAnimationFrame(function () {
      setTimeout(function () {
        els.result.querySelectorAll('.axis-bar i').forEach(function (i) {
          i.style.width = i.getAttribute('data-w') + '%';
        });
      }, 260);
    });

    document.getElementById('btn-again').addEventListener('click', restart);
    document.getElementById('btn-share').addEventListener('click', function () {
      share(res, t);
    });
  }

  /* ---------- المشاركة ---------- */
  function share(res, t) {
    var url = location.href.split('#')[0];
    var text = 'نمطي ' + res.code + ' — ' + t.name + '\n' + t.tagline + '\n\n' + url;
    if (navigator.share) {
      navigator.share({ title: 'اختبار النمط — ' + res.code, text: text }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('اتنسخ، ابعته لأي حد');
      }, function () { toast('مش قادر أنسخ'); });
      return;
    }
    toast('مش قادر أنسخ');
  }

  /* ---------- التحكم ---------- */
  function start() {
    answers = new Array(TOTAL).fill(null);
    els.bar.style.width = '0%';
    show(els.quiz);
    renderQuestion(0);
  }

  function restart() {
    start();
  }

  els.start.addEventListener('click', start);
  els.back.addEventListener('click', goBack);

  document.addEventListener('keydown', function (e) {
    if (els.quiz.hidden) return;
    if (e.key === '1' || e.key === 'ArrowRight') {
      var a = els.options.querySelector('[data-n="0"]');
      if (a) a.click();
    } else if (e.key === '2' || e.key === 'ArrowLeft') {
      var b = els.options.querySelector('[data-n="1"]');
      if (b) b.click();
    } else if (e.key === 'Backspace') {
      goBack();
    }
  });

  // للاختبار الآلي
  window.__mbti = {
    score: function (arr) {
      answers = arr.slice();
      return score();
    },
    total: TOTAL
  };
})();
