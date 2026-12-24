// Information pages: about, contact, questions, rules, terms, privacy, safety, partners.
// The facts here must match rules.js (what the bot checks) and server/schema.sql (what is stored).
import { tr, esc, OWN_PHONE } from './core.js';
import { DEFAULTS } from './rules.js';

export const SOCIAL = [['Instagram', 'https://www.instagram.com/unvanim.az', '@unvanim.az'], ['TikTok', 'https://www.tiktok.com/@unvanimaz', '@unvanimaz'], ['YouTube', 'https://www.youtube.com/@unvanimaz', '@unvanimaz']];
const WA = `https://wa.me/${OWN_PHONE.slice(1)}`;
const CAMERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/></svg>';
const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="16.5" r="3.5"/><path d="M12.5 16.5V4c.4 2.8 2.4 4.7 5.5 5"/></svg>';
const SCREEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10.2 9.3v5.4l4.6-2.7z"/></svg>';
const MARK = { Instagram: CAMERA, TikTok: NOTE, YouTube: SCREEN };
const PHONE = '+994 55 261 18 17';

// Order of the footer and of the list on the profile page.
export const INFO = {
  haqqimizda: ['Haqqımızda', 'О нас'],
  elaqe: ['Əlaqə', 'Контакты'],
  suallar: ['Suallar və cavablar', 'Вопросы и ответы'],
  'tehlukesiz-alis': ['Təhlükəsiz alış və kirayə', 'Безопасная покупка и аренда'],
  'agentlikler-ucun': ['Agentliklər və tikinti şirkətləri üçün', 'Агентствам и застройщикам'],
  qaydalar: ['Elan yerləşdirmə qaydaları', 'Правила размещения'],
  sertler: ['İstifadə şərtləri', 'Условия использования'],
  mexfilik: ['Məxfilik siyasəti', 'Политика конфиденциальности'],
};
export const infoLinks = (ctx, keys = Object.keys(INFO)) => keys.map((k) => `<a href="${ctx.href(ctx.lang, k)}">${tr(ctx.lang)(...INFO[k])}</a>`).join('');

// Every legal statement on /tehlukesiz-alis names its official source; all of them were read on 24.12.2026.
const out = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const ASAN_URL = 'https://asan.gov.az/az/service/asan-xidmetler/notariat-fealiyyeti/eqdlerin-ve-etibarnamelerin-tesdiq-edilmesi/dasinmaz-emlakin-alqi-satqi-mueqavilesinin-tesdiqi';
const ASAN = (T) => out(ASAN_URL, T('mənbə: ASAN xidmət', 'источник: ASAN xidmət'));
const EMLAK = (T) => out('https://emlak.gov.az/az/page/view/43', T('mənbə: Əmlak Məsələləri Dövlət Xidməti', 'источник: Госслужба по вопросам имущества'));

// A page is { lead, desc, parts: [[heading, ...blocks]] }. A string block is a paragraph, an array is a list.
const PAGES = {
  haqqimizda: (T, a) => ({
    title: T('Haqqımızda: pulsuz əmlak portalı', 'О нас: бесплатный портал недвижимости'),
    lead: T('Unvanim.az Azərbaycanda ev, torpaq və obyekt elanları üçün pulsuz portaldır.', 'Unvanim.az — бесплатный портал объявлений о жилье, земле и коммерческой недвижимости в Азербайджане.'),
    desc: T('Unvanim.az nədir, kimlər üçündür və necə işləyir: pulsuz əmlak elanları, avtomatik yoxlama, xəritə.', 'Что такое Unvanim.az, для кого он и как работает: бесплатные объявления о недвижимости, автоматическая проверка, карта.'),
    parts: [
      [T('Nə üçün yaratdıq', 'Зачем мы это сделали'),
        T('Ev axtaran adam qiyməti, sahəni, yeri və sənədi bir baxışda görməlidir. Ona görə hər elan eyni qaydada yazılır: qiymət və sahə məcburidir, sənədin növü və təmir ayrıca sahələrdədir, yer isə xəritədədir.', 'Человек, который ищет жильё, должен сразу видеть цену, площадь, место и документ. Поэтому все объявления устроены одинаково: цена и площадь обязательны, вид документа и ремонт указаны в отдельных полях, место отмечено на карте.')],
      [T('Kimlər üçündür', 'Для кого'), [
        T('<b>Alıcı və kirayəçi:</b> filtrlər, xəritədə axtarış, seçilmişlər və müqayisə.', '<b>Покупатель и арендатор:</b> фильтры, поиск на карте, избранное и сравнение.'),
        T('<b>Əmlak sahibi:</b> hesab açıb elanını özü yerləşdirir, düzəldir və bağlayır.', '<b>Собственник:</b> создаёт аккаунт и сам размещает, меняет и закрывает объявление.'),
        T('<b>Əmlak agentliyi:</b> öz səhifəsi və Excel faylı ilə toplu yükləmə.', '<b>Агентство недвижимости:</b> своя страница и загрузка списком из Excel.'),
        T('<b>Yaşayış kompleksi və tikinti şirkəti:</b> mənzil tipləri, qiymətlər və tikinti gedişi olan ayrıca səhifə.', '<b>Жилой комплекс и застройщик:</b> отдельная страница с планировками, ценами и ходом строительства.')]],
      [T('Necə işləyir', 'Как это работает'), [
        T('Elanı hamı yerləşdirə bilər. Bu, pulsuzdur.', 'Разместить объявление может любой. Это бесплатно.'),
        T('Hər elan yayımlanmazdan əvvəl avtomatik yoxlanılır: sahələr, telefon, qiymət və təkrarlar.', 'Каждое объявление перед публикацией проверяется автоматически: поля, телефон, цена и повторы.'),
        T('Şübhəli elana admin baxır, səhv olan elan səbəbi yazılmaqla geri qayıdır.', 'Сомнительное объявление смотрит администратор, а ошибочное возвращается с указанием причины.'),
        T('Alıcı birbaşa elan sahibinə zəng edir və ya WhatsApp-da yazır. Biz arada durmuruq və komissiya almırıq.', 'Покупатель звонит или пишет в WhatsApp напрямую автору. Мы не посредник и комиссию не берём.')]],
      [T('Nəyi etmirik', 'Чего мы не делаем'),
        T(`Ödənişli paket, VIP elan və reklam banneri yoxdur. Biz əmlakın sahibliyini və sənədlərini yoxlamırıq: bunu alıcı özü etməlidir. Nəyə baxmaq lazım olduğunu ${a('tehlukesiz-alis', 'ayrıca səhifədə')} yazmışıq.`, `Платных пакетов, VIP-объявлений и баннеров нет. Право собственности и документы мы не проверяем: это делает покупатель. На что смотреть, мы написали ${a('tehlukesiz-alis', 'на отдельной странице')}.`)],
    ],
    cta: [['elan-ver', 'Pulsuz elan ver', 'Подать бесплатно'], ['elanlar', 'Elanlara bax', 'Смотреть объявления']],
  }),
  suallar: (T, a, cfg) => ({
    lead: T('Ən çox lazım olan cavablar.', 'Короткие ответы на частые вопросы.'),
    desc: T('Unvanim.az haqqında suallar: elan vermək pulsuzdurmu, elan nə qədər qalır, niyə geri qayıdır, necə silinir.', 'Вопросы об Unvanim.az: бесплатно ли размещение, сколько висит объявление, почему его возвращают и как удалить.'),
    faq: [
      [T('Elan vermək pulludur?', 'Размещение платное?'), T('Xeyr. Elan vermək, düzəltmək və yeniləmək pulsuzdur. Ödənişli paket yoxdur.', 'Нет. Размещение, изменение и продление бесплатны. Платных пакетов нет.')],
      [T('Elan vermək üçün nə lazımdır?', 'Что нужно для объявления?'), T(`Əmlakın növü, rayon, ünvan, qiymət, sahə, ən azı bir şəkil, adınız və Azərbaycan mobil nömrəniz. Mənzil və ev üçün otaq sayı da lazımdır. Bir elana ${DEFAULTS.photos} şəkilə qədər əlavə etmək olar.`, `Тип недвижимости, район, адрес, цена, площадь, хотя бы одно фото, имя и мобильный номер Азербайджана. Для квартиры и дома нужно ещё число комнат. В одно объявление можно добавить до ${DEFAULTS.photos} фото.`)],
      [T('Elan nə vaxt yayımlanır?', 'Когда объявление появится?'), T('Yoxlamadan problemsiz keçən elan dərhal yayımlanır. Şübhəli bir şey varsa, əvvəlcə admin baxır.', 'Если проверка прошла без замечаний, объявление публикуется сразу. Если что-то вызвало сомнение, сначала его смотрит администратор.')],
      [T('Elanım niyə geri qayıtdı?', 'Почему объявление вернулось?'), T(`Səbəb elanın yanında yazılır, məsələn şəkil yoxdur və ya qiymət səhvdir. Düzəldib yenidən göndərin. Bütün səbəblər ${a('qaydalar', 'qaydalar səhifəsindədir')}.`, `Причина написана рядом с объявлением: например, нет фото или ошибка в цене. Исправьте и отправьте снова. Все причины есть ${a('qaydalar', 'в правилах')}.`)],
      [T('Elan nə qədər qalır?', 'Сколько висит объявление?'), T(`${cfg.expireDays} gün. Əmlak hələ aktualdırsa, elanı «Mənim elanlarım» bölməsində pulsuz yeniləyin.`, `${cfg.expireDays} дней. Если предложение ещё актуально, продлите его бесплатно в разделе «Мои объявления».`)],
      [T('Elanı necə düzəldim və ya bağlayım?', 'Как изменить или закрыть объявление?'), T(`${a('kabinet', '«Mənim elanlarım»')} bölməsində hər elanın altında «Redaktə et» və «Bağla» düymələri var.`, `В разделе ${a('kabinet', '«Мои объявления»')} под каждым объявлением есть кнопки «Изменить» и «Закрыть».`)],
      [T('«Avtomatik yoxlamadan keçib» nişanı nə deməkdir?', 'Что значит «Прошло автоматическую проверку»?'), T('Sistem sahələri, telefon formatını, qiyməti və təkrarları yoxlayıb. Bu, sənədlərin və sahibliyin yoxlanması demək deyil.', 'Система проверила поля, формат телефона, цену и повторы. Это не проверка документов и права собственности.')],
      [T('Səhv və ya saxta elan gördüm. Nə edim?', 'Я вижу ошибочное или фальшивое объявление. Что делать?'), T('Elan səhifəsində «Şikayət et» düyməsini basın və səbəbi yazın. Şikayəti admin görür.', 'Нажмите «Пожаловаться» на странице объявления и напишите причину. Жалобу увидит администратор.')],
      [T('Seçilmiş elanlar niyə başqa telefonda görünmür?', 'Почему избранного нет на другом телефоне?'), T('Seçilmişlər, müqayisə və yadda saxlanan axtarışlar yalnız istifadə etdiyiniz cihazda saxlanılır.', 'Избранное, сравнение и сохранённые поиски хранятся только на том устройстве, где вы их добавили.')],
      [T('Agentliyik, elanlarımız çoxdur. Hamısını tək-tək yazaq?', 'Мы агентство, объявлений много. Вносить по одному?'), T(`Yox. Excel şablonunu doldurub 50 elana qədər bir dəfəyə yükləyə bilərsiniz. Ətraflı: ${a('agentlikler-ucun', 'agentliklər üçün')}.`, `Нет. Заполните шаблон Excel и загрузите до 50 объявлений за раз. Подробнее: ${a('agentlikler-ucun', 'агентствам')}.`)],
    ],
    after: T(`Cavab tapmadınız? ${a('elaqe', 'Bizə yazın')}.`, `Не нашли ответ? ${a('elaqe', 'Напишите нам')}.`),
  }),
  qaydalar: (T, a, cfg, ctx) => ({
    lead: ctx.data.bot?.manual ? T('Elan pulsuzdur. Hər elanı yayımdan əvvəl bot, sonra əməkdaşımız yoxlayır.', 'Размещение бесплатно. Каждое объявление до публикации проверяет бот, затем наш сотрудник.') : T('Elan pulsuzdur. Hər elanı yayımdan əvvəl bot yoxlayır, mübahisəli hallara admin baxır.', 'Размещение бесплатно. Каждое объявление до публикации проверяет бот, спорные случаи смотрит администратор.'),
    desc: T('Unvanim.az-da elan yerləşdirmə qaydaları: bot nəyi yoxlayır, elan nə vaxt geri qayıdır və neçə gün qalır.', 'Правила размещения на Unvanim.az: что проверяет бот, когда объявление возвращается и сколько дней оно активно.'),
    parts: [
      [T('Əsas qaydalar', 'Главное'), [
        T('Yalnız özünüzə aid və ya sahibinin razılığı olan əmlakı yerləşdirin.', 'Размещайте только своё имущество или имущество с согласия собственника.'),
        T('Hər əmlak üçün bir elan verin.', 'Один объект — одно объявление.'),
        T('Şəkillər və mətn həmin əmlaka aid olsun. Başqasının şəklini götürməyin.', 'Фото и текст должны относиться к этому объекту. Не берите чужие фото.'),
        T('Real qiyməti yazın. Əmlak satılıb və ya kirayə verilibsə, elanı bağlayın.', 'Указывайте реальную цену. Если объект продан или сдан, закройте объявление.')]],
      [T('Mütləq doldurulmalıdır', 'Обязательные поля'), [
        T('Əmlakın növü və əməliyyat: satış, kirayə və ya günlük.', 'Тип недвижимости и сделка: продажа, аренда или посуточно.'),
        T('Rayon və ünvan (ən azı 5 hərf).', 'Район и адрес (не меньше 5 символов).'),
        T('Qiymət və sahə. Torpaq üçün sahə sotla yazılır.', 'Цена и площадь. Для земли площадь указывают в сотках.'),
        T('Mənzil, ev və bağ üçün otaq sayı.', 'Для квартиры, дома и дачи — число комнат.'),
        T(`Ən azı 1, ən çoxu ${DEFAULTS.photos} şəkil.`, `От 1 до ${DEFAULTS.photos} фото.`),
        T('Adınız və Azərbaycan mobil nömrəsi, məsələn +994 50 234 56 78.', 'Имя и мобильный номер Азербайджана, например +994 50 234 56 78.')]],
      [T('Elan nə vaxt geri qayıdır', 'Когда объявление возвращается'), [
        T('Məcburi sahə boşdur və ya telefon düzgün deyil.', 'Не заполнено обязательное поле или неверный телефон.'),
        T('Mətndə qadağan olunmuş söz var (qumar, narkotik, intim xidmətlər).', 'В тексте есть запрещённое слово (азартные игры, наркотики, интимные услуги).'),
        T('Satış qiyməti həmin rayon üçün mümkün deyil. Adətən rəqəm səhv yazılır.', 'Цена продажи для этого района невозможна. Обычно это опечатка в числе.'),
        T('Eyni əmlakı eyni qiymətə artıq yerləşdirmisiniz.', 'Вы уже разместили этот объект по той же цене.'),
        T(`Bir nömrədən bir gündə ${cfg.perDay} elandan çox göndərilib.`, `С одного номера за день отправлено больше ${cfg.perDay} объявлений.`),
        T('Nömrə qaydalar pozulduğu üçün bloklanıb.', 'Номер заблокирован за нарушение правил.')],
        T('Səbəb ekranda yazılır. Düzəldib yenidən göndərə bilərsiniz.', 'Причина показывается на экране. Её можно исправить и отправить объявление снова.')],
      [T('Elan nə vaxt adminə gedir', 'Когда объявление смотрит администратор'), [
        T('Satış qiyməti rayonun adi qiymətindən kəskin fərqlənir.', 'Цена продажи резко отличается от обычной для района.'),
        T('Şəkil başqa elanda artıq var.', 'Такое фото уже есть в другом объявлении.'),
        T('Mətn başqa elanın mətninə çox oxşayır.', 'Текст очень похож на другое объявление.')],
        T('Admin elanı yayımlayır və ya səbəbini yazıb qaytarır.', 'Администратор публикует объявление или возвращает его с указанием причины.')],
      [T('Müddət', 'Срок'), T(`Elan ${cfg.expireDays} gün aktiv qalır. Yeniləsəniz, müddət yenidən başlayır. Yeniləməsəniz, elan saytdan çıxır, amma «Mənim elanlarım» bölməsində qalır.`, `Объявление активно ${cfg.expireDays} дней. Если продлить, срок начнётся заново. Если нет, оно уйдёт с сайта, но останется в разделе «Мои объявления».`)],
      [T('«Avtomatik yoxlamadan keçib» nişanı', 'Значок «Прошло автоматическую проверку»'), T('Bu nişan yalnız avtomatik yoxlamanı bildirir. Mülkiyyət hüququ və sənədlər yoxlanılmır.', 'Значок означает только автоматическую проверку. Право собственности и документы не проверяются.')],
    ],
    cta: [['elan-ver', 'Pulsuz elan ver', 'Подать бесплатно']],
  }),
  sertler: (T, a) => ({
    lead: T('Saytdan istifadə etməklə bu şərtləri qəbul edirsiniz.', 'Пользуясь сайтом, вы принимаете эти условия.'),
    desc: T('Unvanim.az saytından istifadə şərtləri: elan sahibinin və alıcının məsuliyyəti, saytın rolu, məzmun və bloklama.', 'Условия использования Unvanim.az: ответственность автора и покупателя, роль сайта, содержание и блокировка.'),
    parts: [
      [T('Saytın rolu', 'Роль сайта'),
        T('Unvanim.az elan lövhəsidir. Biz əmlakın sahibi, satıcısı, vasitəçisi və ya qiymətləndiricisi deyilik, alqı-satqı və kirayə müqaviləsinin tərəfi olmuruq və istifadəçilər arasında pul köçürməsi aparmırıq.', 'Unvanim.az — доска объявлений. Мы не собственник, не продавец, не посредник и не оценщик, не являемся стороной договора купли-продажи или аренды и не проводим платежи между пользователями.')],
      [T('Hesab', 'Аккаунт'), [
        T('Elan vermək üçün hesab lazımdır. Elanlara hesabsız baxmaq olar.', 'Для подачи объявления нужен аккаунт. Смотреть объявления можно без него.'),
        T('Öz adınızı, işlək e-poçtunuzu və özünüzə aid nömrəni yazın.', 'Указывайте своё имя, рабочую почту и свой номер.'),
        T('Şifrənizi başqasına verməyin: hesabınızdan edilənlərə siz cavabdehsiniz.', 'Не передавайте пароль: за действия в аккаунте отвечаете вы.')]],
      [T('Elan sahibinin məsuliyyəti', 'Ответственность автора объявления'), [
        T('Elandakı məlumatın doğruluğuna elanı yerləşdirən cavabdehdir.', 'За правдивость сведений отвечает тот, кто разместил объявление.'),
        T('Əmlakı təklif etməyə və şəkilləri istifadə etməyə hüququnuz olmalıdır.', 'У вас должно быть право предлагать объект и использовать фотографии.'),
        T(`Elan ${a('qaydalar', 'yerləşdirmə qaydalarına')} uyğun olmalıdır.`, `Объявление должно соответствовать ${a('qaydalar', 'правилам размещения')}.`)]],
      [T('Alıcı və kirayəçi', 'Покупатель и арендатор'),
        T(`Qərar verməzdən əvvəl əmlaka özünüz baxın və sənədləri yoxlayın. «Avtomatik yoxlamadan keçib» nişanı, xəritədəki məsafələr və ipoteka hesablayıcısının nəticəsi yalnız məlumat üçündür. Tövsiyələr: ${a('tehlukesiz-alis', 'təhlükəsiz alış və kirayə')}.`, `Прежде чем решать, осмотрите объект и проверьте документы. Значок «Прошло автоматическую проверку», расстояния на карте и расчёт ипотеки носят справочный характер. Советы: ${a('tehlukesiz-alis', 'безопасная покупка и аренда')}.`)],
      [T('Məzmun', 'Содержание'),
        T('Yüklədiyiniz mətn və şəkillər sizə məxsusdur. Elanı yerləşdirməklə onları saytda göstərməyə bizə icazə verirsiniz. «Həftənin elanı» seçiminə və sosial şəbəkə paylaşımına yalnız ayrıca razılıq versəniz daxil edirik.', 'Загруженные тексты и фото принадлежат вам. Размещая объявление, вы разрешаете показывать их на сайте. В «Объявление недели» и публикации в соцсетях мы включаем его только с вашего отдельного согласия.')],
      [T('Silinmə və bloklama', 'Удаление и блокировка'),
        T('Qaydaları pozan, yalan məlumat olan və ya başqasının hüququna toxunan elanı bağlaya, təkrar pozuntuda nömrəni və ya hesabı bloklaya bilərik.', 'Мы можем закрыть объявление, которое нарушает правила, содержит ложные сведения или задевает чужие права, а при повторных нарушениях заблокировать номер или аккаунт.')],
      [T('Saytın işi', 'Работа сайта'),
        T('Saytın fasiləsiz işləməsinə çalışırıq, amma buna zəmanət vermirik. Texniki iş zamanı sayt qısa müddət açılmaya bilər.', 'Мы стараемся, чтобы сайт работал без перерывов, но не гарантируем этого. Во время технических работ он может быть недоступен.')],
      [T('Dəyişikliklər və mübahisələr', 'Изменения и споры'),
        T(`Şərtlər dəyişəndə yeni mətn bu səhifədə olur. Mübahisələrə Azərbaycan Respublikasının qanunvericiliyi tətbiq edilir. Sual və iradlar üçün: ${a('elaqe', 'əlaqə')}.`, `Если условия изменятся, новый текст появится на этой странице. К спорам применяется законодательство Азербайджанской Республики. Вопросы и замечания: ${a('elaqe', 'контакты')}.`)],
    ],
  }),
  mexfilik: (T, a, cfg, ctx) => ({
    lead: T('Hansı məlumatı saxlayırıq, niyə və kim görür.', 'Какие данные мы храним, зачем и кто их видит.'),
    desc: T('Unvanim.az-ın məxfilik siyasəti: hesab, elan, şəkil, statistika və bildirişlər üçün hansı məlumat saxlanılır.', 'Политика конфиденциальности Unvanim.az: какие данные хранятся для аккаунта, объявлений, фото, статистики и уведомлений.'),
    note: ctx.api ? '' : T('Bu, sınaq linkidir: yazdığınız elan heç yerə göndərilmir, yalnız öz cihazınızda qalır. Yalnız səhifəyə baxış sayılır. Aşağıdakı mətn saytın tam versiyasına aiddir.', 'Это тестовая ссылка: ваше объявление никуда не отправляется и остаётся только на вашем устройстве. Считается только посещение страницы. Текст ниже относится к полной версии сайта.'),
    parts: [
      [T('Nəyi saxlayırıq', 'Что мы храним'), [
        T('<b>Hesab:</b> e-poçt, ad, hesabın növü və yaranma tarixi. Şifrənin özü yox, yalnız geri açılmayan izi (hash) saxlanılır. Google ilə daxil olsanız, Google-dan yalnız e-poçt və adınız götürülür.', '<b>Аккаунт:</b> почта, имя, вид аккаунта и дата создания. Сам пароль не хранится, только его необратимый отпечаток (хеш). При входе через Google мы берём только почту и имя.'),
        T('<b>Elan:</b> yazdığınız bütün məlumat, şəkillər, xəritədəki yer, tarixlər və elanın vəziyyəti.', '<b>Объявление:</b> всё, что вы указали, фото, место на карте, даты и статус.'),
        T('<b>Şəkillər:</b> yükləmədən əvvəl cihazınızda kiçildilir və yenidən yazılır, ona görə çəkiliş yeri kimi gizli qeydlər serverə getmir. Təkrarı tapmaq üçün şəklin rəqəmsal izi saxlanılır.', '<b>Фото:</b> перед загрузкой уменьшаются и пересохраняются на вашем устройстве, поэтому скрытые пометки вроде места съёмки на сервер не попадают. Для поиска повторов хранится цифровой отпечаток фото.'),
        T('<b>Səhifə (yaşayış kompleksi, makler, agentlik):</b> səhifəyə yazılan ad, telefon, WhatsApp, mətn, şəkil və sənədlər, səhifəni idarə edən hesablar və son dəyişikliklərin siyahısı (kim, nəyi, nə vaxt). Giriş linki verilən şəxsin e-poçtu da saxlanılır, linkin özü yox, yalnız izi.', '<b>Страница (ЖК, риелтор, агентство):</b> указанные на ней имя, телефон, WhatsApp, текст, фото и документы, аккаунты, которые ею управляют, и список последних изменений (кто, что и когда). Хранится и почта того, кому дали ссылку для входа; сама ссылка не хранится, только её отпечаток.'),
        T('<b>Şikayət:</b> elanın nömrəsi, yazdığınız səbəb və tarix. Kimin göndərdiyi yazılmır.', '<b>Жалоба:</b> номер объявления, причина и дата. Кто её отправил, не записывается.'),
        T('<b>Statistika:</b> hər elan və səhifə üçün günlük baxış, zəng və WhatsApp sayı. Kimin baxdığı yazılmır.', '<b>Статистика:</b> число просмотров, звонков и переходов в WhatsApp по каждому объявлению и странице за день. Кто смотрел, не записывается.'),
        T('<b>Bildirişlər:</b> icazə versəniz, brauzerin bildiriş ünvanı, dil və bildiriş istədiyiniz axtarış.', '<b>Уведомления:</b> если вы разрешили, адрес уведомлений браузера, язык и поиск, о котором вы хотите знать.'),
        T('<b>Təhlükəsizlik:</b> həddən çox cəhdi dayandırmaq üçün IP ünvanın şifrələnmiş izi təxminən bir gün saxlanılır. Bloklanmış nömrələrin siyahısı da var.', '<b>Безопасность:</b> чтобы останавливать слишком частые попытки, около суток хранится зашифрованный отпечаток IP-адреса. Есть и список заблокированных номеров.')]],
      [T('Niyə lazımdır', 'Зачем это нужно'), T('Elanı göstərmək, sizi hesabınıza daxil etmək, saxta və təkrar elanları tapmaq və elanın vaxtı bitəndə xəbər vermək üçün. Məlumatı satmırıq və reklam üçün istifadə etmirik.', 'Чтобы показывать объявление, пускать вас в аккаунт, находить фальшивые и повторные объявления и предупреждать об окончании срока. Мы не продаём данные и не используем их для рекламы.')],
      [T('Kim görür', 'Кто видит'), T('Elandakı ad, telefon, ünvan, qiymət və şəkillər hamıya açıqdır. Kompleks, makler və agentlik səhifəsinə yazılanlar da. E-poçtunuz saytda göstərilmir. Hesabları, elanları, şikayətləri və səhifə dəyişikliklərini saytın admini görür; səhifənin e-poçtlarını və dəyişikliklərini başqa səhifələrin sahibləri görmür.', 'Имя, телефон, адрес, цена и фото из объявления открыты всем. То же касается всего, что указано на странице ЖК, риелтора или агентства. Ваша почта на сайте не показывается. Аккаунты, объявления, жалобы и изменения страниц видит администратор сайта; владельцы других страниц не видят ни почту, ни изменения вашей.')],
      [T('Kənar xidmətlər', 'Сторонние сервисы'), [
        T('Saytın serveri, bazası və şəkilləri Cloudflare xidmətindədir.', 'Сервер, база и фотографии сайта размещены в Cloudflare.'),
        T('Xəritə OpenStreetMap serverindən, xəritə proqramı unpkg.com ünvanından yüklənir. Xəritəni açanda bu xidmətlər IP ünvanınızı görür.', 'Карта загружается с серверов OpenStreetMap, а программа карты — с unpkg.com. Когда вы открываете карту, эти сервисы видят ваш IP-адрес.'),
        T('WhatsApp düyməsi sizi WhatsApp-a keçirir. Orada həmin xidmətin öz qaydaları işləyir.', 'Кнопка WhatsApp открывает WhatsApp. Там действуют правила этого сервиса.'),
        T('Google ilə giriş və brauzer bildirişləri yalnız özünüz seçəndə işləyir.', 'Вход через Google и уведомления браузера работают, только если вы сами их выбрали.')],
        T('Reklam izləyiciləri yoxdur. Saytın ziyarətləri Cloudflare Web Analytics ilə sayılır: o, kuki istifadə etmir və ziyarətçinin kim olduğunu müəyyən etmir.', 'Рекламных трекеров нет. Посещения сайта считает Cloudflare Web Analytics: он не использует cookie и не устанавливает личность посетителя.')],
      [T('Kuki və cihazınızdakı yaddaş', 'Cookie и память устройства'), T('Bir əsas kuki var: sizi 30 gün hesabınızda saxlayır. Google ilə daxil olanda girişi qorumaq üçün qısamüddətli ikinci kuki yaranır. Seçilmişlər, müqayisə, axtarışlar, dil və yarımçıq elan yalnız cihazınızın yaddaşında qalır; brauzerin məlumatını silsəniz, onlar da silinir.', 'Основная cookie одна: она держит вас в аккаунте 30 дней. При входе через Google для защиты создаётся вторая, на короткое время. Избранное, сравнение, поиски, язык и черновик остаются в памяти устройства и исчезнут, если очистить данные браузера.')],
      [T('Nə qədər saxlanılır və necə silinir', 'Сколько хранится и как удалить'), T(`Bağlanmış və vaxtı bitmiş elanlar saytda görünmür, amma hesabınızda qalır. Makler və ya agentliyin sonuncu hesabı silinəndə səhifəsi də silinir. Hesabınızı və ya elanlarınızı tam silmək, yaxud məlumatınızı düzəltmək üçün ${a('elaqe', 'bizə yazın')}. Hesabın sizə aid olduğunu təsdiq etməyinizi xahiş edəcəyik.`, `Закрытые и истёкшие объявления не видны на сайте, но остаются в вашем аккаунте. Вместе с последним аккаунтом риелтора или агентства удаляется и страница. Чтобы полностью удалить аккаунт или объявления либо исправить данные, ${a('elaqe', 'напишите нам')}. Мы попросим подтвердить, что аккаунт ваш.`)],
    ],
  }),
  'tehlukesiz-alis': (T, a) => ({
    lead: T('Bir neçə sadə addım sizi itkidən qoruyur.', 'Несколько простых шагов уберегут вас от потерь.'),
    desc: T('Ev alanda və kirayələyəndə aldanmamaq üçün: baxışdan əvvəl beh verməyin, sənədi yoxlayın, müqavilə bağlayın.', 'Как не попасться при покупке и аренде: не платите до просмотра, проверьте документы, заключите договор.'),
    parts: [
      [T('Baxışdan əvvəl', 'До просмотра'), [
        T('<b>Əmlaka baxmadan beh və ya depozit göndərməyin.</b> «Başqası da istəyir, tez köçür» deyilirsə, dayanın.', '<b>Не отправляйте задаток или депозит, пока не увидели объект.</b> Если торопят словами «есть другой желающий», остановитесь.'),
        T('Qiyməti eyni rayondakı oxşar elanlarla tutuşdurun. Çox ucuz təklif çox vaxt tələdir.', 'Сравните цену с похожими объявлениями в том же районе. Слишком дешёвое предложение часто ловушка.'),
        T('Kart məlumatınızı, SMS kodunu və şəxsiyyət vəsiqənizin şəklini heç kimə göndərməyin.', 'Никому не отправляйте данные карты, код из SMS и фото удостоверения.')]],
      [T('Baxış zamanı', 'На просмотре'), [
        T('Gündüz gedin və mümkünsə yanınızda bir nəfər olsun.', 'Идите днём и, если можно, не одни.'),
        T('Su, işıq, qaz, istilik və rütubəti yoxlayın. Qonşulardan soruşun.', 'Проверьте воду, свет, газ, отопление и сырость. Поговорите с соседями.'),
        T('Sahəni, mərtəbəni və ünvanı elandakı məlumatla tutuşdurun.', 'Сверьте площадь, этаж и адрес с объявлением.')]],
      [T('Ev alarkən hansı sənədləri yoxlamaq lazımdır?', 'Какие документы проверить при покупке?'), [
        T(`<b>Çıxarış.</b> Əmlaka mülkiyyət hüququ daşınmaz əmlakın dövlət reyestrindən çıxarışla rəsmiləşdirilir (${EMLAK(T)}, 24-cü sual). Ünvanı, sahəni və sahibin adını elanla və satıcının şəxsiyyət vəsiqəsi ilə tutuşdurun.`, `<b>Выписка (чыхарыш).</b> Право собственности оформляется выпиской из государственного реестра недвижимости (${EMLAK(T)}, вопрос 24). Сверьте адрес, площадь и имя собственника с объявлением и удостоверением продавца.`),
        T(`<b>Girov və həbs haqqında arayış.</b> Notariusda satış üçün dövlət reyestrindən əmlakın yüklü və ya həbsdə olub-olmadığını göstərən arayış tələb olunur (${ASAN(T)}). Onu satıcıdan istəyin.`, `<b>Справка о залоге и аресте.</b> Для продажи у нотариуса нужна справка из государственного реестра о том, есть ли обременение или арест (${ASAN(T)}). Попросите её у продавца.`),
        T(`<b>Ərin və ya arvadın razılığı.</b> Sahib evlidirsə, nikah haqqında şəhadətnamə və həyat yoldaşının notarial təsdiqlənmiş razılığı lazımdır (${ASAN(T)}).`, `<b>Согласие супруга.</b> Если собственник в браке, нужны свидетельство о браке и нотариально заверенное согласие супруга (${ASAN(T)}).`),
        T(`<b>Qeydiyyatda olanlar.</b> Həmin evdə qeydiyyatda olan yetkin ailə üzvlərinin notarial təsdiqlənmiş razılığı tələb olunur (${ASAN(T)}). Orada kimin qeydiyyatda olduğunu əvvəlcədən soruşun.`, `<b>Кто зарегистрирован.</b> Нужно нотариально заверенное согласие совершеннолетних членов семьи, зарегистрированных в этом жилье (${ASAN(T)}). Заранее спросите, кто там прописан.`),
        T(`<b>Etibarnamə.</b> Sahibin yerinə başqası satırsa, notarial təsdiqlənmiş etibarnaməsi olmalıdır (${ASAN(T)}).`, `<b>Доверенность.</b> Если вместо собственника продаёт другой человек, у него должна быть нотариальная доверенность (${ASAN(T)}).`)],
        T('Çıxarış yoxdursa, bunun riskini ödənişdən əvvəl hüquqşünasla danışın.', 'Если выписки нет, до оплаты обсудите риск с юристом.')],
      [T('Kupça ilə çıxarışın fərqi nədir?', 'Чем купчая отличается от выписки?'),
        T(`«Kupça» gündəlik danışıqda evin sənədinə verilən addır. Bu gün mülkiyyət hüququnu təsdiq edən sənəd dövlət reyestrindən çıxarışdır (${EMLAK(T)}, 24-cü sual). Satıcı «kupçası var» deyirsə, hansı sənədi nəzərdə tutduğunu soruşun və çıxarışı görün.`, `«Купчая» это обиходное название документа на жильё. Сегодня право собственности подтверждает выписка из государственного реестра (${EMLAK(T)}, вопрос 24). Если продавец говорит «есть купчая», спросите, какой документ он имеет в виду, и посмотрите выписку.`)],
      [T('Elektron çıxarışı necə yoxlamaq olar?', 'Как проверить электронную выписку?'), { steps: [
        T(`${out('https://www.e-services.economy.gov.az/', 'e-services.economy.gov.az')} saytını açın.`, `Откройте сайт ${out('https://www.e-services.economy.gov.az/', 'e-services.economy.gov.az')}.`),
        T('«Elektron çıxarışın yoxlanması» xidmətini seçin.', 'Выберите услугу «Elektron çıxarışın yoxlanması» (проверка электронной выписки).'),
        T('Çıxarışdakı «Qeydiyyat nömrəsi» və «Reyestr nömrəsi»ni yazın və nəticəni əlinizdəki sənədlə tutuşdurun.', 'Введите номера «Qeydiyyat nömrəsi» и «Reyestr nömrəsi» из выписки и сверьте результат с документом.')] },
        T(`Qayda rəsmi cavablardadır: ${EMLAK(T)}.`, `Порядок описан в официальных ответах: ${EMLAK(T)}.`)],
      [T('Beh verəndə', 'Если даёте задаток'),
        T(`Daşınmaz əmlakın satışı ilə bağlı beh razılaşması notariat qaydasında təsdiqlənməlidir (${out('https://meclis.gov.az/documents/651-VIQD.pdf', 'Mülki Məcəlləyə dəyişiklik, 651-VIQD')}). Əldən-ələ beh verməyin, məbləği və qaytarılma şərtini müqaviləyə yazdırın.`, `Соглашение о задатке при продаже недвижимости должно быть заверено нотариусом (${out('https://meclis.gov.az/documents/651-VIQD.pdf', 'изменения в Гражданский кодекс, 651-VIQD')}). Не передавайте задаток из рук в руки, а сумму и условия возврата внесите в договор.`)],
      [T('Yeni tikilidə mənzil alanda', 'Если покупаете в новостройке'), [
        T(`<b>Şirkətdən (MMC) alırsınızsa:</b> bina əvvəlcə şirkətin adına dövlət qeydiyyatından keçməlidir, sonra notarial satış müqaviləsi əsasında sizə çıxarış verilir (${EMLAK(T)}, 8-ci sual).`, `<b>У компании (ООО, MMC):</b> сначала здание должно быть зарегистрировано на компанию, затем по нотариальному договору купли-продажи вам выдают выписку (${EMLAK(T)}, вопрос 8).`),
        T(`<b>Kooperativdən (MTK) alırsınızsa:</b> binanın istismara qəbul olunduğunu yoxlayın. Çıxarış üçün iki sənəd lazımdır: mənzilin verilməsi barədə üzvlərin yığıncağının qərarı və borcun olmadığını göstərən maliyyə arayışı (${EMLAK(T)}, 9-cu sual).`, `<b>У кооператива (ЖСК, MTK):</b> проверьте, принят ли дом в эксплуатацию. Для выписки нужны два документа: решение собрания членов о выдаче квартиры и финансовая справка об отсутствии долга (${EMLAK(T)}, вопрос 9).`)]],
      [T('Müqavilə və qeydiyyat', 'Договор и регистрация'),
        T(`Alqı-satqı müqaviləsini notariusda bağlayın və əsas ödənişin nə vaxt ediləcəyini orada razılaşdırın. Notarial müqavilə hüququn dövlət qeydiyyatı üçün ərizə sayılır, qeydiyyat onun elektron surəti əsasında aparılır (${out('https://meclis.gov.az/documents/651-VIQD.pdf', '651-VIQD')}). Dövlət rüsumunun məbləği ${out(ASAN_URL, 'ASAN xidmətin səhifəsindədir')}.`, `Договор купли-продажи заключайте у нотариуса и там же согласуйте, когда передаётся основная сумма. Нотариальный договор считается заявлением на государственную регистрацию права, её проводят по его электронной копии (${out('https://meclis.gov.az/documents/651-VIQD.pdf', '651-VIQD')}). Размер пошлины указан ${out(ASAN_URL, 'на странице ASAN xidmət')}.`)],
      [T('Kirayədə', 'При аренде'), [
        T('Kirayə verənin sahib olduğunu və ya sahibin razılığını sənədlə yoxlayın.', 'Проверьте по документам, что сдаёт собственник или что он согласен.'),
        T('Yazılı müqavilə bağlayın: məbləğ, müddət, depozit, kommunal ödənişlər.', 'Заключите письменный договор: сумма, срок, депозит, коммунальные платежи.'),
        T('Evin vəziyyətini və sayğac göstəricilərini köçəndə şəkil çəkib saxlayın.', 'При заселении сфотографируйте состояние квартиры и показания счётчиков.'),
        T('Verdiyiniz hər məbləğ üçün yazılı təsdiq alın.', 'На каждую переданную сумму берите письменное подтверждение.')]],
      [T('Şübhəli elan gördünüz?', 'Объявление кажется подозрительным?'), T(`Elan səhifəsində «Şikayət et» düyməsini basın və ya ${a('elaqe', 'bizə yazın')}. Pul itirmisinizsə, dərhal bankınıza və polisə (102) müraciət edin.`, `Нажмите «Пожаловаться» на странице объявления или ${a('elaqe', 'напишите нам')}. Если вы потеряли деньги, сразу обратитесь в банк и полицию (102).`)],
    ],
    after: T('Bu səhifə ümumi tövsiyədir və hüquqi məsləhəti əvəz etmir. «Avtomatik yoxlamadan keçib» nişanı sənədlərin yoxlanması demək deyil.', 'Это общие советы, они не заменяют консультацию юриста. Значок «Прошло автоматическую проверку» не означает проверку документов.'),
  }),
  'agentlikler-ucun': (T, a) => ({
    lead: T('Elanlarınız öz səhifənizdə, müştəri birbaşa sizə zəng edir. Pulsuzdur.', 'Ваши объявления на своей странице, клиент звонит прямо вам. Бесплатно.'),
    desc: T('Unvanim.az-da əmlak agentlikləri və tikinti şirkətləri üçün pulsuz səhifə, Excel ilə toplu yükləmə və statistika.', 'Бесплатная страница для агентств недвижимости и застройщиков на Unvanim.az, загрузка из Excel и статистика.'),
    parts: [
      [T('Əmlak agentlikləri', 'Агентства недвижимости'), [
        T('Agentliyin adı, telefonu, rayonları və bütün elanları olan ayrıca səhifə.', 'Отдельная страница с названием, телефоном, районами и всеми объявлениями.'),
        T('Excel şablonu ilə bir dəfəyə 50 elana qədər yükləmə. Səhv sətirlər yükləmədən əvvəl göstərilir.', 'Загрузка до 50 объявлений за раз по шаблону Excel. Ошибочные строки видны до загрузки.'),
        T('Agentlərinizi hesaba əlavə etmək.', 'Можно добавить своих агентов.'),
        T('Hər elan üçün baxış, zəng və WhatsApp sayı.', 'Число просмотров, звонков и переходов в WhatsApp по каждому объявлению.'),
        T('Elanın şəkillərindən sosial şəbəkə üçün hazır şəkil və qısa video.', 'Готовая картинка и короткое видео для соцсетей из фото объявления.')]],
      [T('Agentlik necə qoşulur', 'Как подключиться агентству'), { steps: [
        T(`${a('daxil-ol', 'Hesab açın')} və «Agentlik» növünü seçin.`, `${a('daxil-ol', 'Создайте аккаунт')} и выберите вид «Агентство».`),
        T('Agentliyin adını, telefonunu və rayonunu yazın.', 'Укажите название, телефон и район.'),
        T('Elanları bir-bir və ya Excel faylı ilə yükləyin. Hər elan eyni yoxlamadan keçir.', 'Добавьте объявления по одному или файлом Excel. Проверка для всех одна.')] }],
      [T('Tikinti şirkətləri və yaşayış kompleksləri', 'Застройщики и жилые комплексы'), [
        T('Kompleksin səhifəsi: mənzil tipləri və qiymətlər, təhvil tarixi, tikinti gedişi, xəritədə yer.', 'Страница комплекса: типы квартир и цены, срок сдачи, ход строительства, место на карте.'),
        T('Şirkətin bütün kompleksləri bir səhifədə.', 'Все комплексы компании на одной странице.')],
        T(`Kompleksi biz əlavə edirik. WhatsApp-da yazın: şirkətin və kompleksin adı, yeri, mənzil tipləri, qiymətlər, təhvil tarixi və istifadə hüququnuz olan şəkillər. <a href="${WA}" rel="noopener">${PHONE}</a>`, `Комплекс добавляем мы. Напишите в WhatsApp: название компании и комплекса, место, типы квартир, цены, срок сдачи и фото, на которые у вас есть права. <a href="${WA}" rel="noopener">${PHONE}</a>`)],
      [T('Qiymət', 'Стоимость'), T('Səhifə, elanlar və yükləmə pulsuzdur. Ödənişli yer və ya önə çıxarma satmırıq.', 'Страница, объявления и загрузка бесплатны. Платных мест и продвижения мы не продаём.')],
    ],
    cta: [['daxil-ol', 'Agentlik hesabı aç', 'Создать аккаунт агентства', { new: 1, kind: 'agency' }]],
  }),
};

const block = (b) => (typeof b === 'string' ? `<p>${b}</p>` : b.steps ? `<ol>${b.steps.map((x) => `<li>${x}</li>`).join('')}</ol>` : `<ul>${b.map((x) => `<li>${x}</li>`).join('')}</ul>`);

// Tools from views.js come in as arguments, so the two files do not import each other.
export function infoPage(ctx, key, { crumbs, head, icon, goForm }) {
  const T = tr(ctx.lang), title = T(...INFO[key]);
  const a = (path, text, q) => `<a href="${ctx.href(ctx.lang, path, q)}">${text}</a>`;
  let p, main;
  if (key === 'elaqe') {
    p = { lead: T('Sual, təklif və ya şikayət üçün yazın. WhatsApp ən rahat yoldur.', 'Пишите с вопросами, предложениями и жалобами. Удобнее всего WhatsApp.'), desc: T('Unvanim.az ilə əlaqə: telefon, WhatsApp, Instagram, TikTok və YouTube.', 'Контакты Unvanim.az: телефон, WhatsApp, Instagram, TikTok и YouTube. Напишите нам.') };
    main = `<div class="reach"><a href="${WA}" rel="noopener">${icon.wa}<span>WhatsApp<b>${PHONE}</b></span></a><a href="tel:${OWN_PHONE}">${icon.phone}<span>${T('Zəng', 'Звонок')}<b>${PHONE}</b></span></a>${SOCIAL.map(([n, u, h]) => `<a href="${u}" rel="noopener me">${MARK[n]}<span>${n}<b>${h}</b></span></a>`).join('')}</div>
<section><h2>${T('Kimə yazmalı', 'Кому писать')}</h2><ul><li>${T('Konkret ev haqqında sualınız varsa, elandakı nömrəyə yazın: o, elan sahibinin nömrəsidir.', 'Если вопрос о конкретном объекте, пишите на номер в объявлении: это номер автора.')}</li><li>${T('Saytın işi, hesab, silinmə, əməkdaşlıq və şikayət üçün bizə yazın. Elana aiddirsə, onun nömrəsini (№) də göndərin.', 'По работе сайта, аккаунту, удалению, сотрудничеству и жалобам пишите нам. Если речь об объявлении, пришлите его номер (№).')}</li></ul></section>`;
  } else {
    p = PAGES[key](T, a, ctx.data.bot ?? DEFAULTS, ctx);
    main = p.faq ? `<div class="faq">${p.faq.map(([q, t], i) => `<details${i ? '' : ' open'}><summary><h2>${q}</h2></summary><p>${t}</p></details>`).join('')}</div>` : p.parts.map(([h, ...bs]) => `<section><h2>${h}</h2>${bs.map(block).join('')}</section>`).join('');
  }
  const cta = p.cta ? `<p class="info-cta">${p.cta.map(([path, az, ru, q], i) => q ? goForm(ctx, path, q, T(az, ru), `btn${i ? '' : ' primary'}`) : `<a class="btn${i ? '' : ' primary'}" href="${ctx.href(ctx.lang, path)}">${T(az, ru)}</a>`).join('')}</p>` : '';
  const nav = Object.keys(INFO).map((k) => `<a href="${ctx.href(ctx.lang, k)}"${k === key ? ' aria-current="page"' : ''}>${T(...INFO[k])}</a>`).join('');
  return { title: `${p.title ?? title} | Unvanim.az`, desc: p.desc, trail: [[title, key]], html: `${crumbs(ctx, [title])}<div class="info"><div class="prose">${head(title, esc(p.lead))}${p.note ? `<p class="note">${p.note}</p>` : ''}${main}${p.after ? `<p>${p.after}</p>` : ''}${cta}</div><nav class="info-nav" aria-label="${T('Məlumat', 'Информация')}">${nav}</nav></div>` };
}
