(() => {
  const history = document.querySelector('[data-history]');
  if (!history) return;

  // Importes en COP: Hoko, Logi, gastos del Excel y resultado informado de WhatsApp y distribución.
  // null indica ausencia de datos; cero es un resultado informado.
  const months = [
    ['2025', 'Jul.', 1500352, null, null, 1750214],
    ['2025', 'Ago.', 5044606, null, null, 5320030],
    ['2025', 'Sept.', 5435441, null, null, 5187120],
    ['2025', 'Oct.', 2438687, null, null, 1829230],
    ['2025', 'Nov.', 2377126, null, null, 2531869],
    ['2025', 'Dic.', 1621543, null, null, 1216721],
    ['2026', 'Ene.', 1337644, null, null, 1287352],
    ['2026', 'Feb.', 1049479, null, null, 987153],
    ['2026', 'Mar.', 2393942, null, null, 2673988],
    ['2026', 'Abr.', 2803295, null, null, 2743122],
    ['2026', 'May.', -838355, null, 1058916, 1734356],
    ['2026', 'Jun.', null, null, null, 0],
    ['2026', 'Jul.', null, 233366, 3830937, 1983245],
    ['2026', 'Ago.', null, 2575767, 25218, 2872438],
    ['2026', 'Sept.', null, 4292080, 1532336, 5235784],
    ['2026', 'Oct.', 28846, 5858302, 2504624, 9434213],
    ['2026', 'Nov.', null, 11764371, null, 10832231],
  ].map(([year, month, hoko, logi, gastos, whatsappDistribution]) => {
    const subtotal = hoko === null && logi === null ? null : (hoko ?? 0) + (logi ?? 0);
    return { year, month, hoko, logi, gastos, subtotal, whatsappDistribution, total: (subtotal ?? 0) + whatsappDistribution };
  });

  const number = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });
  const amount = (value) => {
    if (value === null) return '—';
    return `${value < 0 ? '−' : ''}${number.format(Math.abs(value))}`;
  };

  const series = ['hoko', 'logi', 'gastos', 'subtotal', 'whatsappDistribution', 'total'];

  function totals(rows) {
    return Object.fromEntries(series.map((key) => {
      const sum = rows.reduce((previous, row) => previous + (row[key] ?? 0), 0);
      return [key, sum];
    }));
  }

  const all = totals(months);
  history.querySelectorAll('[data-history-value]').forEach((element) => {
    const key = element.dataset.historyValue;
    if (Object.hasOwn(all, key)) element.textContent = amount(all[key]);
  });

  const millions = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat('es-CO', { style: 'percent', signDisplay: 'always', maximumFractionDigits: 1 });
  history.querySelector('[data-business-margin]').textContent = `≈ $${millions.format(all.total / 1000000)} millones`;
  history.querySelector('[data-business-uplift]').textContent = percent.format(all.whatsappDistribution / all.subtotal);

  const period = history.querySelector('[data-history-period]');
  const body = history.querySelector('[data-history-rows]');
  const footer = history.querySelector('[data-history-total-row]');
  const chart = history.querySelector('[data-history-chart]');

  function cells(label, figures) {
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;

    return [heading, ...series.map((key) => {
      const cell = document.createElement('td');
      const value = figures[key];
      cell.textContent = amount(value);
      if (value < 0) cell.classList.add('history-loss');
      return cell;
    })];
  }

  function chartColumn(row, max) {
    const column = document.createElement('span');
    const positive = document.createElement('span');
    const negative = document.createElement('span');
    const bar = document.createElement('span');
    const label = document.createElement('span');
    const margin = row.total;

    column.className = 'history-chart-column';
    column.title = `${row.month} ${row.year} · ${amount(margin)}`;
    column.style.setProperty('--bar-size', `${100 * Math.abs(margin) / max}%`);
    positive.className = 'history-chart-positive';
    negative.className = 'history-chart-negative';
    bar.className = 'history-chart-bar';
    label.className = 'history-chart-label';
    label.textContent = `${row.month} ${row.year.slice(-2)}`;

    if (margin !== 0) {
      (margin > 0 ? positive : negative).append(bar);
    }
    column.append(positive, negative, label);
    return column;
  }

  function render() {
    const selected = period.value;
    const visible = selected === 'todos' ? months : months.filter((row) => row.year === selected);

    body.replaceChildren(...visible.map((row) => {
      const element = document.createElement('tr');
      element.append(...cells(`${row.month} ${row.year}`, row));
      return element;
    }));
    footer.replaceChildren(...cells(selected === 'todos' ? 'Total' : `Total ${selected}`, totals(visible)));

    const max = Math.max(1, ...visible.map((row) => Math.abs(row.total)));
    chart.replaceChildren(...visible.map((row) => chartColumn(row, max)));
  }

  period.addEventListener('change', render);
  let screenPeriod;
  window.addEventListener('beforeprint', () => {
    screenPeriod ??= period.value;
    period.value = 'todos';
    render();
  });
  window.addEventListener('afterprint', () => {
    if (screenPeriod === undefined) return;
    period.value = screenPeriod;
    screenPeriod = undefined;
    render();
  });
  render();
})();
