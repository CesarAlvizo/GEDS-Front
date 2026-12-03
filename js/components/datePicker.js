const DATE_FORMAT = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
const FULL_DATE_FORMAT = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const MONTH_FORMAT = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' });
const WEEKDAYS = [
  ['L', 'Lunes'], ['M', 'Martes'], ['M', 'Miércoles'], ['J', 'Jueves'],
  ['V', 'Viernes'], ['S', 'Sábado'], ['D', 'Domingo']
];

function parseDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createIcon(paths) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('date-picker-icon');
  for (const pathData of paths) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    svg.append(path);
  }
  return svg;
}

function createButton(label, className, paths = []) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  if (paths.length) button.append(createIcon(paths));
  return button;
}

export function attachDatePicker(input, label) {
  const wrapper = document.createElement('div');
  wrapper.className = 'date-picker-control';
  input.before(wrapper);
  wrapper.append(input);
  input.classList.add('date-picker-source');
  input.tabIndex = -1;
  input.setAttribute('aria-hidden', 'true');

  const buttonId = `${input.id}-trigger`;
  const dialogId = `${input.id}-calendar`;
  const valueId = `${input.id}-value`;
  const visibleLabel = input.closest('.field')?.querySelector('label');
  if (visibleLabel && !visibleLabel.id) visibleLabel.id = `${input.id}-label`;

  const trigger = document.createElement('button');
  trigger.id = buttonId;
  trigger.type = 'button';
  trigger.className = 'date-picker-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', dialogId);
  if (visibleLabel?.id) trigger.setAttribute('aria-labelledby', `${visibleLabel.id} ${valueId}`);

  const triggerText = document.createElement('span');
  triggerText.id = valueId;
  triggerText.className = 'date-picker-trigger-text';
  const calendarIcon = createIcon([
    'M8 2v4m8-4v4M4 9h16M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z'
  ]);
  const chevron = createIcon(['m7 10 5 5 5-5']);
  chevron.classList.add('date-picker-chevron');
  trigger.append(calendarIcon, triggerText, chevron);

  const popover = document.createElement('div');
  popover.id = dialogId;
  popover.className = 'date-picker-popover';
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-label', `Calendario: ${label}`);
  popover.hidden = true;

  const heading = document.createElement('div');
  heading.className = 'date-picker-heading';
  const monthLabel = document.createElement('h2');
  monthLabel.className = 'date-picker-month';
  monthLabel.setAttribute('aria-live', 'polite');
  const previous = createButton('Mes anterior', 'date-picker-nav', ['m15 18-6-6 6-6']);
  const next = createButton('Mes siguiente', 'date-picker-nav', ['m9 18 6-6-6-6']);
  heading.append(monthLabel, previous, next);

  const calendar = document.createElement('div');
  calendar.className = 'date-picker-calendar';
  const weekdays = document.createElement('div');
  weekdays.className = 'date-picker-weekdays';
  WEEKDAYS.forEach(([shortName, fullName]) => {
    const day = document.createElement('span');
    day.textContent = shortName;
    day.setAttribute('aria-label', fullName);
    day.title = fullName;
    weekdays.append(day);
  });
  const days = document.createElement('div');
  days.className = 'date-picker-days';
  calendar.append(weekdays, days);

  const footer = document.createElement('div');
  footer.className = 'date-picker-footer';
  const clear = createButton('Limpiar fecha', 'date-picker-action');
  clear.textContent = 'Limpiar';
  const todayButton = createButton('Seleccionar hoy', 'date-picker-action date-picker-today');
  todayButton.textContent = 'Hoy';
  footer.append(clear, todayButton);
  popover.append(heading, calendar, footer);
  wrapper.append(trigger, popover);

  let visibleMonth = new Date();
  visibleMonth.setDate(1);

  function render() {
    const selected = input.value;
    const today = toIsoDate(new Date());
    const min = input.min;
    const max = input.max;
    const valueDate = parseDate(selected);
    if (valueDate) triggerText.textContent = DATE_FORMAT.format(valueDate);
    else triggerText.textContent = 'Selecciona una fecha';

    monthLabel.textContent = MONTH_FORMAT.format(visibleMonth);
    const monthKey = toIsoDate(visibleMonth).slice(0, 7);
    previous.disabled = Boolean(min && monthKey <= min.slice(0, 7));
    next.disabled = Boolean(max && monthKey >= max.slice(0, 7));
    days.replaceChildren();

    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const leading = (firstDay.getDay() + 6) % 7;
    const dayCount = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
    for (let index = 0; index < leading; index++) {
      const spacer = document.createElement('span');
      spacer.className = 'date-picker-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      days.append(spacer);
    }

    for (let dayNumber = 1; dayNumber <= dayCount; dayNumber++) {
      const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), dayNumber);
      const isoDate = toIsoDate(date);
      const dayButton = document.createElement('button');
      dayButton.type = 'button';
      dayButton.className = 'date-picker-day';
      dayButton.textContent = String(dayNumber);
      dayButton.setAttribute('aria-label', FULL_DATE_FORMAT.format(date));
      dayButton.setAttribute('aria-pressed', String(isoDate === selected));
      dayButton.disabled = Boolean((min && isoDate < min) || (max && isoDate > max));
      if (isoDate === selected) dayButton.classList.add('is-selected');
      if (isoDate === today) dayButton.classList.add('is-today');
      dayButton.addEventListener('click', () => selectDate(isoDate));
      days.append(dayButton);
    }

    const todayValue = toIsoDate(new Date());
    todayButton.disabled = Boolean((min && todayValue < min) || (max && todayValue > max));
  }

  function close(returnFocus = false) {
    popover.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }

  function selectDate(value) {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    render();
    close(true);
  }

  function open() {
    if (!popover.hidden) {
      close();
      return;
    }
    visibleMonth = parseDate(input.value) || new Date();
    visibleMonth.setDate(1);
    render();
    popover.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    (days.querySelector('.is-selected:not(:disabled)')
      || days.querySelector('.is-today:not(:disabled)')
      || days.querySelector('.date-picker-day:not(:disabled)'))?.focus();
  }

  trigger.addEventListener('click', open);
  previous.addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    render();
  });
  next.addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    render();
  });
  clear.addEventListener('click', () => selectDate(''));
  todayButton.addEventListener('click', () => selectDate(toIsoDate(new Date())));
  document.addEventListener('pointerdown', event => {
    if (!wrapper.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !popover.hidden) close(true);
  });
  input.addEventListener('change', render);

  render();
  return { refresh: render };
}
