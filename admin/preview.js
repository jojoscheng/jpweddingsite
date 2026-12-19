// Live preview in the editor: renders each page with the real site's layout and styles.
(function () {
  var React = CMS.React;
  var h = React.createElement;
  var NAV = '<nav><a>Home</a><a>Chinese Wedding</a><a>Irish Wedding</a></nav>';
  var HOME =
    '<header><h1 data-couple></h1><p data-tagline></p></header>' + NAV +
    '<main><div data-photo></div><p data-intro></p><div class="cards">' +
    '<section class="card" data-card="chinese"><h2></h2><p></p><a class="btn">Details</a></section>' +
    '<section class="card irish" data-card="irish"><h2></h2><p></p><a class="btn">Details</a></section>' +
    '</div></main><footer>Made with love</footer>';
  var WEDDING =
    '<header><h1 data-title></h1><p data-subtitle></p></header>' + NAV +
    '<main><div data-photo></div><dl data-details></dl></main>' +
    '<footer>Made with love · <span data-couple-footer></span></footer>';

  var saved = {};
  function savedContent(name) {
    if (!saved[name]) {
      saved[name] = fetch('../content/' + name + '.json', { cache: 'no-cache' })
        .then(function (r) { return r.json(); })
        .catch(function () { return {}; });
    }
    return saved[name];
  }

  function data(props) {
    var d = props.entry.getIn(['data']);
    d = d && d.toJS ? d.toJS() : (d || {});
    if (d.photo) {
      var a = props.getAsset(d.photo);
      d.photo = a ? String(a) : d.photo;
    }
    return d;
  }

  function makePreview(kind) {
    return function Preview(props) {
      var ref = React.useRef(null);
      var d = data(props);
      React.useEffect(function () {
        var root = ref.current;
        if (!root || !window.WeddingSite) return;
        var others = kind === 'home' ? ['chinese', 'irish'] : ['home'];
        Promise.all(others.map(savedContent)).then(function (o) {
          if (!ref.current) return;
          root.className = 'preview-page' + (kind === 'home' ? '' : ' ' + kind);
          if (kind === 'home') {
            root.innerHTML = HOME;
            window.WeddingSite.renderHome(root, d, o[0], o[1]);
          } else {
            root.innerHTML = WEDDING;
            window.WeddingSite.renderWedding(root, d, o[0]);
          }
        });
      });
      return h('div', { ref: ref, className: 'preview-page' });
    };
  }

  CMS.registerPreviewStyle('../style.css');
  CMS.registerPreviewTemplate('home', makePreview('home'));
  CMS.registerPreviewTemplate('chinese', makePreview('chinese'));
  CMS.registerPreviewTemplate('irish', makePreview('irish'));
})();
