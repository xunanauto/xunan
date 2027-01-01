const $ = selector => document.querySelector(selector);
const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const rub = amount => `${money.format(amount)} ₽`;

const price = $('#calcPrice');
const rate = $('#calcRate');
const release = $('#calcRelease');
const engine = $('#calcEngineCc');
const broker = $('#brokerToggle');

const dateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Novosibirsk',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).formatToParts(new Date());

const part = name => dateParts.find(item => item.type === name).value;
const today = `${part('year')}-${part('month')}-${part('day')}`;
release.max = today;

// До 3 лет включительно: предел стоимости в евро, доля стоимости, минимум €/см³.
const newerRates = [
  [8500, 0.54, 2.5],
  [16700, 0.48, 3.5],
  [42300, 0.48, 5.5],
  [84500, 0.48, 7.5],
  [169000, 0.48, 15],
  [Infinity, 0.48, 20]
];

// Предел объёма в см³, ставка для машин свыше 3 до 5 лет, ставка свыше 5 лет.
const usedRates = [
  [1000, 1.5, 3],
  [1500, 1.7, 3.2],
  [1800, 2.5, 3.5],
  [2300, 2.7, 4.8],
  [3000, 3, 5],
  [Infinity, 3.6, 5.7]
];

function anniversary(date, years) {
  const [year, month, day] = date.split('-').map(Number);
  const targetYear = year + years;
  const lastDay = new Date(Date.UTC(targetYear, month, 0)).getUTCDate();
  const targetDay = String(Math.min(day, lastDay)).padStart(2, '0');

  return `${targetYear}-${String(month).padStart(2, '0')}-${targetDay}`;
}

function calculateDuty(carRub) {
  if (!release.value) {
    const catalogDate = car?.release;
    const catalogHint = catalogDate && !/^\d{4}-\d{2}-\d{2}$/.test(catalogDate)
      ? `В каталоге указано: ${catalogDate}. `
      : '';
    return { message: catalogHint + 'Укажите точную дату выпуска, чтобы рассчитать пошлину и итог.' };
  }
  if (!release.validity.valid) {
    return { message: 'Укажите корректную дату выпуска не позже сегодняшней.' };
  }

  const cc = Number(engine.value);
  if (!Number.isInteger(cc) || cc <= 0) {
    return { message: 'Выберите объём двигателя.' };
  }

  const euroRate = window.XUNAN_RATE?.eurValue;
  if (!Number.isFinite(euroRate) || euroRate <= 0) {
    return { message: 'Курс для расчёта пошлины пока недоступен.' };
  }

  if (today <= anniversary(release.value, 3)) {
    if (!(carRub > 0)) {
      return { message: 'Укажите цену автомобиля и курс юаня.' };
    }

    const valueEur = carRub / euroRate;
    const [, share, minimumPerCc] = newerRates.find(([limit]) => valueEur <= limit);

    return {
      amount: Math.max(valueEur * share, cc * minimumPerCc) * euroRate,
      message: 'До 3 лет включительно. Пошлина предварительно рассчитана по указанной цене.'
    };
  }

  const [, middleRate, olderRate] = usedRates.find(([limit]) => cc <= limit);
  const overFive = today > anniversary(release.value, 5);

  return {
    amount: cc * (overFive ? olderRate : middleRate) * euroRate,
    message: overFive ? 'Возраст старше 5 лет.' : 'Возраст свыше 3 до 5 лет включительно.'
  };
}

const id = new URLSearchParams(location.search).get('id');
const car = (window.XUNAN_CARS || []).find(item => String(item.id) === id);

if (car) {
  $('#calcCarName').textContent = car.title;
  price.value = car.priceCNY;
  release.value = car.release ?? '';
  const litres = Number(String(car.engine ?? '').replace(' л', '').replace(',', '.'));
  engine.value = litres > 0 ? String(Math.round(litres * 1000)) : '';
} else {
  $('#calcCarName').textContent = id === null
    ? 'Ручной расчёт'
    : 'Автомобиля сейчас нет в наличии. Введите данные вручную.';
}

rate.value = window.XUNAN_RATE?.value ?? '';

function render() {
  const priceCny = price.valueAsNumber;
  const yuanRate = rate.valueAsNumber;
  const hasPrice = price.validity.valid && rate.validity.valid
    && priceCny > 0 && yuanRate > 0;
  const carRub = hasPrice ? priceCny * yuanRate : 0;
  const bankFee = carRub * 0.02;
  const brokerFee = broker.checked ? 50000 : 0;
  const duty = calculateDuty(carRub);
  const hasDuty = Number.isFinite(duty.amount);

  $('#lineCar').textContent = hasPrice ? rub(carRub) : '—';
  $('#lineBank').textContent = hasPrice ? rub(bankFee) : '—';
  $('#calcDuty').textContent = hasDuty ? rub(duty.amount) : '—';
  $('#calcDutyStatus').textContent = duty.message;
  $('#brokerValue').textContent = rub(brokerFee);
  $('#brokerLabel').textContent = broker.checked ? 'с брокером' : 'без брокера';

  $('#totalValue').textContent = hasPrice && hasDuty
    ? rub(carRub + bankFee + duty.amount + brokerFee)
    : '—';
}

rate.addEventListener('input', () => {
  rate.dataset.manual = '1';
});

[price, rate, release, engine, broker].forEach(field => {
  field.addEventListener('input', render);
});

window.addEventListener('xunan-rate-updated', event => {
  if (!rate.dataset.manual) {
    rate.value = event.detail.value ?? '';
  }
  render();
});

const menu = $('.menu-toggle');
if (menu) menu.onclick = () => $('.topbar nav').classList.toggle('open');

render();
