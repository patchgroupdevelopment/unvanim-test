// One invented complex with every field filled in, so the page can be judged as a whole. Shown as "Nümunə".
// Pictures: see PICTURES.md (500-516); plans, master plan, logo and videos 8-9 are our own drawings.
const t = (az, ru) => ({ az, ru });
export const lepePark = {
  tagline: t('Dənizin səsi ilə oyanan üç qüllə', 'Три башни, где утро начинается с моря'),
  logo: 525, cover: 500, photos: [500, 502], flats: 276, land: 1.4, ceiling: 3, parking: 180, floors: 16,
  about: t('Ləpə Park üç qüllədən ibarətdir. Binalar elə yerləşib ki, mənzillərin çoxu dənizə açılır, həyət isə maşınsız qalır.\n\nGiriş qatında geniş lobbi, idman zalı və qapalı hovuz var. Parkinq yerin altındadır, həyətdə uşaq meydançası və yaşıllıq salınır. Mənzillər 48 m²-dən 122 m²-ə qədərdir.',
    'Ləpə Park состоит из трёх башен. Дома стоят так, что большинство квартир смотрит на море, а двор остаётся без машин.\n\nНа первом этаже просторное лобби, спортзал и крытый бассейн. Парковка под землёй, во дворе детская площадка и зелень. Квартиры от 48 до 122 м².'),
  gallery: [{ group: 'out', photos: [500, 502] }, { group: 'in', photos: [515, 507, 505, 509, 506, 510] }, { group: 'yard', photos: [503] }, { group: 'view', photos: [508, 511] }],
  plans: [
    { name: '1A', rooms: 1, area: 48, price: 139200, photo: 520, state: 'sale' },
    { name: '2A', rooms: 2, area: 72, price: 208800, photo: 521, state: 'few' },
    { name: '2B', rooms: 2, area: 84, price: 243600, photo: 522, state: 'sale' },
    { name: '3A', rooms: 3, area: 104, price: 301600, photo: 523, state: 'sale' },
    { name: '3B', rooms: 3, area: 122, price: 353800, photo: 524, state: 'sold' },
  ],
  master: { photo: 516, pins: [
    { x: 28.7, y: 13.8, name: t('1-ci bina', 'Корпус 1'), floors: 16, flats: 96, handover: '2027-02', status: 'building' },
    { x: 59.4, y: 17, name: t('2-ci bina', 'Корпус 2'), floors: 16, flats: 96, handover: '2027-04', status: 'building' },
    { x: 80.6, y: 32.5, name: t('3-cü bina', 'Корпус 3'), floors: 14, flats: 84, handover: '2027-06', status: 'building' },
  ] },
  amenities: ['yard', 'playground', 'security', 'cctv', 'parking', 'lift', 'generator', 'pool', 'gym', 'lobby', 'kindergarten', 'shop'],
  tech: {
    structure: t('Monolit dəmir-beton karkas', 'Монолитный железобетонный каркас'),
    facade: t('Havalandırılan fasad, daş və şüşə', 'Вентилируемый фасад, камень и стекло'),
    heating: t('Hər mənzildə fərdi kombi', 'Индивидуальный котёл в каждой квартире'),
    gas: t('Daimi', 'Постоянный'),
    water: t('Daimi, ehtiyat su çəni ilə', 'Постоянная, с запасным резервуаром'),
    lifts: t('Hər binada 3 lift, biri yük üçün', 'По 3 лифта в корпусе, один грузовой'),
    finish: t('Təmirsiz (podmayak)', 'Без отделки, под маяк'),
    docs: t('Çıxarış təhvildən sonra verilir', 'Выписка выдаётся после сдачи'),
  },
  videos: [{ n: 8, w: 1280, h: 720 }, { n: 9, w: 720, h: 1280 }],
  progress: [
    { date: '2026-12', percent: 68, photo: 514, note: t('Karkasın son mərtəbələri tökülür, fasada başlanıb.', 'Заливают последние этажи каркаса, начат фасад.') },
    { date: '2026-08', percent: 45, photo: 513, note: t('Birinci binada 9-cu mərtəbə hazırdır.', 'В первом корпусе готов 9-й этаж.') },
    { date: '2026-03', percent: 22, photo: 512, note: t('Yeraltı parkinq bitib, ilk mərtəbələrin karkası tökülüb.', 'Готова подземная парковка, залит каркас первых этажей.') },
  ],
  pay: {
    cash: t('Tam ödənişdə qiymətdən 5 % endirim', 'Скидка 5 % при полной оплате'),
    down: 30, months: 24, inst: t('Faizsiz, inşaatçı ilə birbaşa', 'Без процентов, напрямую с застройщиком'),
    mortgage: t('İlkin ödəniş 20 %-dən, müddət 25 ilədək', 'Первый взнос от 20 %, срок до 25 лет'),
  },
  office: { address: t('Kompleksin girişi, 1-ci bina (nümunə ünvan)', 'Вход в комплекс, корпус 1 (адрес для примера)'), hours: t('Hər gün 10:00-19:00', 'Ежедневно 10:00-19:00') },
  brochure: 'doc/lepe-park.pdf',
  faq: [
    { q: t('Mənzillər təmirlə verilir?', 'Квартиры сдаются с ремонтом?'), a: t('Xeyr, təmirsiz verilir: divarlar suvaqlı, döşəmə hamarlanmış, elektrik xətti mənzilə çəkilmiş olur.', 'Нет, без ремонта: стены оштукатурены, пол выровнен, электрика заведена в квартиру.') },
    { q: t('Parkinq yeri qiymətə daxildir?', 'Парковка входит в цену?'), a: t('Parkinq yeri ayrıca satılır. 276 mənzil üçün 180 yer var.', 'Место продаётся отдельно. На 276 квартир предусмотрено 180 мест.') },
    { q: t('Daxili kreditdə faiz varmı?', 'Есть ли проценты в рассрочке?'), a: t('Xeyr. 30 % ilkin ödənişdən sonra qalan məbləğ 24 aya bərabər bölünür.', 'Нет. После первого взноса 30 % остаток делится поровну на 24 месяца.') },
    { q: t('Tikintiyə gəlib baxmaq olar?', 'Можно приехать на стройку?'), a: t('Bəli, satış ofisi ilə vaxtı razılaşdırmaq kifayətdir.', 'Да, достаточно договориться о времени с офисом продаж.') },
  ],
  news: [
    { date: '2026-12-15', title: t('Qış üçün nağd ödənişə 5 % endirim', 'Зимняя скидка 5 % при оплате наличными'), text: t('Endirim fevralın sonunadək bütün satışda olan planlara aiddir.', 'Скидка действует до конца февраля на все планировки в продаже.'), photo: 507 },
    { date: '2026-11-20', title: t('Üçüncü binanın satışı açıldı', 'Открыты продажи в третьем корпусе'), text: t('14 mərtəbə, 84 mənzil, təhvil iyun 2027.', '14 этажей, 84 квартиры, сдача в июне 2027.'), photo: 511 },
  ],
};
