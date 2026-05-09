/* ── Глаза основного слона следят за курсором ── */
(function () {
  var eyeL = document.getElementById('eye-left');
  var eyeR = document.getElementById('eye-right');
  if (!eyeL || !eyeR) return;

  var MAX = 18;

  document.addEventListener('mousemove', function (e) {
    var svg = eyeL.closest('svg');
    var rect = svg.getBoundingClientRect();
    var svgW = rect.width;
    var svgH = rect.height;

    var relX = (e.clientX - rect.left) / svgW;
    var relY = (e.clientY - rect.top) / svgH;

    var dx = (relX - 0.5) * 2;
    var dy = (relY - 0.5) * 2;

    var len = Math.sqrt(dx * dx + dy * dy);
    if (len > 1) { dx /= len; dy /= len; }

    var tx = dx * MAX;
    var ty = dy * MAX;

    eyeL.style.transform = 'translate(' + tx + 'px, ' + ty + 'px)';
    eyeR.style.transform = 'translate(' + tx + 'px, ' + ty + 'px)';
  });

  /* ── Подмигивание при наведении ── */
  var elephant = eyeL.closest('svg');
  var winkCooldown = false;
  elephant.addEventListener('mouseenter', function () {
    if (winkCooldown) return;
    winkCooldown = true;
    var eyeRPath = eyeR.querySelector('path');
    var origD = eyeRPath.getAttribute('d');
    var bbox = eyeRPath.getBBox();
    var cx = bbox.x + bbox.width / 2;
    var cy = bbox.y + bbox.height / 2;
    var hw = bbox.width / 2;
    var winkD = 'M' + (cx - hw) + ' ' + cy
      + ' C ' + (cx - hw * 0.5) + ' ' + (cy + 12) + ' ' + (cx + hw * 0.5) + ' ' + (cy + 12) + ' ' + (cx + hw) + ' ' + cy;
    eyeRPath.setAttribute('d', winkD);
    eyeRPath.setAttribute('stroke', 'black');
    eyeRPath.setAttribute('stroke-width', '3');
    setTimeout(function () {
      eyeRPath.setAttribute('d', origD);
      eyeRPath.removeAttribute('stroke');
      eyeRPath.removeAttribute('stroke-width');
    }, 400);
    setTimeout(function () {
      winkCooldown = false;
    }, 3000);
  });
})();

/* ── Eye tracking for small decorative elephant ── */
(function () {
  var eyeLS = document.getElementById('eye-left-small');
  var eyeRS = document.getElementById('eye-right-small');
  if (!eyeLS || !eyeRS) return;

  var MAX_S = 6;

  function getAngle(el) {
    var style = getComputedStyle(el);
    var rot = style.rotate;
    if (rot && rot !== 'none') {
      return parseFloat(rot) * Math.PI / 180;
    }
    var m = style.transform;
    if (m && m !== 'none') {
      var values = m.split('(')[1].split(')')[0].split(',');
      return Math.atan2(parseFloat(values[1]), parseFloat(values[0]));
    }
    return 0;
  }

  document.addEventListener('mousemove', function (e) {
    var svg = eyeLS.closest('svg');
    var wrapper = svg.closest('.decorative-elephant');

    var rect = svg.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;

    var dx = e.clientX - cx;
    var dy = e.clientY - cy;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    dx /= len;
    dy /= len;

    var angle = getAngle(wrapper);
    var cos = Math.cos(-angle);
    var sin = Math.sin(-angle);
    var lx = dx * cos - dy * sin;
    var ly = dx * sin + dy * cos;

    eyeLS.style.transform = 'translate(' + (lx * MAX_S) + 'px, ' + (ly * MAX_S) + 'px)';
    eyeRS.style.transform = 'translate(' + (lx * MAX_S) + 'px, ' + (ly * MAX_S) + 'px)';
  });
})();

/* ── Резервируем место под нижнюю навигацию ── */
(function () {
  var root = document.documentElement;
  var nav = document.querySelector('.nav');
  if (!nav) return;

  function syncNavReservedSpace() {
    var navStyles = window.getComputedStyle(nav);
    var navBottom = parseFloat(navStyles.bottom) || 0;
    var navHeight = Math.ceil(nav.getBoundingClientRect().height);
    root.style.setProperty('--nav-reserved-space', Math.max(navBottom + navHeight, 0) + 'px');
  }

  syncNavReservedSpace();
  window.addEventListener('resize', syncNavReservedSpace);
  window.addEventListener('load', syncNavReservedSpace);

  if (window.ResizeObserver) {
    var navResizeObserver = new ResizeObserver(syncNavReservedSpace);
    navResizeObserver.observe(nav);
  }
})();

/* ── План этажа: интерактивные плашки + слоник-маркер ── */
(function () {
  var floorMarkerMap = {
    'floor-1': {
      'floor-feature--thermo': { x: 23.5, y: 37.0 },
      'floor-feature--steam': { x: 41.5, y: 49.5 },
      'floor-feature--snow': { x: 13.8, y: 47.2 },
      'floor-feature--waves': { x: 57.5, y: 33.5 },
      'floor-feature--bubbles': { x: 52.8, y: 37.8 },
      'floor-feature--drop': { x: 49.3, y: 30.2 },
      'floor-feature--cascade': { x: 78.8, y: 31.8 }
    },
    'floor-2': {
      'floor-feature--cup': { x: 78.0, y: 60.0 },
      'floor-feature--cutlery': { x: 32.0, y: 60.0 },
      'floor-feature--ball': { x: 53.5, y: 71.5 },
      'floor-feature--thermo': { x: 83.5, y: 69.0 },
      'floor-feature--massage': { x: 51.5, y: 37.0 },
      'floor-feature--seat': { x: 50.5, y: 90.5 }
    },
    'floor-3': {
      'floor-feature--wine': { x: 49.0, y: 86.0 },
      'floor-feature--seat': { x: 56.0, y: 43.0 }
    },
    'floor-4': {
      'floor-feature--wine': { x: 37.0, y: 87.0 },
      'floor-feature--seat': { x: 58.0, y: 19.0 },
      'floor-feature--wood': { x: 15.5, y: 26.5 },
      'floor-feature--drop': { x: 17.5, y: 56.0 },
      'floor-feature--bubbles': { x: 34.0, y: 63.0 },
      'floor-feature--infrared': { x: 74.5, y: 64.5 },
      'floor-feature--thermo': { x: 87.0, y: 41.0 },
      'floor-feature--steam': { x: 92.5, y: 54.5 },
      'floor-feature--massage': { x: 73.5, y: 76.0 },
      'floor-feature--sun': { x: 43.5, y: 15.8 }
    }
  };

  function getFeatureKey(feature) {
    for (var i = 0; i < feature.classList.length; i++) {
      var className = feature.classList[i];
      if (className.indexOf('floor-feature--') === 0) return className;
    }
    return '';
  }

  function setActiveFeature(section, feature) {
    var visual = section.querySelector('.floor-showcase__visual');
    var features = section.querySelectorAll('.floor-showcase__panel--plan .floor-feature');
    if (!visual || !feature) return;

    for (var i = 0; i < features.length; i++) {
      features[i].classList.remove('is-active');
      features[i].setAttribute('aria-pressed', 'false');
    }

    feature.classList.add('is-active');
    feature.setAttribute('aria-pressed', 'true');
    visual.style.setProperty('--marker-x', feature.getAttribute('data-marker-x') + '%');
    visual.style.setProperty('--marker-y', feature.getAttribute('data-marker-y') + '%');
    visual.classList.add('has-marker');
  }

  function installMarker(section) {
    var sectionMap = floorMarkerMap[section.id];
    var visual = section.querySelector('.floor-showcase__visual');
    var features = section.querySelectorAll('.floor-showcase__panel--plan .floor-feature');
    var marker;
    var markerImg;
    var firstMapped = null;
    var activeFeature = null;

    if (!sectionMap || !visual || !features.length) return;

    marker = document.createElement('div');
    marker.className = 'floor-showcase__marker';
    marker.setAttribute('aria-hidden', 'true');

    markerImg = document.createElement('img');
    markerImg.src = 'img/elephant-small.svg';
    markerImg.alt = '';
    marker.appendChild(markerImg);
    visual.appendChild(marker);

    for (var i = 0; i < features.length; i++) {
      var feature = features[i];
      var featureKey = getFeatureKey(feature);
      var point = sectionMap[featureKey];

      if (!point) continue;

      if (!firstMapped) firstMapped = feature;
      if (feature.classList.contains('is-active')) activeFeature = feature;

      feature.setAttribute('role', 'button');
      feature.setAttribute('tabindex', '0');
      feature.setAttribute('aria-pressed', feature.classList.contains('is-active') ? 'true' : 'false');
      feature.setAttribute('data-marker-x', point.x);
      feature.setAttribute('data-marker-y', point.y);

      feature.addEventListener('click', function () {
        setActiveFeature(section, this);
      });

      feature.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        setActiveFeature(section, this);
      });
    }

    setActiveFeature(section, activeFeature || firstMapped);
  }

  var sections = document.querySelectorAll('.floor-showcase');
  for (var i = 0; i < sections.length; i++) {
    installMarker(sections[i]);
  }
})();
