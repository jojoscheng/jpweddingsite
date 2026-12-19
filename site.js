// Fills each page from the JSON files in /content, which the /admin editor updates.
(function () {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function safeUrl(u) {
    return /^(https?:|mailto:|blob:|\/|images\/)/i.test(u || '') ? u : '';
  }
  function multiline(parent, text) {
    String(text || '').split(/\n/).forEach(function (line, i) {
      if (i) parent.appendChild(document.createElement('br'));
      parent.appendChild(document.createTextNode(line));
    });
  }
  function load(name) {
    return fetch('content/' + name + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); });
  }
  function setText(root, sel, text) {
    root.querySelectorAll(sel).forEach(function (n) { n.textContent = text || ''; });
  }
  function photo(target, src, alt) {
    if (!target) return;
    target.textContent = '';
    if (safeUrl(src)) {
      var img = el('img', 'hero');
      img.src = src;
      img.alt = alt || '';
      target.appendChild(img);
    }
  }
  function section(dl, label, fill) {
    dl.appendChild(el('dt', null, label));
    var dd = el('dd');
    fill(dd);
    dl.appendChild(dd);
  }

  function renderHome(root, home, chinese, irish) {
    setText(root, '[data-couple]', home.couple);
    if (root === document) document.title = home.couple || document.title;
    setText(root, '[data-tagline]', home.tagline);
    var intro = root.querySelector('[data-intro]');
    if (intro) { intro.textContent = ''; multiline(intro, home.intro); }
    photo(root.querySelector('[data-photo]'), home.photo, home.couple);
    [['chinese', chinese], ['irish', irish]].forEach(function (pair) {
      var card = root.querySelector('[data-card="' + pair[0] + '"]');
      if (!card) return;
      var w = pair[1];
      card.querySelector('h2').textContent = (w.emoji ? w.emoji + ' ' : '') + w.title;
      var p = card.querySelector('p');
      p.textContent = '';
      p.appendChild(el('strong', null, w.date));
      p.appendChild(document.createElement('br'));
      p.appendChild(document.createTextNode(w.venue + ', ' + w.place));
    });
  }

  function renderWedding(root, w, home) {
    if (root === document) document.title = w.title + ' · ' + w.date;
    setText(root, '[data-title]', (w.emoji ? w.emoji + ' ' : '') + w.title);
    setText(root, '[data-subtitle]', w.date + ' · ' + w.place);
    photo(root.querySelector('[data-photo]'), w.photo, w.title);
    var dl = root.querySelector('[data-details]');
    dl.textContent = '';
    section(dl, 'Venue', function (dd) {
      dd.appendChild(el('strong', null, w.venue));
      if (w.address) { dd.appendChild(document.createElement('br')); multiline(dd, w.address); }
      var map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(w.venue + ' ' + (w.address || ''));
      dd.appendChild(document.createElement('br'));
      var a = el('a', null, 'Open in Google Maps');
      a.href = map; a.target = '_blank'; a.rel = 'noopener';
      dd.appendChild(a);
    });
    section(dl, 'Schedule', function (dd) {
      if (!w.schedule || !w.schedule.length) { dd.className = 'todo'; dd.textContent = 'Times coming soon.'; return; }
      var ul = el('ul', 'schedule');
      w.schedule.forEach(function (s) {
        var li = el('li');
        li.appendChild(el('strong', null, s.time));
        li.appendChild(document.createTextNode(' ' + (s.event || '')));
        if (s.details) { li.appendChild(document.createElement('br')); li.appendChild(el('span', 'muted', s.details)); }
        ul.appendChild(li);
      });
      dd.appendChild(ul);
    });
    section(dl, 'Travel', function (dd) { multiline(dd, w.travel); });
    section(dl, 'Where to stay', function (dd) {
      if (!w.hotels || !w.hotels.length) { dd.className = 'todo'; dd.textContent = 'Hotel suggestions coming soon.'; return; }
      var ul = el('ul');
      w.hotels.forEach(function (h) {
        var li = el('li');
        if (safeUrl(h.link)) {
          var a = el('a', null, h.name); a.href = h.link; a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a);
        } else { li.appendChild(el('strong', null, h.name)); }
        if (h.notes) li.appendChild(document.createTextNode(' — ' + h.notes));
        ul.appendChild(li);
      });
      dd.appendChild(ul);
    });
    section(dl, 'RSVP', function (dd) {
      if (w.rsvp_note) { multiline(dd, w.rsvp_note); }
      if (safeUrl(w.rsvp_link)) {
        if (w.rsvp_note) dd.appendChild(document.createElement('br'));
        var a = el('a', 'btn', 'RSVP here'); a.href = w.rsvp_link; a.target = '_blank'; a.rel = 'noopener';
        dd.appendChild(a);
      }
    });
    if (w.faqs && w.faqs.length) {
      section(dl, 'FAQs', function (dd) {
        w.faqs.forEach(function (f) {
          var d = el('details');
          d.appendChild(el('summary', null, f.question));
          var p = el('p'); multiline(p, f.answer); d.appendChild(p);
          dd.appendChild(d);
        });
      });
    }
    setText(root, '[data-couple-footer]', home.couple);
  }

  window.WeddingSite = { renderHome: renderHome, renderWedding: renderWedding };
  var page = document.body.getAttribute('data-page');
  if (!page) return;
  var want = page === 'home' ? ['home', 'chinese', 'irish'] : ['home', page];
  Promise.all(want.map(load)).then(function (d) {
    if (page === 'home') renderHome(document, d[0], d[1], d[2]);
    else renderWedding(document, d[1], d[0]);
  }).catch(function (e) { console.error('Could not load site content', e); });
})();
