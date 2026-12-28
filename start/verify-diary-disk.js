import {openDiary} from '/start/sync.js?v=day31';
import {hasRecords, reconcile} from '/start/reconcile.js?v=31';
import {openDiskDiary} from '/start/disk-diary.js';

const status = document.querySelector('[role=status]');
const button = document.querySelector('button');
const session = () => {
  try { return JSON.parse(localStorage.getItem('igl_cab')); }
  catch { return null; }
};
const same = (active, initial) => active?.email === initial?.email && active?.token === initial?.token;
const canonical = data => JSON.stringify(data, (_key, value) =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
    : value);

function currentLogin() {
  const user = session();
  return user?.email && user.token ? user : null;
}

async function migrate() {
  const access = currentLogin();
  if (!access) return;
  const current = () => same(session(), access) ? access : null;
  button.disabled = true;
  try {
    status.textContent = 'Проверяем доступ к копии на Яндекс Диске…';
    const disk = await openDiskDiary(current);
    status.textContent = 'Читаем дневник с текущего сервера…';
    const legacy = await openDiary(current);
    if (!hasRecords(legacy.data)) {
      status.textContent = 'На текущем сервере у этого аккаунта нет дневника для переноса.';
      return;
    }
    status.textContent = 'Записываем зашифрованную копию на Яндекс Диск…';
    const snapshot = reconcile(legacy.data, disk.data);
    if (canonical(snapshot) !== canonical(disk.data)) await disk.save(snapshot);
    status.textContent = 'Скачиваем и проверяем копию…';
    const restored = await openDiskDiary(current);
    const legacyAgain = await openDiary(current);
    if (legacyAgain.revision !== legacy.revision || canonical(legacyAgain.data) !== canonical(legacy.data)) {
      status.textContent = 'Во время проверки появились новые записи. Нажмите кнопку ещё раз.';
      return;
    }
    if (restored.revision !== disk.revision || canonical(restored.data) !== canonical(snapshot)) {
      status.textContent = 'Копия не совпала с исходным дневником. Переключение остановлено.';
      return;
    }
    if (!current()) return;
    status.textContent = 'Копия на Яндекс Диске проверена. Дневник восстановлен и совпадает с исходным.';
    status.dataset.verified = 'true';
  } catch (error) {
    const help = {
      401: 'Не удалось подтвердить вход в кабинет.',
      409: 'Во время проверки появилась другая версия. Повторите проверку.',
      413: 'Дневник превышает лимит размера.',
      429: 'Достигнут лимит запросов. Повторите позже.'
    };
    status.textContent = help[error.status] || 'Сервис временно недоступен. Повторите проверку позже.';
  } finally {
    button.disabled = false;
  }
}

if (currentLogin()) {
  button.disabled = false;
  status.textContent = 'Готово к проверке.';
  button.addEventListener('click', migrate);
} else {
  status.textContent = 'Проверка доступна только владельцу выбранного дневника.';
}
