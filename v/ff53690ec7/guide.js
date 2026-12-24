// Short true texts under the listings of each main category. They come with the category pages only.
// Links to neighbouring categories appear only when those have listings.
import { tr } from './core.js';
import { landingList, landingPath } from './landing.js';

const TEXT = {
  satiliq: (T, to) => ({
    title: T('Ev alqı-satqısı: nədən başlamaq', 'Покупка недвижимости: с чего начать'),
    text: [
      T(`Bu səhifədə Bakı və Abşeronda satılan əmlak bir yerdədir: ${to('menzil', 'bina evi')}, ${to('heyet-evi', 'həyət evi, villa və bağ evi')}, ${to('torpaq', 'torpaq sahəsi')}, ${to('ofis-obyekt', 'ofis və obyekt')}. Əvvəlcə əmlakın növünü, sonra rayonu seçin: siyahı qısalır, qiymətləri müqayisə etmək asanlaşır.`,
        `Здесь собрана недвижимость, которую продают в Баку и на Абшероне: ${to('menzil', 'квартиры')}, ${to('heyet-evi', 'дома, виллы и дачи')}, ${to('torpaq', 'земельные участки')}, ${to('ofis-obyekt', 'офисы и коммерческие объекты')}. Сначала выберите тип, потом район: список станет короче, а цены будет проще сравнить.`),
      T('Eyni məbləğə fərqli əmlak almaq olar, ona görə yalnız ümumi qiymətə yox, vahidin qiymətinə də baxın. Mənzil və evlərdə 1 m², torpaqda 1 sot müqayisə olunur, bu rəqəm elan səhifəsində yazılır. Sonra sənədin növünü, təmiri və yeri tutuşdurun, seçdiklərinizi müqayisə siyahısına əlavə edin.',
        'За одну и ту же сумму можно купить очень разное, поэтому смотрите не только на общую цену, но и на цену единицы. У квартир и домов сравнивают 1 м², у земли одну сотку: это число есть на странице объявления. Затем сопоставьте документ, ремонт и место, а подходящие варианты добавьте в сравнение.'),
      T(`Unvanim.az vasitəçi deyil: elandakı nömrə elanı verənindir, komissiya yoxdur. Mülkiyyəti və sənədi alıcı özü yoxlayır, bunun üçün ${to('tehlukesiz-alis', 'sənəd siyahısını')} hazırlamışıq.`,
        `Unvanim.az не посредник: в объявлении указан номер его автора, комиссии нет. Право собственности и документы проверяет сам покупатель, для этого есть ${to('tehlukesiz-alis', 'список документов')}.`),
    ],
    faq: [
      [T('Elandakı qiymət sondur?', 'Цена в объявлении окончательная?'), T('Bu, elan verənin yazdığı qiymətdir. Endirimi və ödəniş qaydasını onunla birbaşa danışırsınız, sayt bu söhbətdə iştirak etmir.', 'Это цена, которую указал автор. О скидке и порядке оплаты вы договариваетесь с ним напрямую, сайт в разговоре не участвует.')],
      [T('Qiymətin düşdüyünü necə görüm?', 'Как увидеть, что цена снизилась?'), T('Kartda «Qiymət düşüb» nişanı çıxır, köhnə qiymət üstündən xətt çəkilmiş görünür. Elan səhifəsində qiymət tarixçəsi də var.', 'На карточке появляется метка «Цена снижена», а старая цена зачёркнута. На странице объявления есть и история цены.')],
      [T('Bəyəndiyim elanı necə saxlayım?', 'Как сохранить понравившееся?'), T('Kartdakı ürək düyməsinə basın. Seçilmişlər hesab açmadan işləyir və istifadə etdiyiniz cihazda qalır.', 'Нажмите на сердечко на карточке. Избранное работает без аккаунта и хранится на вашем устройстве.')],
    ],
  }),
  menzil: (T, to) => ({
    title: T('Bina evi alanda nəyə baxmaq lazımdır', 'На что смотреть при покупке квартиры'),
    text: [
      T(`Bina evi seçəndə ilk sual adətən budur: ${to('yeni-tikili', 'yeni tikili')}, yoxsa köhnə tikili. Yeni tikilidə lift, dayanacaq və giriş kimi ümumi yerlərin hansı vəziyyətdə olduğunu, sənədin hazır olub-olmadığını soruşun. Köhnə tikilidə borulara, elektrik xətlərinə, dam və zirzəmiyə baxın. Hər iki halda axşam da gedib həyətin səs-küyünü və işıqlanmasını görmək faydalıdır.`,
        `Первый вопрос при выборе квартиры обычно такой: ${to('yeni-tikili', 'новостройка')} или вторичный дом. В новом доме узнайте, в каком состоянии лифт, парковка и подъезд и готов ли документ. В старом посмотрите трубы, проводку, крышу и подвал. В обоих случаях полезно прийти ещё и вечером: послушать двор и увидеть освещение.`),
      T('Planı da yoxlayın: ümumi sahə ilə otaqların sahəsi eyni şey deyil, balkon və dəhliz də hesaba girə bilər. Elandakı kvadratmetri sənəddəki rəqəmlə tutuşdurun. Aylıq xərcləri əvvəlcədən bilin: istilik, komendant haqqı və kommunal borc varmı.',
        'Проверьте и планировку: общая площадь и площадь комнат это не одно и то же, в неё могут входить балкон и коридор. Сверьте метры из объявления с документом. Заранее узнайте ежемесячные расходы: отопление, плату за обслуживание дома и нет ли долга за коммунальные услуги.'),
      T(`Sənəddən danışanda çoxları «kupça» deyir, siz isə çıxarışı görməyi xahiş edin. Nəyin yoxlandığını ${to('tehlukesiz-alis', 'ayrıca səhifədə')} addım-addım yazmışıq. Öz torpağı olan ev axtarırsınızsa, ${to('heyet-evi', 'həyət evlərinə')} baxın.`,
        `Говоря о документе, многие называют его «купчая», а вы просите показать выписку (чыхарыш). Что именно проверять, по шагам описано на ${to('tehlukesiz-alis', 'отдельной странице')}. Если нужен дом со своей землёй, посмотрите ${to('heyet-evi', 'дома и дачи')}.`),
    ],
    faq: [
      [T('Mənzilin 1 m² qiyməti necə hesablanır?', 'Как посчитать цену за 1 м²?'), T('Qiyməti sahəyə bölün. Məsələn, 80 m² mənzil 160 000 ₼-dırsa, 1 m² 2 000 ₼ edir. Bu, hesab nümunəsidir. Elan səhifəsində sayt bunu özü hesablayır.', 'Разделите цену на площадь. Например, если 80 м² стоят 160 000 ₼, один метр выходит 2 000 ₼. Это пример расчёта. На странице объявления сайт считает сам.')],
      [T('Otaq sayına görə necə seçim?', 'Как выбрать по числу комнат?'), T('Aşağıdakı «Otaq sayı» keçidlərindən birini açın və ya filtrlərdə otaq sayını qeyd edin.', 'Откройте одну из ссылок «Число комнат» ниже или отметьте число комнат в фильтрах.')],
      [T('Elanda ipoteka yazılıbsa, bu nə deməkdir?', 'Что значит отметка об ипотеке?'), T('Elan verən ipoteka ilə satışa razı olduğunu bildirib. Mənzilin və alıcının uyğunluğuna bank qərar verir. Elan səhifəsində təxmini aylıq ödənişi hesablamaq olar.', 'Автор сообщил, что согласен на продажу через ипотеку. Подходят ли квартира и покупатель, решает банк. На странице объявления можно прикинуть платёж в месяц.')],
    ],
  }),
  'heyet-evi': (T, to) => ({
    title: T('Həyət evi, villa və bağ evi seçəndə', 'Как выбирать дом, виллу или дачу'),
    text: [
      T('Həyət evində iki şey alırsınız: tikilini və torpağı. Ona görə elanda iki rəqəmə baxın: evin sahəsi kvadratmetrlə, torpağın sahəsi sotla yazılır. Qiyməti müqayisə edəndə hər ikisini nəzərə alın: kiçik evin böyük həyəti ola bilər və əksinə.',
        'Покупая дом, вы берёте две вещи: постройку и землю. Поэтому смотрите на два числа: площадь дома указана в квадратных метрах, участка в сотках. Сравнивая цены, учитывайте оба: у маленького дома бывает большой двор и наоборот.'),
      T('Baxışda evin bünövrəsinə, divarlardakı çatlara, damın və pəncərələrin vəziyyətinə fikir verin. Su mərkəzi xətdəndir, yoxsa quyudan? Kanalizasiya, qaz və işıq xətti çəkilibmi? Qışda ev nə ilə isinir? Villa və bağ evlərində hovuzun, həyətin və hasarın saxlanma xərcini də soruşun. Yol yağışdan sonra da rahat keçilirmi, bunu qonşular yaxşı bilir.',
        'На осмотре обратите внимание на фундамент, трещины в стенах, крышу и окна. Вода из центральной сети или из колодца? Подведены ли канализация, газ и свет? Чем дом отапливается зимой? У вилл и дач спросите, во что обходится уход за бассейном, двором и забором. Можно ли проехать после дождя, лучше всего знают соседи.'),
      T(`Evin özünün və həyətin sənədini ayrıca soruşun, sonradan tikilən hissələrin sənəddə olub-olmadığını dəqiqləşdirin. ${to('tehlukesiz-alis', 'Sənəd siyahısı')} burada kömək edir. Evi özünüz tikmək istəyirsinizsə, ${to('torpaq', 'torpaq sahələrinə')} baxın.`,
        `О документах на сам дом и на двор спрашивайте отдельно и уточните, внесены ли в них поздние пристройки. Поможет ${to('tehlukesiz-alis', 'список документов')}. Если хотите строить сами, посмотрите ${to('torpaq', 'земельные участки')}.`),
    ],
    faq: [
      [T('Həyət evi ilə bağ evi nə ilə fərqlənir?', 'Чем дом отличается от дачи?'), T('Gündəlik dildə bağ evi yay istirahəti üçün, həyət evi isə bütün il yaşamaq üçün olan evdir. Amma qışda yaşamaq mümkündürmü, bunu adı yox, istilik, su və yol göstərir.', 'В обычной речи дача это место летнего отдыха, а дом рассчитан на жизнь круглый год. Но подходит ли он для зимы, показывает не название, а отопление, вода и дорога.')],
      [T('Elanda niyə iki sahə yazılır?', 'Почему в объявлении две площади?'), T('Biri evin sahəsidir (m²), o biri torpağın sahəsidir (sot). 1 sot 100 m²-dir.', 'Одна относится к дому (м²), другая к участку (сотки). Одна сотка равна 100 м².')],
      [T('Dənizə qədər məsafəni necə bilim?', 'Как узнать расстояние до моря?'), T('Yer xəritədə dəqiq göstərilibsə, elan səhifəsində dənizə, metroya və əsas yola düz xətt üzrə məsafə yazılır. Yolun özü bundan uzundur.', 'Если место отмечено на карте точно, на странице объявления указано расстояние по прямой до моря, метро и главной дороги. Реальный путь длиннее.')],
    ],
  }),
  torpaq: (T, to) => ({
    title: T('Torpaq satılır: elanı necə oxumaq', 'Продаётся участок: как читать объявление'),
    text: [
      T('Torpaq elanında sahə sotla, qiymət isə bütün sahə üçün yazılır. Sahələri bir-biri ilə müqayisə etmək üçün 1 sotun qiymətinə baxın: sayt onu özü hesablayır. Böyük sahədə 1 sot çox vaxt ucuz görünür, amma ümumi məbləğ yüksək olur, ona görə hər iki rəqəmi yanaşı qoyun.',
        'В объявлении о земле площадь указана в сотках, а цена за весь участок. Чтобы сравнить варианты, смотрите на цену одной сотки: сайт считает её сам. На большом участке сотка часто выглядит дешевле, зато общая сумма выше, поэтому держите перед глазами оба числа.'),
      T('Yerə mütləq gedin. Sərhədləri göstərməyi xahiş edin, sahəni addımla və ya telefonun xəritəsi ilə təxmini ölçün. Girişin haradan olduğuna, maşının sahəyə çatıb-çatmadığına, yaxınlıqda su, işıq və qaz xəttinin olub-olmadığına baxın. Yamac, qaya və ya yumşaq qrunt tikintinin xərcini artırır, bunu ustaya göstərmək yaxşıdır.',
        'Обязательно съездите на место. Попросите показать границы и примерно проверьте размер шагами или по карте в телефоне. Посмотрите, откуда заезд, доедет ли машина, есть ли рядом вода, свет и газ. Склон, скала или мягкий грунт удорожают стройку, поэтому место лучше показать строителю.'),
      T(`Tikinti üçün alırsınızsa, torpağın təyinatını sənəddə oxuyun və planınızın ona uyğun olub-olmadığını almazdan əvvəl öyrənin. Digər yoxlamalar ${to('tehlukesiz-alis', 'təhlükəsiz alış səhifəsindədir')}. Hazır tikili istəyənlər üçün ${to('heyet-evi', 'həyət evləri')} ayrıca bölmədir.`,
        `Если берёте землю под строительство, прочитайте в документе её назначение и до покупки узнайте, подходит ли оно под ваш план. Остальные проверки собраны на странице ${to('tehlukesiz-alis', 'безопасной покупки')}. Готовые постройки смотрите в разделе ${to('heyet-evi', 'домов и дач')}.`),
    ],
    faq: [
      [T('1 sot neçə kvadratmetrdir?', 'Сколько метров в одной сотке?'), T('1 sot 100 m²-dir. 6 sot 600 m², 1 hektar isə 100 sotdur.', 'Одна сотка это 100 м². Шесть соток это 600 м², а гектар равен 100 соткам.')],
      [T('1 sotun qiyməti necə hesablanır?', 'Как посчитать цену сотки?'), T('Ümumi qiyməti sotların sayına bölün. Məsələn, 12 sot 60 000 ₼-dırsa, 1 sot 5 000 ₼ edir. Bu, hesab nümunəsidir.', 'Разделите общую цену на число соток. Например, если 12 соток стоят 60 000 ₼, одна выходит 5 000 ₼. Это пример расчёта.')],
      [T('Xəritədəki nöqtə sahənin dəqiq yeridir?', 'Точка на карте показывает точное место?'), T('Həmişə yox. Yer təxmini göstərilibsə, elan səhifəsində bu yazılır. Dəqiq ünvanı və sərhədi elan verəndən soruşun.', 'Не всегда. Если место указано приблизительно, на странице объявления это написано. Точный адрес и границы уточните у автора.')],
    ],
  }),
  'ofis-obyekt': (T, to) => ({
    title: T('Obyekt satılır: biznes üçün yer seçəndə', 'Продаётся объект: как выбрать место для бизнеса'),
    text: [
      T('Obyektin dəyərini kvadratmetrdən çox, yeri müəyyən edir. Mağaza, aptek və ya kafe üçün küçədən görünmək, giriş qapısı və piyada axını vacibdir. Ofisdə isə dayanacaq, lift, metroya yaxınlıq və sakitlik önə keçir. Həmin yerə iş günü səhər və axşam gedin, qarşıdan neçə adam keçdiyini özünüz sayın.',
        'Ценность объекта определяют не столько метры, сколько место. Магазину, аптеке или кафе важно, чтобы их было видно с улицы, важны вход и поток пешеходов. Для офиса важнее парковка, лифт, близость метро и тишина. Приезжайте в рабочий день утром и вечером и сами посчитайте прохожих.'),
      T('Elan verəndən bunları soruşun: işıq gücü avadanlığınıza çatırmı, havalandırma var, su və kanalizasiya haradadır, lövhə asmaq olarmı, yük maşını yaxınlaşa bilirmi. Tavanın hündürlüyü, vitrinin eni və anbar yeri də planınıza təsir edir. İçəridə kirayəçi varsa, onun müqaviləsinin şərtlərini öyrənin.',
        'Спросите у автора: хватит ли электрической мощности для вашего оборудования, есть ли вентиляция, где вода и канализация, можно ли повесить вывеску, подъедет ли грузовая машина. На план влияют также высота потолка, ширина витрины и место под склад. Если внутри есть арендатор, узнайте условия его договора.'),
      T(`Yerin təyinatı sizin işə uyğundurmu, bunu sənəddən yoxlayın və icazə tələb olunursa, əvvəlcədən dəqiqləşdirin. Sənəd yoxlaması ${to('tehlukesiz-alis', 'burada')} yazılıb. Kiçik ofis üçün bəzən ${to('menzil', 'mənzil')} elanlarına da baxmaq olar.`,
        `Подходит ли назначение помещения под ваше дело, проверьте по документу, а если нужно разрешение, уточните это заранее. О проверке документов написано ${to('tehlukesiz-alis', 'здесь')}. Рядом есть и раздел ${to('menzil', 'квартир')}.`),
    ],
    faq: [
      [T('Ofis ilə obyekt arasında fərq nədir?', 'Чем офис отличается от объекта?'), T('Saytda «Ofis» iş otaqları üçündür, «Obyekt» isə mağaza, salon, anbar, kafe kimi yerlər üçündür.', 'На сайте «Офис» это рабочие кабинеты, а «Объект» это магазины, салоны, склады, кафе и подобные помещения.')],
      [T('Almaq, yoxsa kirayə götürmək?', 'Купить или арендовать?'), T('Hesabı özünüz qurun: illik kirayə haqqını obyektin qiyməti ilə müqayisə edin, təmir və avadanlıq xərcini də əlavə edin.', 'Посчитайте сами: сравните годовую аренду с ценой объекта и добавьте расходы на ремонт и оборудование.')],
      [T('Elanda 1 m² qiyməti yazılır?', 'Указана ли цена за 1 м²?'), T('Bəli. Sahə yazılıbsa, elan səhifəsində 1 m² üçün qiymət avtomatik hesablanır.', 'Да. Если указана площадь, на странице объявления цена за 1 м² считается автоматически.')],
    ],
  }),
  'yeni-tikili': (T, to) => ({
    title: T('Yeni tikilidə mənzil alanda', 'Как покупать квартиру в новостройке'),
    text: [
      T('Yeni tikilidə mənzillər fərqli vəziyyətdə satılır: təmirsiz (karkas), hissə-hissə təmirli və tam təmirli. Qiymətləri müqayisə edəndə təmir xərcini də hesaba qatın, yoxsa ucuz görünən mənzil sonda baha başa gələ bilər. Elanda təmirin növü ayrıca sahədə yazılır.',
        'Квартиры в новых домах продают в разном состоянии: без ремонта, с частичным и с полным ремонтом. Сравнивая цены, прибавляйте расходы на отделку, иначе дешёвая на вид квартира в итоге может обойтись дороже. Вид ремонта указан в объявлении отдельной строкой.'),
      T('Bina hələ tikilirsə, təhvil vaxtını, ödəniş cədvəlini və gecikmə olarsa nə baş verəcəyini müqavilədə oxuyun. Bina hazırdırsa, qaz, su, işıq və istiliyin daimi qoşulub-qoşulmadığını soruşun, liftin işlədiyini görün. Blokda neçə ailənin yaşadığı da çox şey deyir: qonşularla iki dəqiqə söhbət faydalıdır.',
        'Если дом ещё строится, прочитайте в договоре срок сдачи, график платежей и что будет при задержке. Если дом готов, спросите, постоянно ли подключены газ, вода, свет и отопление, и посмотрите, работает ли лифт. О многом говорит и то, сколько семей уже живёт в подъезде: поговорите пару минут с соседями.'),
      T(`Mənzili kimdən aldığınızı bilin: şirkətdən, kooperativdən, yoxsa ilk alıcıdan. Hər halda lazım olan sənədlər fərqlidir, rəsmi mənbələrlə birlikdə ${to('tehlukesiz-alis', 'bu səhifədə')} yazılıb. Köhnə tikililər də uyğundursa, ${to('menzil', 'bütün mənzillərə')} baxın.`,
        `Узнайте, у кого покупаете: у компании, у кооператива или у первого покупателя. Документы в каждом случае разные, они перечислены со ссылками на официальные источники ${to('tehlukesiz-alis', 'на этой странице')}. Если подойдёт и вторичный дом, смотрите ${to('menzil', 'все квартиры')}.`),
    ],
    faq: [
      [T('«Karkas» nə deməkdir?', 'Что значит «каркас»?'), T('Gündəlik dildə təmir olunmamış mənzildir: divarlar çəkilib, amma döşəmə, qapı və bəzək işləri görülməyib. Nəyin hazır olduğunu elan verəndən dəqiq soruşun.', 'Так в обиходе называют квартиру без ремонта: стены есть, а полов, дверей и отделки нет. Что именно готово, уточните у автора.')],
      [T('Yeni tikili elanlarını necə süzüm?', 'Как отобрать новостройки?'), T('Bu səhifədə yalnız yeni tikili kimi qeyd olunan mənzillər var. Filtrlərdə rayon, metro, otaq sayı və qiymət əlavə edə bilərsiniz.', 'На этой странице только квартиры с отметкой «Новостройка». В фильтрах можно добавить район, метро, число комнат и цену.')],
      [T('Çıxarış hələ yoxdursa, nə etməli?', 'Что делать, если выписки ещё нет?'), T('Səbəbini və nə vaxt veriləcəyini yazılı soruşun, ödənişdən əvvəl hüquqşünasla danışın.', 'Спросите письменно, почему её нет и когда она будет, и до оплаты поговорите с юристом.')],
    ],
  }),
  kiraye: (T, to) => ({
    title: T('Kirayə ev axtaranda', 'Как искать жильё в аренду'),
    text: [
      T('Kirayə elanlarında qiymətin nə üçün yazıldığına baxın: aylıq kirayədə məbləğ bir ay, günlük kirayədə bir gün üçündür. Uzun müddətə axtarırsınızsa, filtrlərdə aylıq kirayəni, səfər və ya bir neçə gün üçün günlük kirayəni seçin.',
        'В объявлениях об аренде смотрите, за какой срок указана цена: при помесячной аренде это сумма за месяц, при посуточной за сутки. Если ищете надолго, выберите в фильтрах помесячную аренду, а для поездки на несколько дней посуточную.'),
      T('Aylıq kirayənin üstünə nə gəldiyini əvvəlcədən dəqiqləşdirin: işıq, qaz, su, internet, komendant haqqı kimə aiddir? Depozit nə qədərdir və nə vaxt qaytarılır? Mebel və texnikadan nə qalır? Ev heyvanı və uşaqla köçmək olarmı? Bu suallara zəngdə cavab alsanız, boş yerə yol getməzsiniz.',
        'Заранее уточните, что платится сверх аренды: на ком свет, газ, вода, интернет и плата за обслуживание дома? Какой депозит и когда его возвращают? Что остаётся из мебели и техники? Можно ли с детьми и животными? Если спросить об этом по телефону, не придётся ездить зря.'),
      T(`Evi görmədən pul göndərməyin, hətta elan verən tələsdirsə də. Köçməzdən əvvəl şəkil çəkin, sayğacları yazın və razılaşmanı kağızda saxlayın. Ətraflı: ${to('tehlukesiz-alis', 'təhlükəsiz kirayə qaydaları')}. Almağı da düşünürsünüzsə, ${to('satiliq', 'satılan əmlaka')} baxın.`,
        `Не отправляйте деньги, пока не увидели жильё, даже если автор торопит. Перед заселением сделайте фото, запишите показания счётчиков и оформите договорённость на бумаге. Подробнее: ${to('tehlukesiz-alis', 'правила безопасной аренды')}. Если думаете и о покупке, посмотрите ${to('satiliq', 'недвижимость на продажу')}.`),
    ],
    faq: [
      [T('Sayta komissiya ödəyirəm?', 'Плачу ли я сайту комиссию?'), T('Xeyr. Elandakı nömrəyə özünüz zəng edirsiniz, Unvanim.az kirayəçidən pul almır. Elanı agentlik veribsə, onun şərtlərini özündən soruşun.', 'Нет. Вы сами звоните по номеру из объявления, Unvanim.az не берёт денег с арендатора. Если объявление дало агентство, его условия узнайте у него.')],
      [T('Sahibindən kirayə necə tapım?', 'Как найти жильё от собственника?'), T('Filtrlərdə «Kimdən» sahəsində «Sahibindən» seçin.', 'В фильтрах в поле «От кого» выберите «От собственника».')],
      [T('Ev artıq verilibsə, elan niyə görünür?', 'Почему объявление видно, если жильё уже сдано?'), T('Elanı sahibi bağlayır və bəzən gecikir. Belə hal görsəniz, elan səhifəsində «Şikayət et» düyməsini basın.', 'Объявление закрывает автор и иногда опаздывает. Если заметили такое, нажмите «Пожаловаться» на странице объявления.')],
    ],
  }),
};

// key: a type of landing.js, or the deal for the page of all types. Rentals have one text, on the page of all types.
export function guide(ctx, key) {
  const deal = ctx.path.split('/')[0];
  if (!TEXT[key] || (deal === 'kiraye' && key !== 'kiraye')) return '';
  const has = (p) => landingList(ctx.data.listings, p).length;
  const to = (k, text) => {
    const p = { deal: k === 'satiliq' || k === 'kiraye' ? k : 'satiliq', type: k === 'satiliq' || k === 'kiraye' ? '' : k, rooms: '', place: '' };
    return k === 'tehlukesiz-alis' ? `<a href="${ctx.href(ctx.lang, k)}">${text}</a>` : has(p) ? `<a href="${ctx.href(ctx.lang, landingPath(p))}">${text}</a>` : text;
  };
  const { title, text, faq } = TEXT[key](tr(ctx.lang), to);
  return `<section class="block guide"><h2>${title}</h2>${text.map((x) => `<p>${x}</p>`).join('')}<div class="faq">${faq.map(([q, a]) => `<details><summary><h3>${q}</h3></summary><p>${a}</p></details>`).join('')}</div></section>`;
}
