/* ── Форма заявки: валидация и переход на подтверждение ── */
(function () {
  var form = document.getElementById('booking-form');
  if (!form) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var data = new FormData(form);
    var params = new URLSearchParams();
    data.forEach(function (value, key) {
      params.append(key, value);
    });

    window.location.href = 'confirmation.html?' + params.toString();
  });
})();

/* ── Подтверждение: достаём данные из query-string и подставляем ── */
(function () {
  var summary = document.getElementById('confirmation-summary');
  if (!summary) return;

  var params = new URLSearchParams(window.location.search);
  var fields = {
    'confirm-name': params.get('name') || '—',
    'confirm-phone': params.get('phone') || '—',
    'confirm-date': params.get('date') || '—',
    'confirm-time': params.get('time') || '—',
    'confirm-floor': params.get('floor') || '—',
    'confirm-guests': params.get('guests') || '—'
  };

  Object.keys(fields).forEach(function (id) {
    var node = document.getElementById(id);
    if (node) node.textContent = fields[id];
  });

  var ticket = 'PB-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  var ticketEl = document.getElementById('confirm-ticket');
  if (ticketEl) ticketEl.textContent = ticket;
})();
