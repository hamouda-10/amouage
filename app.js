'use strict';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FREE_SHIPPING_THRESHOLD = 10000;
const SHIPPING_FEE = 150;
const PROMO_CODES = { OMAN10: 0.1, AMOUAGE10: 0.1 };

const STORAGE_KEYS = {
  cart: 'amouage-eg-cart-v1',
  favs: 'amouage-eg-favs-v1',
  orders: 'amouage-eg-orders-v1',
  visits: 'amouage-eg-visits-v1',
};

const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية',
  'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد',
  'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط',
  'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'جنوب سيناء', 'مطروح',
];

const PAYMENT_LABELS = {
  cod: 'الدفع عند الاستلام',
  instapay: 'إنستاباي (InstaPay)',
  wallet: 'محفظة إلكترونية (فودافون كاش / غيرها)',
  fawry: 'فوري باي (Fawry Pay)',
  card: 'بطاقة بنكية (فيزا / ماستركارد / ميزة)',
};

const CATEGORY_LABELS = {
  floral: 'زهرية ونسائية',
  woody: 'خشبية ورجالية',
  oriental: 'شرقية وعود',
  extrait: 'تركيز إكستريت',
};

const NOTE_INFO = {
  'اللّبان': 'راتنج حوجري نادر يُحصد من جبال ظفار في جنوب سلطنة عُمان، يمنح العطر عمقاً روحانياً وهالة دخانية راقية.',
  'الزعفران': 'الذهب الأحمر في عالم العطور، يضيف دفئاً مخملياً وتوابلاً فاخرة تعانق الورد والجلود.',
  'الصندل': 'خشب كريمي ناعم يغلّف القاعدة بدفء متوازن ويمدّ العطر بثبات طويل على البشرة.',
  'الليمون': 'إشراقة حمضية منعشة تفتتح العطر بحيوية صافية قبل أن تهدأ التوابل والراتنجات.',
  'الباتشولي': 'أوراق أرضية غنية تمنح القلب العطري توازناً خشبياً داكناً وحضوراً لا يُنسى.',
  'الكهرمان': 'عبق راتنجي ذهبي يضفي لمسة شرقية دافئة وأثراً فاخراً يدوم لساعات.',
  'إكليل الجبل': 'نبتة عطرية خضراء تنبض بالنقاء وتعزّز الأناقة العصرية في افتتاحية العطر.',
  'الياسمين': 'زهرة بيضاء آسرة تمنح العطر رقّة مضيئة وتناغماً زهرية متوازناً.',
  'نجيل الهند': 'جذور ترابية خشبية جافة تحمل طابعاً دخانياً راقياً ومتانة استثنائية.',
  'الفانيلا': 'حلاوة دافئة غير طاغية تُنعّم الأخشاب واللّبان وتترك أثراً مخملياً آسراً.',
};

const esc = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const arNum = (n) => Number(n || 0).toLocaleString('ar-EG');
const egp = (n) => `${Number(n || 0).toLocaleString('ar-EG')} ج.م`;

const copyText = (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
};
const fallbackCopy = (text) => {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {}
  ta.remove();
  return Promise.resolve();
};

const products = [
  {
    id: 'guidance',
    flagship: true,
    ar: 'غايدنس',
    en: 'Guidance',
    cat: 'floral',
    tags: ['floral', 'oriental'],
    concentration: 'أو دو برفيوم',
    price100: 18500,
    price50: 11900,
    tone: '#732533',
    glint: '#efaf98',
    pic: '10.jpg',
    box: '135 220 330 330',
    cap: 26.7,
    meters: { longevity: 96, sillage: 92, warmth: 84 },
    path: 'M188 339Q189 326 202 325L250 322V307L241 304Q241 246 290 239L299 232L308 239Q356 244 358 303L350 306V321L392 324Q408 327 411 340Q416 435 408 531Q408 540 396 540H200Q191 540 190 533Q182 434 188 339Z',
    desc: 'تفتح الكمثرى دربًا للورد واللّبان، وتترك الفانيلا وخشب الصندل دفئهما المخملي على البشرة.',
    shortNotes: 'الكمثرى · اللّبان · الورد · الفانيلا',
    notes: [
      'الكمثرى، اللّبان، البندق',
      'الزعفران، الورد، الفلّ، الأوسمانثوس',
      'القُرّيضة، خشب الصندل، أكيغالا وود، العنبر، الفانيلا',
    ],
    ingredients: [
      [0, 'اللّبان'],
      [1, 'الزعفران'],
      [2, 'الصندل'],
    ],
  },
  {
    id: 'outlands',
    flagship: true,
    ar: 'أوتلاندز',
    en: 'Outlands',
    cat: 'oriental',
    tags: ['oriental', 'woody'],
    concentration: 'أو دو برفيوم',
    price100: 22400,
    price50: 14500,
    tone: '#173d49',
    glint: '#9fc4ba',
    pic: '11.jpg',
    box: '111 160 390 390',
    cap: 25.2,
    meters: { longevity: 94, sillage: 90, warmth: 88 },
    path: 'M265 178Q302 170 344 177L345 257L340 258V268L344 275Q383 301 383 341V531Q384 538 373 538H235Q231 538 231 532V343Q232 300 271 274L274 268V258L267 257Z',
    desc: 'نفحة هيل وليمون مشرقة، ثمّ باتشولي وزهر برتقال يهدآن على أثر عميق من العود والعنبر.',
    shortNotes: 'الهيل · الليمون · الباتشولي · العود',
    notes: [
      'الهيل، البرغموت، الليمون، فلفل سيتشوان، الإليمي، اللّبان',
      'الباتشولي، الورد، زهر البرتقال، الكمون، الزعفران، الكزبرة',
      'الجاوي، اللابدانوم، الكهرمان، العنبر، الفانيلا، المسك، العود',
    ],
    ingredients: [
      [3, 'الليمون'],
      [4, 'الباتشولي'],
      [5, 'الكهرمان'],
    ],
  },
  {
    id: 'reflection',
    flagship: true,
    ar: 'ريفلكشن',
    en: 'Reflection Man',
    cat: 'woody',
    tags: ['woody', 'floral'],
    concentration: 'أو دو برفيوم',
    price100: 18200,
    price50: 11700,
    tone: '#563827',
    glint: '#eac77d',
    pic: '32.jpg',
    box: '88 128 424 424',
    cap: 25.4,
    meters: { longevity: 88, sillage: 82, warmth: 68 },
    path: 'M225 158Q297 122 373 158L368 180C334 185 338 210 338 235L333 237V248L385 253Q398 254 398 265V531Q398 540 387 540H211Q201 540 201 531V264Q201 254 211 253L266 248V236H262Q264 181 232 180Z',
    desc: 'إكليل الجبل وورق النارنج يتحوّلان بأناقة إلى قلب من الياسمين وزهر البرتقال وخشب الأرز.',
    shortNotes: 'إكليل الجبل · الياسمين · خشب الصندل',
    notes: [
      'إكليل الجبل، حبّ الفلفل الأحمر، ورق النارنج',
      'النيرولي، جذور السوسن، الياسمين، الإيلنغ',
      'نجيل الهند، الباتشولي، خشب الصندل، خشب الأرز',
    ],
    ingredients: [
      [6, 'إكليل الجبل'],
      [7, 'الياسمين'],
      [8, 'الباتشولي'],
    ],
  },
  {
    id: 'purpose50',
    flagship: true,
    ar: 'بيربس ٥٠',
    en: 'Purpose 50',
    cat: 'extrait',
    tags: ['extrait', 'woody', 'oriental'],
    concentration: 'إكستريت ٥٠٪',
    price100: 25800,
    price50: 16900,
    tone: '#163e31',
    glint: '#b3bb89',
    pic: '38.webp',
    box: '88 128 424 424',
    cap: 25.7,
    meters: { longevity: 99, sillage: 96, warmth: 91 },
    path: 'M226 164Q299 124 375 163L369 185Q336 189 340 236L336 237V248L387 253Q399 254 399 267V532Q399 540 391 540H208Q200 540 200 531V265Q201 254 212 253L266 248V237H262Q265 189 233 185Z',
    desc: 'لُبان عُماني نقي يلتقي بخشب الصندل والبردي، في مستخلص بتركيز عطري استثنائي يبلغ ٥٠٪.',
    shortNotes: 'اللّبان · نجيل الهند · خشب الصندل · الفانيلا',
    notes: [
      'البرغموت، الفلفل الوردي، اللّبان، الفلفل الإفرنجي',
      'الورد، نجيل الهند الرملي، خشب الصندل، البردي',
      'الزعفران، الشامواه، أكيغالا وود، الفانيلا',
    ],
    ingredients: [
      [9, 'اللّبان'],
      [10, 'نجيل الهند'],
      [11, 'الفانيلا'],
    ],
  },
  {
    id: 'interlude-iris',
    flagship: false,
    ar: 'إنترلود بلاك أيريس',
    en: 'Interlude Black Iris',
    cat: 'oriental',
    tags: ['oriental', 'woody'],
    concentration: 'أو دو برفيوم',
    price100: 19800,
    price50: 12900,
    meters: { longevity: 95, sillage: 91, warmth: 92 },
    image: '/src/assets/images/perfume_interlude_iris_1798669708726.jpg',
    desc: 'توليفة دافئة تجمع سحر السوسن الأسود بالبخور العُماني والبرغموت على قاعدة فاخرة من الجلود والعود.',
    shortNotes: 'السوسن الأسود · البخور · الجلود · العود',
    notes: [
      'البرغموت، إكليل الجبل، أوراق البنفسج',
      'السوسن، العنبر، اللّبان، اللابدانوم، الفانيلا',
      'الجلود، خشب الصندل، العود المدخّن، الباتشولي',
    ],
  },
  {
    id: 'honour-woman',
    flagship: false,
    ar: 'أونور النسائي',
    en: 'Honour Woman',
    cat: 'floral',
    tags: ['floral'],
    concentration: 'أو دو برفيوم',
    price100: 17600,
    price50: 11400,
    meters: { longevity: 86, sillage: 80, warmth: 62 },
    image: '/src/assets/images/perfume_honour_woman_1798669710264.jpg',
    desc: 'باقة بيضاء نقية من الغاردينيا ومسك الروم والياسمين تتلألأ بلمسة كهرمانية هادئة تدوم طويلاً.',
    shortNotes: 'الغاردينيا · مسك الروم · الياسمين · العنبر',
    notes: [
      'الفلفل الأبيض، الكزبرة، الراوند',
      'مسك الروم، الياسمين، الغاردينيا، زنبق الوادي',
      'نجيل الهند، اللّبان، العنبر، الجلود الناعمة',
    ],
  },
  {
    id: 'royal-tobacco',
    flagship: false,
    ar: 'رويال توباكو',
    en: 'Royal Tobacco',
    cat: 'extrait',
    tags: ['extrait', 'oriental'],
    concentration: 'أوبس · أو دو برفيوم',
    price100: 23500,
    price50: 15200,
    meters: { longevity: 97, sillage: 93, warmth: 96 },
    image: '/src/assets/images/perfume_royal_tobacco_1798669711602.jpg',
    desc: 'رحلة ملكية بين التبغ الفاخر واللّبان العُماني والعرقسوس المدخّن مع لمسة فانيلا بوربون ناعمة.',
    shortNotes: 'التبغ · اللّبان · العرقسوس · فانيلا بوربون',
    notes: [
      'الهيل، الإليمي، الينسون، اللّبان، الريحان',
      'أوراق التبغ، العرقسوس، اللافندر، الورد',
      'اللّبان الملكي، التونكا، فانيلا بوربون، العود، الغاياك',
    ],
  },
  {
    id: 'enclave',
    flagship: false,
    ar: 'إنكليف',
    en: 'Enclave',
    cat: 'woody',
    tags: ['woody', 'oriental'],
    concentration: 'أو دو برفيوم',
    price100: 18900,
    price50: 12200,
    meters: { longevity: 91, sillage: 86, warmth: 78 },
    image: '/src/assets/images/perfume_enclave_1798669710404.jpg',
    desc: 'تناغم آسر بين برودة النعناع والهيل وحرارة القرفة والعنبر المستوحى من خلجان مسندم العُمانية.',
    shortNotes: 'النعناع · القرفة · العنبر · الباتشولي',
    notes: [
      'النعناع الفلفلي، الهيل، القرفة، الفلفل الوردي',
      'اللّبان، الباتشولي، نجيل الهند، الورد',
      'العنبر، الجلود، اللابدانوم',
    ],
  },
  {
    id: 'crimson-rocks',
    flagship: false,
    ar: 'كريمسون روكس',
    en: 'Crimson Rocks',
    cat: 'floral',
    tags: ['floral', 'oriental'],
    concentration: 'أو دو برفيوم',
    price100: 20400,
    price50: 13200,
    meters: { longevity: 90, sillage: 85, warmth: 89 },
    image: '/src/assets/images/perfume_crimson_rocks_1798669709988.jpg',
    desc: 'ورد الجبل الأخضر الممزوج بعسل العنّاب والقرفة الدافئة على قاعدة خشبية مخملية من البلوط والأرز.',
    shortNotes: 'ورد الجبل · عسل العنّاب · القرفة · خشب البلوط',
    notes: [
      'الفلفل الوردي، القرفة',
      'الورد الدمشقي، عسل العنّاب',
      'خشب البلوط، خشب الأرز، نجيل الهند',
    ],
  },
  {
    id: 'epic-man',
    flagship: false,
    ar: 'إبيك الرجالي',
    en: 'Epic Man',
    cat: 'extrait',
    tags: ['extrait', 'woody', 'oriental'],
    concentration: 'أو دو برفيوم مركز',
    price100: 19200,
    price50: 12600,
    meters: { longevity: 93, sillage: 88, warmth: 90 },
    image: '/src/assets/images/perfume_epic_man_1798669711600.jpg',
    desc: 'تركيبة مهيبة من الفلفل الوردي والزعفران والمرّ العُماني تستقر على قلب من العود والجلود الفاخرة.',
    shortNotes: 'الفلفل الوردي · المرّ · العود · الجلود',
    notes: [
      'الفلفل الوردي، اللّبان، الكمون، الهيل، الزعفران',
      'إبرة الراعي، المرّ العُماني',
      'العود، الباتشولي، الجلود، خشب الصندل، الأرز',
    ],
  },
];

const flagshipProducts = products.filter((p) => p.flagship);

const readJSON = (key, fallback) => {
  try {
    const val = JSON.parse(localStorage.getItem(key));
    return val ?? fallback;
  } catch {
    return fallback;
  }
};
const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

// State
let activeFlagship = 0;
let layerSize = 100;
let spin = 0;
let currentCategory = 'all';
let currentSearch = '';
let currentSort = 'featured';
let cardSizes = {};
let cart = readJSON(STORAGE_KEYS.cart, []);
if (!Array.isArray(cart)) cart = [];
let favs = readJSON(STORAGE_KEYS.favs, []);
if (!Array.isArray(favs)) favs = [];
let orders = readJSON(STORAGE_KEYS.orders, []);
if (!Array.isArray(orders)) orders = [];
let visits = readJSON(STORAGE_KEYS.visits, []);
if (!Array.isArray(visits)) visits = [];
let appliedPromo = null;
let drawerTab = 'cart';
let drawerMode = 'tabs';
let lastOrder = null;
let selectedPayment = 'cod';
let toastTimer = null;
let popoverNoteIdx = 0;

// Helpers
const byId = (id) => products.find((p) => p.id === id);
const getPrice = (p, size) => (Number(size) === 50 ? p.price50 : p.price100);
const bottleSvg = (p, tag) =>
  `<svg class="product" viewBox="${p.box}" aria-hidden="true"><defs><clipPath id="clip-${tag}"><path d="${p.path}"/></clipPath></defs><image width="600" height="800" preserveAspectRatio="none" href="amouage${p.pic}" clip-path="url(#clip-${tag})"/></svg>`;

const productThumb = (p, tag) => {
  if (p.flagship) return `<div class="drawer-thumb is-cutout">${bottleSvg(p, tag)}</div>`;
  return `<div class="drawer-thumb"><img src="${p.image}" alt="${esc(p.ar)}" referrerpolicy="no-referrer"></div>`;
};

const renderMeters = (m) => {
  const safe = m || { longevity: 90, sillage: 85, warmth: 80 };
  return [
    ['الثبات', safe.longevity],
    ['الفوحان', safe.sillage],
    ['الدفء', safe.warmth],
  ]
    .map(
      ([label, val]) =>
        `<div class="meter"><div class="meter-head"><span>${label}</span><strong>${arNum(val)}٪</strong></div><div class="meter-bar"><span style="width:${val}%"></span></div></div>`
    )
    .join('');
};

const showToast = (msg, actionLabel = null, onAction = null) => {
  const el = $('#toast');
  const txt = $('#toast-text');
  const btn = $('#toast-action');
  if (!el || !txt || !btn) return;
  txt.textContent = msg;
  if (actionLabel && onAction) {
    btn.textContent = actionLabel;
    btn.hidden = false;
    btn.onclick = () => {
      el.classList.remove('show');
      onAction();
    };
  } else {
    btn.hidden = true;
    btn.onclick = null;
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
};

const pulseCartButton = () => {
  const btn = $('#open-cart');
  if (!btn) return;
  btn.classList.remove('pulse');
  void btn.offsetWidth;
  btn.classList.add('pulse');
};

const flyToCart = (sourceEl, p) => {
  if (reduced || !window.gsap || !sourceEl || !p) return;
  const from = sourceEl.getBoundingClientRect();
  const to = $('#open-cart').getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'flying-bottle';
  node.style.top = `${from.top + from.height / 2 - 46}px`;
  node.style.left = `${from.left + from.width / 2 - 46}px`;
  node.innerHTML = p.flagship
    ? bottleSvg(p, `fly-${Date.now()}`)
    : `<img src="${p.image}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px">`;
  document.body.appendChild(node);
  gsap.to(node, {
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.top + to.height / 2 - (from.top + from.height / 2),
    scale: 0.25,
    rotation: 22,
    opacity: 0.2,
    duration: 0.65,
    ease: 'power3.inOut',
    onComplete: () => {
      node.remove();
      pulseCartButton();
    },
  });
};

const saveCart = () => writeJSON(STORAGE_KEYS.cart, cart);
const saveFavs = () => writeJSON(STORAGE_KEYS.favs, favs);
const saveOrders = () => writeJSON(STORAGE_KEYS.orders, orders);
const saveVisits = () => writeJSON(STORAGE_KEYS.visits, visits);

const cartCountTotal = () => cart.reduce((sum, item) => sum + item.qty, 0);
const cartSubtotal = () =>
  cart.reduce((sum, item) => {
    const p = byId(item.id);
    return sum + (p ? getPrice(p, item.size) * item.qty : 0);
  }, 0);

const getTotals = () => {
  const subtotal = cartSubtotal();
  const discount = appliedPromo ? Math.round(subtotal * appliedPromo.rate) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: afterDiscount + shipping };
};

const updateHeaderCounts = () => {
  const totalItems = cartCountTotal();
  $('#cart-count').textContent = arNum(totalItems);
  $('#tab-cart-count').textContent = arNum(totalItems);
  $('#tab-fav-count').textContent = arNum(favs.length);
  $('#tab-orders-count').textContent = arNum(orders.length);
};

const addToCart = (id, size = 100, qty = 1, options = {}) => {
  const p = byId(id);
  if (!p) return;
  const s = Number(size) === 50 ? 50 : 100;
  const q = Math.max(1, Math.min(20, Number(qty) || 1));
  const existing = cart.find((item) => item.id === id && item.size === s);
  if (existing) existing.qty = Math.min(20, existing.qty + q);
  else cart.push({ id, size: s, qty: q });
  saveCart();
  updateHeaderCounts();
  if (options.sourceEl) flyToCart(options.sourceEl, p);
  else pulseCartButton();

  if (options.goCheckout) {
    drawerMode = 'checkout';
    openDrawerUI();
    return;
  }
  showToast(`تمت إضافة ${p.ar} (${arNum(s)} مل) إلى السلة`, 'عرض السلة', () => {
    drawerTab = 'cart';
    drawerMode = 'tabs';
    openDrawerUI();
  });
  if ($('#drawer').open && drawerMode === 'tabs' && drawerTab === 'cart') {
    renderDrawer();
  }
};

const updateCartQty = (id, size, delta) => {
  const idx = cart.findIndex((item) => item.id === id && item.size === Number(size));
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
  updateHeaderCounts();
  renderDrawer();
};

const removeCartItem = (id, size) => {
  cart = cart.filter((item) => !(item.id === id && item.size === Number(size)));
  saveCart();
  updateHeaderCounts();
  renderDrawer();
};

const toggleFavorite = (id) => {
  const p = byId(id);
  if (!p) return;
  if (favs.includes(id)) {
    favs = favs.filter((f) => f !== id);
    showToast(`تمت إزالة ${p.ar} من المفضلة`);
  } else {
    favs.push(id);
    showToast(`تم حفظ ${p.ar} في المفضلة`, 'عرض المفضلة', () => {
      drawerTab = 'favorites';
      drawerMode = 'tabs';
      openDrawerUI();
    });
  }
  saveFavs();
  updateHeaderCounts();
  renderProducts();
  updateLayerFavBtn();
  if ($('#drawer').open && drawerMode === 'tabs' && drawerTab === 'favorites') {
    renderDrawer();
  }
};

// =========================================================
// Decoratives: Mandala, Mist Particles & Marquee Ribbons
// =========================================================
const mandala =
  '<svg viewBox="0 0 500 500">' +
  Array.from(
    { length: 48 },
    (_, i) =>
      `<path transform="rotate(${i * 7.5} 250 250)" stroke-width=".85" d="M250 250Q167 118 250 3Q333 118 250 250Z"/>`
  ).join('') +
  '</svg>';
$('.lace').innerHTML = $('.sun').innerHTML = mandala;
$('.scentband').innerHTML = $('.ribbon').innerHTML =
  '<span>اللّبان　✧　الورد العُماني　✧　العنبر　✧　نجيل الهند　✧　الزعفران　✧　خشب الصندل　✧　</span>'.repeat(4);

// Build 12 gentle golden essence mist dots inside the bottle neck
$('#mist-layer').innerHTML = Array.from(
  { length: 12 },
  (_, i) => `<i class="mist-dot" data-m="${i}"></i>`
).join('');

// Build scroll dots & flagship selectors
flagshipProducts.forEach((p, i) => {
  const b1 = document.createElement('button');
  b1.type = 'button';
  b1.innerHTML = `<i>${bottleSvg(p, `thumb-${i}`)}</i>${esc(p.ar)}`;
  b1.setAttribute('aria-label', `عرض عطر ${p.ar}`);
  b1.onclick = () => scrollToFlagship(i);
  $('#choices').append(b1);

  const b2 = document.createElement('button');
  b2.type = 'button';
  b2.innerHTML = bottleSvg(p, `mini-${i}`);
  b2.setAttribute('aria-label', `عرض طبقات ${p.ar}`);
  b2.onclick = () => applyFlagship(i);
  $('.minis').append(b2);

  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('role', 'tab');
  dot.setAttribute('aria-label', `الانتقال إلى ${p.ar}`);
  dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
  dot.onclick = () => scrollToFlagship(i);
  $('#scroll-dots').append(dot);
});

const hideNotePopover = () => {
  $('#note-popover').hidden = true;
};
$('#note-popover-close').onclick = hideNotePopover;
$('#note-popover-jump').onclick = () => {
  hideNotePopover();
  const det = $$('#notes details')[popoverNoteIdx];
  if (det) det.open = true;
  $('#layers').scrollIntoView({ behavior: 'smooth' });
};

const openNotePopover = (label, idx) => {
  popoverNoteIdx = idx;
  $('#note-popover-title').textContent = label;
  $('#note-popover-desc').textContent =
    NOTE_INFO[label] || 'مكوّن عطري فاخر يشكّل بصمة مميزة في هرم هذا العطر.';
  $('#note-popover').hidden = false;
};

const updateLayerFavBtn = () => {
  const p = flagshipProducts[activeFlagship];
  const saved = favs.includes(p.id);
  $('#save').textContent = saved ? 'محفوظ في المفضلة ✓' : 'حفظ في المفضلة';
  $('#save').setAttribute('aria-pressed', saved);
};

const updateLayerPriceUI = () => {
  const p = flagshipProducts[activeFlagship];
  const price = getPrice(p, layerSize);
  $('#layer-spec').textContent = `${p.concentration} · ${arNum(layerSize)} مل · ${egp(price)}`;
  $('#layer-add-cart').textContent = `أضف للسلة — ${egp(price)}`;
  $$('#layer-sizes button').forEach((btn) =>
    btn.setAttribute('aria-pressed', Number(btn.dataset.size) === layerSize)
  );
};

function stampExtract(p, k) {
  const [imgId, label] = p.ingredients[k];
  const img = $('.extract img');
  img.src = `note${imgId}.jpg`;
  img.alt = label;
  $('.extract span').textContent = label;
  if (!reduced && window.gsap) {
    gsap.fromTo(
      img,
      { scale: 0.55, opacity: 0, rotation: 22 },
      { scale: 1, opacity: 1, rotation: 0, duration: 0.68, ease: 'expo.out', overwrite: true }
    );
  }
}

function applyFlagship(i, first = false) {
  if (!first && i === activeFlagship) return;
  hideNotePopover();
  const sign = i > activeFlagship ? 1 : -1;
  activeFlagship = i;
  const p = flagshipProducts[i];
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--tone', p.tone);
  rootStyle.setProperty('--glint', p.glint);
  if (!first) spin += sign * 62;
  rootStyle.setProperty('--spin', `${spin}deg`);

  $('#bottle').style.setProperty('--cap', `${p.cap}%`);
  $('#bottle').innerHTML = `<div>${bottleSvg(p, 'hero-cap')}</div><div>${bottleSvg(p, 'hero-body')}</div>`;
  $('#layer-bottle').innerHTML = bottleSvg(p, 'layer-main');
  $('#botanical').innerHTML = p.ingredients
    .map(
      ([imgId, label]) =>
        `<button type="button" class="engraving" aria-label="تعرف على ${esc(label)}"><img src="note${imgId}.jpg" alt="${esc(label)}" referrerpolicy="no-referrer"><span>${esc(label)}</span></button>`
    )
    .join('');

  $('#hero-category').textContent = CATEGORY_LABELS[p.cat] || 'عطر فاخر';
  $('#hero-concentration').textContent = p.concentration;
  $('#hero-price-inline').textContent = egp(p.price100);
  $('#hero-title').textContent = p.ar;
  $('#blurb').textContent = p.desc;
  $('#hero-add-cart').textContent = `أضف إلى السلة · ${egp(p.price100)}`;

  $('#name').textContent = p.ar;
  $('#scent-meters').innerHTML = renderMeters(p.meters);
  updateLayerPriceUI();
  updateLayerFavBtn();

  $('#notes').innerHTML = ['المقدّمة', 'قلب العطر', 'الأثر']
    .map(
      (stage, k) =>
        `<details name="notes" ${k === 0 ? 'open' : ''}><summary>${stage}</summary><p>${esc(p.notes[k])}</p></details>`
    )
    .join('');

  stampExtract(p, 0);

  $$('#notes details').forEach((det, k) => {
    det.ontoggle = () => {
      if (det.open) stampExtract(p, k);
    };
  });
  $$('.engraving').forEach((btn, k) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      openNotePopover(p.ingredients[k][1], k);
    };
  });

  $$('#choices button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $$('.minis button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $$('#scroll-dots button').forEach((d, k) => d.setAttribute('aria-selected', k === i));
  $('#scroll-step-label').textContent = `${arNum(i + 1)} / ٤`;

  if (!reduced && window.gsap) {
    gsap.fromTo(
      '#bottle',
      { scale: first ? 0.8 : 0.72, rotation: first ? -7 : sign * 14, yPercent: -6, opacity: 0 },
      { scale: 1, yPercent: 0, rotation: -7, opacity: 1, ease: 'expo.out', duration: 0.85, overwrite: true }
    );
    gsap.fromTo(
      '.engraving',
      { rotation: sign * 16, scale: 0.5, opacity: 0 },
      { rotation: 0, scale: 1, opacity: 1, stagger: 0.06, ease: 'expo.out', duration: 0.8, overwrite: true }
    );
    gsap.fromTo(
      '.hero-meta,#hero-title,#blurb',
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out', stagger: 0.04, overwrite: true }
    );
  }
}

const showcaseEl = $('#showcase');
const scrollToFlagship = (i) => {
  const safe = ((i % 4) + 4) % 4;
  if (reduced) {
    applyFlagship(safe);
    return;
  }
  const rect = showcaseEl.getBoundingClientRect();
  const top = window.scrollY + rect.top;
  const maxScroll = Math.max(1, showcaseEl.offsetHeight - window.innerHeight);
  const targetScroll = top + (safe / 3) * maxScroll * 0.94;
  window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  applyFlagship(safe);
};

// Hero & Wheel buttons
$('#wheel-prev').onclick = () => scrollToFlagship(activeFlagship - 1);
$('#wheel-next').onclick = () => scrollToFlagship(activeFlagship + 1);
$('#hero-to-layers').onclick = () => $('#layers').scrollIntoView({ behavior: 'smooth' });
$('#hero-add-cart').onclick = () => {
  const p = flagshipProducts[activeFlagship];
  addToCart(p.id, 100, 1, { sourceEl: $('#hero-bottle-wrap') });
};

// Layers buttons
$$('#layer-sizes button').forEach((btn) => {
  btn.onclick = () => {
    layerSize = Number(btn.dataset.size) === 50 ? 50 : 100;
    updateLayerPriceUI();
  };
});
$('#layer-add-cart').onclick = () => {
  const p = flagshipProducts[activeFlagship];
  addToCart(p.id, layerSize, 1, { sourceEl: $('#layer-bottle') });
};
$('#layer-quick-view').onclick = () => openProductModal(flagshipProducts[activeFlagship].id);
$('#save').onclick = () => toggleFavorite(flagshipProducts[activeFlagship].id);

// Swipe on wheel
let startX = null;
$('.wheel').onpointerdown = (e) => {
  if (e.target.closest('button') || e.target.closest('#note-popover')) return;
  startX = e.clientX;
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('.wheel').onpointerup = (e) => {
  if (startX == null) return;
  const d = e.clientX - startX;
  if (Math.abs(d) > 36) scrollToFlagship(activeFlagship + (d > 0 ? 1 : -1));
  startX = null;
};
$('.wheel').onpointercancel = () => {
  startX = null;
};

// Keyboard navigation for showcase & popover
addEventListener('keydown', (e) => {
  if (e.target.matches('input,select,textarea')) return;
  if (e.key === 'Escape' && !$('#note-popover').hidden) {
    hideNotePopover();
    return;
  }
  const sRect = showcaseEl.getBoundingClientRect();
  if (sRect.top <= 40 && sRect.bottom >= window.innerHeight * 0.5) {
    if (e.key === 'ArrowLeft') scrollToFlagship(activeFlagship + 1);
    if (e.key === 'ArrowRight') scrollToFlagship(activeFlagship - 1);
  }
});

// Subtle 3D tilt & sheen inside wheel
if (!reduced) {
  $('.showcase-sticky').onpointermove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const wRect = $('.wheel').getBoundingClientRect();
    const mx = ((e.clientX - wRect.left) / Math.max(1, wRect.width)) * 100;
    const my = ((e.clientY - wRect.top) / Math.max(1, wRect.height)) * 100;
    $('.orbit-sheen').style.setProperty('--mx', `${mx}%`);
    $('.orbit-sheen').style.setProperty('--my', `${my}%`);
    if (window.gsap) {
      gsap.to('#stage', {
        rotationY: 16 * (e.clientX / innerWidth - 0.5),
        rotationX: 13 * (0.5 - e.clientY / innerHeight),
        duration: 0.45,
        overwrite: 'auto',
      });
    }
  };
  $('.showcase-sticky').onpointerleave = () => {
    if (window.gsap) gsap.to('#stage', { rotationY: 0, rotationX: 0, duration: 0.45 });
  };
}

// Close popover when clicking outside
$('.wheel').onclick = (e) => {
  if (!e.target.closest('.engraving') && !e.target.closest('#note-popover')) hideNotePopover();
};

// =========================================================
// Scroll Engine: 4-Product Switcher + Nav Spy + Mist + Film
// =========================================================
const headerEl = $('#site-header');
const video = $('video');
const screenEl = $('.screen');
const film = $('.film');
const navLinks = $$('.site-header nav a[data-nav]');
let manualPlay = reduced;
let rafPending = false;

$('#play').onclick = () => {
  manualPlay = true;
  if (video.paused) {
    if (video.currentTime > 9.8) video.currentTime = 0;
    video.play().catch(() => {});
  } else {
    video.pause();
  }
};
$('#mute-btn').onclick = () => {
  video.muted = !video.muted;
  $('#mute-btn').textContent = video.muted ? 'كتم الصوت' : 'الصوت مفعّل';
  $('#mute-btn').setAttribute('aria-pressed', String(video.muted));
};
video.onplay = () => ($('#play').textContent = 'إيقاف');
video.onpause = () => ($('#play').textContent = 'شغّل الفيلم');

// Interactive timeline scrubber on the film
const scrubVideo = (ratio) => {
  manualPlay = true;
  const r = Math.min(1, Math.max(0, ratio));
  if (video.readyState >= 1 && isFinite(video.duration)) {
    video.currentTime = r * video.duration;
  }
  $('.progressfilm').style.transform = `scaleX(${r})`;
  $('#film-scrub').setAttribute('aria-valuenow', String(Math.round(r * 100)));
};
$('#film-scrub').onclick = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio = 1 - (e.clientX - rect.left) / Math.max(1, rect.width);
  scrubVideo(ratio);
};
$('#film-scrub').onkeydown = (e) => {
  if (!isFinite(video.duration)) return;
  const cur = video.currentTime / video.duration;
  if (e.key === 'ArrowLeft') scrubVideo(cur + 0.08);
  if (e.key === 'ArrowRight') scrubVideo(cur - 0.08);
};

const clamp = (n) => Math.min(1, Math.max(0, n));

function updateScrollSpy() {
  const sections = ['showcase', 'shop-section', 'atlas', 'house'];
  let active = 'showcase';
  const y = window.innerHeight * 0.36;
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top <= y) active = id;
  });
  navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === active));
}

function onScrollFrame() {
  rafPending = false;
  const sRect = showcaseEl.getBoundingClientRect();
  const maxScroll = Math.max(1, showcaseEl.offsetHeight - window.innerHeight);

  headerEl.classList.toggle('scrolled', sRect.bottom <= 90);
  updateScrollSpy();

  if (!reduced && sRect.bottom > 0) {
    const progress = clamp(-sRect.top / maxScroll);
    $('#scroll-fill').style.width = `${25 + progress * 75}%`;
    $('#scroll-hint').classList.toggle('hidden', progress > 0.08);

    const idx = Math.min(3, Math.floor(progress * 4));
    if (sRect.top <= 40 && sRect.bottom >= window.innerHeight * 0.4 && idx !== activeFlagship) {
      applyFlagship(idx);
    }

    const sub = (progress * 4) % 1;
    const lidOpen = clamp((sub - 0.48) / 0.42);
    const capEl = $('#bottle > div:first-child');
    if (capEl) {
      capEl.style.transform = `translate3d(${lidOpen * 4}%,${-lidOpen * 11}%,0) rotate(${lidOpen * 8}deg)`;
    }
    $$('.mist-dot').forEach((dot, k) => {
      const spreadX = Math.sin(k * 11.7) * 90 * lidOpen;
      const riseY = -lidOpen * (46 + (k % 4) * 26);
      dot.style.opacity = Math.max(0, Math.sin(lidOpen * Math.PI)) * 0.85;
      dot.style.transform = `translate3d(${spreadX}px,${riseY}px,0) scale(${0.7 + (k % 3) * 0.4})`;
    });
  }

  const fRect = film.getBoundingClientRect();
  if (!reduced && fRect.top < window.innerHeight && fRect.bottom > 0) {
    const t = clamp(1 - fRect.top / window.innerHeight);
    screenEl.style.clipPath = `inset(${(1 - t) * 10}% ${(1 - t) * 18}% round ${(1 - t) * 26}px)`;
    const filmProgress = clamp(-fRect.top / Math.max(1, fRect.height - window.innerHeight));
    if (!manualPlay) {
      $('.progressfilm').style.transform = `scaleX(${filmProgress})`;
      $('#film-scrub').setAttribute('aria-valuenow', String(Math.round(filmProgress * 100)));
      if (video.readyState >= 1 && isFinite(video.duration)) {
        const sec = 1.6 + filmProgress * Math.max(0.2, video.duration - 1.8);
        if (Math.abs(video.currentTime - sec) > 0.05 && !video.seeking) video.currentTime = sec;
      }
    }
  } else if (fRect.bottom < 0 || fRect.top > window.innerHeight) {
    video.pause();
  }
}

const scheduleScroll = () => {
  if (!rafPending) {
    rafPending = true;
    requestAnimationFrame(onScrollFrame);
  }
};
video.ontimeupdate = () => {
  if (manualPlay && isFinite(video.duration) && video.duration > 0) {
    const r = video.currentTime / video.duration;
    $('.progressfilm').style.transform = `scaleX(${r})`;
    $('#film-scrub').setAttribute('aria-valuenow', String(Math.round(r * 100)));
  }
};
video.onseeked = scheduleScroll;
video.onloadedmetadata = scheduleScroll;
addEventListener('scroll', scheduleScroll, { passive: true });
addEventListener('resize', scheduleScroll);

// =========================================================
// Full Luxury EGP Storefront
// =========================================================
function getFilteredProducts() {
  const q = currentSearch.trim().toLowerCase();
  const list = products.filter((p) => {
    const matchCat =
      currentCategory === 'all' || p.cat === currentCategory || p.tags.includes(currentCategory);
    if (!matchCat) return false;
    if (!q) return true;
    const hay = `${p.ar} ${p.en} ${p.shortNotes} ${p.desc} ${p.notes.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  if (currentSort === 'price-asc') list.sort((a, b) => a.price100 - b.price100);
  else if (currentSort === 'price-desc') list.sort((a, b) => b.price100 - a.price100);
  return list;
}

function renderProducts() {
  const grid = $('#product-grid');
  const empty = $('#shop-empty');
  const countEl = $('#shop-count');
  const list = getFilteredProducts();

  countEl.textContent = `عرض ${arNum(list.length)} من ${arNum(products.length)} عطور متوفرة للشحن داخل مصر`;
  $('#search-clear').hidden = !currentSearch.length;

  if (!list.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  grid.innerHTML = list
    .map((p, idx) => {
      const size = cardSizes[p.id] || 100;
      const price = getPrice(p, size);
      const isFav = favs.includes(p.id);
      const media = p.flagship
        ? `<div class="card-media is-cutout" data-open="${p.id}">${bottleSvg(p, `grid-${p.id}-${idx}`)}</div>`
        : `<div class="card-media" data-open="${p.id}"><img src="${p.image}" alt="${esc(p.ar)}" loading="lazy" referrerpolicy="no-referrer"></div>`;

      return `<article class="product-card" data-id="${p.id}">
        <div style="position:relative">
          ${media}
          <button type="button" class="fav-toggle" data-fav="${p.id}" aria-pressed="${isFav}" aria-label="${isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-9.2-8.7C1 8.8 3.2 5 7 5c2.2 0 3.9 1.2 5 2.8C13.1 6.2 14.8 5 17 5c3.8 0 6 3.8 4.2 7.3C19 16.5 12 21 12 21Z"/></svg>
          </button>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span>${esc(CATEGORY_LABELS[p.cat] || 'عطر فاخر')}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(p.concentration)}</span>
          </div>
          <h3 class="card-title" data-open="${p.id}">${esc(p.ar)}</h3>
          <p class="card-notes">${esc(p.shortNotes)}</p>
          <div class="card-size-row">
            <div class="card-sizes" role="group" aria-label="اختر الحجم لعطر ${esc(p.ar)}">
              <button type="button" data-size-pick="${p.id}" data-size="50" aria-pressed="${size === 50}">٥٠ مل</button>
              <button type="button" data-size-pick="${p.id}" data-size="100" aria-pressed="${size === 100}">١٠٠ مل</button>
            </div>
            <span class="card-price num">${egp(price)}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-add" data-add="${p.id}">أضف للسلة</button>
            <button type="button" class="btn-detail" data-open="${p.id}">التفاصيل</button>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

$('#product-grid').onclick = (e) => {
  const favBtn = e.target.closest('[data-fav]');
  if (favBtn) {
    toggleFavorite(favBtn.dataset.fav);
    return;
  }
  const sizeBtn = e.target.closest('[data-size-pick]');
  if (sizeBtn) {
    cardSizes[sizeBtn.dataset.sizePick] = Number(sizeBtn.dataset.size);
    renderProducts();
    return;
  }
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    const id = addBtn.dataset.add;
    const card = addBtn.closest('.product-card');
    addToCart(id, cardSizes[id] || 100, 1, { sourceEl: card?.querySelector('.card-media') });
    addBtn.classList.add('added');
    addBtn.textContent = 'تمت الإضافة ✓';
    setTimeout(() => {
      addBtn.classList.remove('added');
      addBtn.textContent = 'أضف للسلة';
    }, 1050);
    return;
  }
  const openEl = e.target.closest('[data-open]');
  if (openEl) openProductModal(openEl.dataset.open);
};

$('#filter-tabs').onclick = (e) => {
  const btn = e.target.closest('button[data-cat]');
  if (!btn) return;
  currentCategory = btn.dataset.cat;
  $$('#filter-tabs button').forEach((b) => b.setAttribute('aria-selected', b === btn));
  renderProducts();
};
$('#shop-search').oninput = (e) => {
  currentSearch = e.target.value;
  renderProducts();
};
$('#search-clear').onclick = () => {
  currentSearch = '';
  $('#shop-search').value = '';
  renderProducts();
  $('#shop-search').focus();
};
$('#shop-sort').onchange = (e) => {
  currentSort = e.target.value;
  renderProducts();
};
$('#reset-filters').onclick = () => {
  currentCategory = 'all';
  currentSearch = '';
  currentSort = 'featured';
  $('#shop-search').value = '';
  $('#shop-sort').value = 'featured';
  $$('#filter-tabs button').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.cat === 'all')
  );
  renderProducts();
};

// =========================================================
// Product Quick-View Modal (PDP)
// =========================================================
const productModal = $('#product-modal');
let modalState = { id: null, size: 100, qty: 1 };

function renderProductModal() {
  const p = byId(modalState.id);
  if (!p) return;
  const price = getPrice(p, modalState.size);
  const isFav = favs.includes(p.id);
  const media = p.flagship
    ? `<div class="modal-media is-cutout">${bottleSvg(p, `modal-${p.id}`)}</div>`
    : `<div class="modal-media"><img src="${p.image}" alt="${esc(p.ar)}" referrerpolicy="no-referrer"></div>`;

  $('#modal-body').innerHTML = `
    ${media}
    <div class="modal-info">
      <p class="modal-meta">${esc(CATEGORY_LABELS[p.cat] || 'عطر فاخر')} · ${esc(p.concentration)}</p>
      <h3 id="modal-title">${esc(p.ar)}</h3>
      <p class="modal-desc">${esc(p.desc)}</p>
      <div class="scent-meters">${renderMeters(p.meters)}</div>
      <div class="modal-pyramid">
        <div><strong>المقدّمة:</strong> ${esc(p.notes[0])}</div>
        <div><strong>قلب العطر:</strong> ${esc(p.notes[1])}</div>
        <div><strong>القاعدة:</strong> ${esc(p.notes[2])}</div>
      </div>
      <div class="size-toggle" role="group" aria-label="اختر الحجم">
        <button type="button" data-modal-size="50" aria-pressed="${modalState.size === 50}">٥٠ مل</button>
        <button type="button" data-modal-size="100" aria-pressed="${modalState.size === 100}">١٠٠ مل</button>
      </div>
      <div class="modal-price-row">
        <span class="modal-price num">${egp(price * modalState.qty)}</span>
        <div class="qty-stepper" aria-label="الكمية">
          <button type="button" data-modal-qty="-1" aria-label="إنقاص الكمية">−</button>
          <span class="num">${arNum(modalState.qty)}</span>
          <button type="button" data-modal-qty="1" aria-label="زيادة الكمية">+</button>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="pill" data-modal-add>أضف إلى السلة</button>
        <button type="button" class="modal-buy-now" data-modal-buy>اشترِ الآن</button>
      </div>
      <button type="button" class="link-btn" style="align-self:flex-start" data-modal-fav>${isFav ? 'محفوظ في المفضلة ✓' : 'حفظ في المفضلة'}</button>
    </div>
  `;
}

function openProductModal(id) {
  modalState = { id, size: cardSizes[id] || 100, qty: 1 };
  renderProductModal();
  if (!productModal.open) productModal.showModal();
}

$('#close-product-modal').onclick = () => productModal.close();
productModal.onclick = (e) => {
  if (e.target === productModal) productModal.close();
  const sizeBtn = e.target.closest('[data-modal-size]');
  if (sizeBtn) {
    modalState.size = Number(sizeBtn.dataset.modalSize);
    renderProductModal();
    return;
  }
  const qtyBtn = e.target.closest('[data-modal-qty]');
  if (qtyBtn) {
    modalState.qty = Math.max(1, Math.min(20, modalState.qty + Number(qtyBtn.dataset.modalQty)));
    renderProductModal();
    return;
  }
  if (e.target.closest('[data-modal-add]')) {
    addToCart(modalState.id, modalState.size, modalState.qty);
    productModal.close();
    return;
  }
  if (e.target.closest('[data-modal-buy]')) {
    productModal.close();
    addToCart(modalState.id, modalState.size, modalState.qty, { goCheckout: true });
    return;
  }
  if (e.target.closest('[data-modal-fav]')) {
    toggleFavorite(modalState.id);
    renderProductModal();
  }
};

// =========================================================
// Visit & Consultation Booking Modal
// =========================================================
const visitModal = $('#visit-modal');

function renderVisitForm() {
  const defaultDate = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  $('#visit-content').innerHTML = `
    <h3 id="visit-title">احجز جولة أو استشارة عطرية</h3>
    <p>اختبر روائح الدار النادرة مع أحد خبراء العطور، سواء في مركز زوّار مسقط أو عبر جلسة استشارة مرئية للعملاء داخل مصر.</p>
    <form id="visit-form" class="checkout-section" novalidate>
      <label class="field">
        <span>نوع الجلسة</span>
        <select name="type">
          <option value="استشارة عطرية مرئية (عملاء مصر)">استشارة عطرية مرئية (عملاء مصر)</option>
          <option value="جولة مركز زوّار دار أمواج — مسقط">جولة مركز زوّار دار أمواج — مسقط</option>
        </select>
      </label>
      <label class="field">
        <span>الاسم بالكامل *</span>
        <input type="text" name="vname" required placeholder="مثال: سارة محمود علي">
      </label>
      <div class="field-row">
        <label class="field">
          <span>رقم الهاتف *</span>
          <input type="tel" name="vphone" required placeholder="01012345678">
        </label>
        <label class="field">
          <span>التاريخ المفضّل *</span>
          <input type="date" name="vdate" required value="${defaultDate}">
        </label>
      </div>
      <label class="field">
        <span>الفترة المفضّلة</span>
        <select name="vslot">
          <option>صباحاً (١٠:٠٠ – ١٢:٠٠)</option>
          <option>ظهراً (١:٠٠ – ٤:٠٠)</option>
          <option>مساءً (٥:٠٠ – ٨:٠٠)</option>
        </select>
      </label>
      <p class="field-error" id="visit-error" hidden></p>
      <button type="submit" class="drawer-cta">تأكيد الحجز المجاني</button>
    </form>
  `;
  $('#visit-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const vname = String(fd.get('vname') || '').trim();
    const vphone = String(fd.get('vphone') || '').trim();
    const vdate = String(fd.get('vdate') || '');
    const err = $('#visit-error');
    if (vname.length < 3 || vphone.length < 8 || !vdate) {
      err.textContent = 'يرجى استكمال الاسم ورقم الهاتف والتاريخ المطلوب.';
      err.hidden = false;
      return;
    }
    const booking = {
      code: `VST-${Math.floor(1000 + Math.random() * 9000)}`,
      type: String(fd.get('type')),
      name: vname,
      phone: vphone,
      date: vdate,
      slot: String(fd.get('vslot')),
    };
    visits.unshift(booking);
    saveVisits();
    $('#visit-content').innerHTML = `
      <div class="receipt-check" aria-hidden="true">✓</div>
      <h3 id="visit-title" style="text-align:center">تم تسجيل حجزك بنجاح</h3>
      <p class="receipt-code">رقم الحجز: #${esc(booking.code)}</p>
      <div class="summary-box">
        <div class="summary-row"><span>النوع</span><span>${esc(booking.type)}</span></div>
        <div class="summary-row"><span>الاسم</span><span>${esc(booking.name)}</span></div>
        <div class="summary-row"><span>التاريخ</span><span dir="ltr">${esc(booking.date)}</span></div>
        <div class="summary-row"><span>الفترة</span><span>${esc(booking.slot)}</span></div>
      </div>
      <button type="button" class="drawer-cta" id="close-visit-done">تم، العودة للموقع</button>
    `;
    $('#close-visit-done').onclick = () => visitModal.close();
    showToast(`تم تأكيد حجز الاستشارة #${booking.code}`);
  };
}

const openVisitModal = () => {
  renderVisitForm();
  if (!visitModal.open) visitModal.showModal();
};
$('#open-visit').onclick = openVisitModal;
$('#footer-visit-btn').onclick = openVisitModal;
$('#close-visit-modal').onclick = () => visitModal.close();
visitModal.onclick = (e) => {
  if (e.target === visitModal) visitModal.close();
};

// =========================================================
// Unified Slide-Over Drawer: Cart / Favorites / Orders / Checkout
// =========================================================
const drawerEl = $('#drawer');

function openDrawerUI() {
  renderDrawer();
  if (!drawerEl.open) drawerEl.showModal();
  if (!reduced && window.gsap) {
    gsap.fromTo(drawerEl, { xPercent: -100 }, { xPercent: 0, duration: 0.34, ease: 'power3.out' });
  }
}

$('#open-cart').onclick = () => {
  drawerMode = 'tabs';
  drawerTab = 'cart';
  openDrawerUI();
};
$('#close-drawer').onclick = () => drawerEl.close();
drawerEl.onclick = (e) => {
  if (e.target === drawerEl) drawerEl.close();
};

$('#drawer-tabs').onclick = (e) => {
  const btn = e.target.closest('button[data-tab]');
  if (!btn) return;
  drawerTab = btn.dataset.tab;
  drawerMode = 'tabs';
  renderDrawer();
};

function renderCartView() {
  if (!cart.length) {
    return `<div class="drawer-empty">
      <p>سلة التسوق فارغة حالياً.</p>
      <button type="button" class="pill" data-go-shop>تصفّح المتجر</button>
    </div>`;
  }
  const { subtotal, discount, shipping, total } = getTotals();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - Math.max(0, subtotal - discount));
  const pct = Math.min(100, (Math.max(0, subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100);

  const itemsHtml = cart
    .map((item, idx) => {
      const p = byId(item.id);
      if (!p) return '';
      const unit = getPrice(p, item.size);
      return `<div class="drawer-item">
        ${productThumb(p, `cart-${item.id}-${idx}`)}
        <div>
          <h4>${esc(p.ar)}</h4>
          <p class="drawer-item-meta">${arNum(item.size)} مل · ${egp(unit)}</p>
          <div class="drawer-item-foot">
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${p.id}" data-size="${item.size}" aria-label="إنقاص">−</button>
              <span class="num">${arNum(item.qty)}</span>
              <button type="button" data-cart-inc="${p.id}" data-size="${item.size}" aria-label="زيادة">+</button>
            </div>
            <button type="button" class="drawer-remove" data-cart-del="${p.id}" data-size="${item.size}">إزالة</button>
          </div>
        </div>
      </div>`;
    })
    .join('');

  return `
    <div class="shipping-progress">
      ${
        remaining > 0
          ? `أضف بقيمة <strong class="num">${egp(remaining)}</strong> للحصول على شحن مجاني داخل مصر.`
          : `<strong>طلبك مؤهل للشحن المجاني داخل مصر.</strong>`
      }
      <div class="shipping-bar"><span style="width:${pct}%"></span></div>
    </div>
    <div>${itemsHtml}</div>
    <div class="promo-row">
      <input type="text" id="promo-input" placeholder="أدخل كود الخصم" value="${appliedPromo ? esc(appliedPromo.code) : ''}">
      <button type="button" id="apply-promo">تطبيق</button>
    </div>
    <p class="promo-note ${appliedPromo ? 'success' : ''}" id="promo-note">
      ${
        appliedPromo
          ? `تم تطبيق خصم ${arNum(appliedPromo.rate * 100)}٪ بكود ${esc(appliedPromo.code)}. <button type="button" class="promo-quick-btn" id="remove-promo">إزالة</button>`
          : `كود خصم ١٠٪ متاح: <button type="button" class="promo-quick-btn" id="quick-promo">تطبيق OMAN10</button>`
      }
    </p>
    <div class="summary-box">
      <div class="summary-row"><span>المجموع الفرعي</span><span>${egp(subtotal)}</span></div>
      ${discount > 0 ? `<div class="summary-row"><span>الخصم</span><span>− ${egp(discount)}</span></div>` : ''}
      <div class="summary-row"><span>الشحن داخل مصر</span><span>${shipping === 0 ? 'مجاني' : egp(shipping)}</span></div>
      <div class="summary-row total"><span>الإجمالي</span><span>${egp(total)}</span></div>
    </div>
    <button type="button" class="drawer-cta" id="go-checkout">متابعة إتمام الطلب</button>
  `;
}

function renderFavoritesView() {
  const list = favs.map((id) => byId(id)).filter(Boolean);
  if (!list.length) {
    return `<div class="drawer-empty">
      <p>لم تحفظ أي عطر في المفضلة بعد.</p>
      <button type="button" class="pill" data-go-shop>استكشف العطور</button>
    </div>`;
  }
  return list
    .map(
      (p, idx) => `<div class="drawer-item">
        ${productThumb(p, `fav-${p.id}-${idx}`)}
        <div>
          <h4>${esc(p.ar)}</h4>
          <p class="drawer-item-meta">${esc(p.concentration)} · ${egp(p.price100)}</p>
          <div class="drawer-item-foot">
            <button type="button" class="pill" style="padding:.35rem .9rem;font-size:.82rem" data-fav-add="${p.id}">أضف للسلة</button>
            <button type="button" class="drawer-remove" data-fav-del="${p.id}">إزالة</button>
          </div>
        </div>
      </div>`
    )
    .join('');
}

function renderOrdersView() {
  if (!orders.length) {
    return `<div class="drawer-empty">
      <p>لا توجد طلبات مسجّلة حتى الآن.</p>
      <button type="button" class="pill" data-go-shop>ابدأ التسوّق</button>
    </div>`;
  }
  return orders
    .map(
      (o) => `<article class="order-card">
        <div class="order-card-head">
          <strong>طلب #${esc(o.code)}</strong>
          <span>${esc(o.date)}</span>
        </div>
        <div>الحالة: تم تأكيد الطلب — جاري التجهيز</div>
        <div>طريقة الدفع: ${esc(PAYMENT_LABELS[o.payment] || o.payment)}</div>
        ${o.fawryCode ? `<div>كود فوري: <strong>${esc(o.fawryCode)}</strong></div>` : ''}
        <div>العنوان: ${esc(o.governorate)} — ${esc(o.address)}</div>
        <div>المنتجات: ${o.items.map((it) => `${esc(it.name)} (${arNum(it.size)} مل × ${arNum(it.qty)})`).join('، ')}</div>
        <div class="order-card-head" style="border-top:1px solid var(--hairline);padding-top:0.4rem;margin-top:0.2rem">
          <span>الإجمالي</span><strong>${egp(o.total)}</strong>
        </div>
      </article>`
    )
    .join('');
}

function renderPaymentDetails(method) {
  if (method === 'instapay') {
    return `<div class="pay-details">
      <p>حوّل قيمة الطلب عبر تطبيق إنستاباي إلى العنوان التالي ثم أدخل اسم المرسل أو رقم العملية:</p>
      <div class="copy-row">
        <span dir="ltr">amouage.eg@instapay</span>
        <button type="button" data-copy="amouage.eg@instapay">نسخ</button>
      </div>
      <label class="field"><span>اسم الحساب / الرقم المرجعي (اختياري)</span><input type="text" name="payRef" placeholder="مثال: ahmed@instapay"></label>
    </div>`;
  }
  if (method === 'wallet') {
    return `<div class="pay-details">
      <p>حوّل قيمة الطلب إلى محفظة فودافون كاش (أو أورنج / اتصالات / وي باي) على الرقم التالي:</p>
      <div class="copy-row">
        <span dir="ltr">010 2458 9910</span>
        <button type="button" data-copy="01024589910">نسخ</button>
      </div>
      <label class="field"><span>رقم المحفظة المحوّل منها</span><input type="tel" name="payRef" placeholder="010xxxxxxxx"></label>
    </div>`;
  }
  if (method === 'fawry') {
    return `<div class="pay-details">
      <p>سيتم إصدار كود دفع <strong>فوري باي</strong> فور تأكيد الطلب، وصلاحيته ٤٨ ساعة للدفع من أي منفذ فوري أو من التطبيق.</p>
    </div>`;
  }
  if (method === 'card') {
    return `<div class="pay-details">
      <label class="field"><span>اسم صاحب البطاقة</span><input type="text" name="cardName" placeholder="كما يظهر على البطاقة"></label>
      <label class="field"><span>رقم البطاقة (نموذج تجريبي)</span><input type="text" name="cardNumber" id="card-number-input" inputmode="numeric" maxlength="19" placeholder="XXXX XXXX XXXX XXXX"></label>
      <div class="field-row">
        <label class="field"><span>تاريخ الانتهاء</span><input type="text" name="cardExp" id="card-exp-input" placeholder="MM/YY" maxlength="5"></label>
        <label class="field"><span>رمز الأمان CVV</span><input type="text" name="cardCvv" inputmode="numeric" placeholder="123" maxlength="4"></label>
      </div>
      <small style="color:var(--muted)">معاينة محلية تجريبية — لا يتم خصم أي مبلغ فعلي.</small>
    </div>`;
  }
  return `<div class="pay-details"><p>ادفع نقداً أو ببطاقة بنكية عند استلام الطلب من المندوب داخل جميع محافظات مصر دون أي رسوم إضافية.</p></div>`;
}

function renderCheckoutView() {
  const { subtotal, discount, shipping, total } = getTotals();
  return `
    <button type="button" class="checkout-back" id="back-to-cart">→ العودة إلى السلة</button>
    <form id="checkout-form" class="checkout-section" novalidate>
      <h3>بيانات التوصيل</h3>
      <label class="field">
        <span>الاسم بالكامل *</span>
        <input type="text" name="name" required placeholder="مثال: أحمد محمد حسن">
      </label>
      <div class="field-row">
        <label class="field">
          <span>رقم الهاتف المصري *</span>
          <input type="tel" name="phone" required inputmode="tel" placeholder="01012345678">
        </label>
        <label class="field">
          <span>المحافظة *</span>
          <select name="governorate" required>
            ${GOVERNORATES.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}
          </select>
        </label>
      </div>
      <label class="field">
        <span>العنوان بالتفصيل *</span>
        <input type="text" name="address" required placeholder="الشارع، رقم المبنى، الشقة، علامة مميزة">
      </label>
      <label class="field">
        <span>ملاحظات التوصيل (اختياري)</span>
        <textarea name="notes" placeholder="أفضل وقت للتواصل أو تعليمات للمندوب"></textarea>
      </label>

      <h3>طريقة الدفع المحلية</h3>
      <div class="payment-options">
        ${Object.entries(PAYMENT_LABELS)
          .map(
            ([val, label]) => `<label class="pay-option">
              <input type="radio" name="payment" value="${val}" ${selectedPayment === val ? 'checked' : ''}>
              <span>
                <strong>${esc(label)}</strong>
                <small>${
                  val === 'cod'
                    ? 'ادفع عند الاستلام بدون رسوم إضافية'
                    : val === 'instapay'
                    ? 'تحويل فوري بدون رسوم عبر إنستاباي'
                    : val === 'wallet'
                    ? 'فودافون كاش · أورنج · اتصالات · وي باي'
                    : val === 'fawry'
                    ? 'كود مرجعي فوري صالح لمدة ٤٨ ساعة'
                    : 'دفع إلكتروني بالبطاقات المحلية والدولية'
                }</small>
              </span>
            </label>`
          )
          .join('')}
      </div>
      <div id="payment-details-wrap">${renderPaymentDetails(selectedPayment)}</div>

      <p class="field-error" id="checkout-error" hidden></p>

      <div class="summary-box">
        <div class="summary-row"><span>المجموع الفرعي (${arNum(cartCountTotal())} منتج)</span><span>${egp(subtotal)}</span></div>
        ${discount > 0 ? `<div class="summary-row"><span>الخصم</span><span>− ${egp(discount)}</span></div>` : ''}
        <div class="summary-row"><span>الشحن داخل مصر</span><span>${shipping === 0 ? 'مجاني' : egp(shipping)}</span></div>
        <div class="summary-row total"><span>الإجمالي المطلوب</span><span>${egp(total)}</span></div>
      </div>

      <button type="submit" class="drawer-cta">تأكيد الطلب — ${egp(total)}</button>
    </form>
  `;
}

function renderReceiptView() {
  if (!lastOrder) return '';
  return `<div class="receipt-card">
    <div class="receipt-check" aria-hidden="true">✓</div>
    <h3>تم تأكيد طلبك بنجاح</h3>
    <p class="receipt-code">رقم الطلب: #${esc(lastOrder.code)} · ${esc(lastOrder.date)}</p>
    <div class="copy-row">
      <span>رقم الطلب</span>
      <button type="button" data-copy="${esc(lastOrder.code)}">نسخ الرقم</button>
    </div>
    ${
      lastOrder.fawryCode
        ? `<div class="fawry-box">
            <span>كود الدفع عبر فوري باي (صالح ٤٨ ساعة)</span>
            <strong>${esc(lastOrder.fawryCode)}</strong>
            <button type="button" class="link-btn" style="margin:auto" data-copy="${esc(lastOrder.fawryCode)}">نسخ كود فوري</button>
          </div>`
        : ''
    }
    <div class="summary-box">
      <div class="summary-row"><span>المستلم</span><span>${esc(lastOrder.name)}</span></div>
      <div class="summary-row"><span>الهاتف</span><span dir="ltr">${esc(lastOrder.phone)}</span></div>
      <div class="summary-row"><span>المحافظة</span><span>${esc(lastOrder.governorate)}</span></div>
      <div class="summary-row"><span>طريقة الدفع</span><span>${esc(PAYMENT_LABELS[lastOrder.payment])}</span></div>
      <div class="summary-row total"><span>الإجمالي</span><span>${egp(lastOrder.total)}</span></div>
    </div>
    <p style="font-size:.86rem;color:var(--muted);text-align:center">تم حفظ نسخة من هذا الطلب في قسم «طلباتي» داخل السلة.</p>
    <button type="button" class="drawer-cta" id="receipt-to-orders">عرض طلباتي</button>
    <button type="button" class="pill" style="width:100%" data-go-shop>مواصلة التسوّق</button>
  </div>`;
}

function renderDrawer() {
  const tabsEl = $('#drawer-tabs');
  const titleEl = $('#drawer-title');
  const contentEl = $('#drawer-content');

  tabsEl.hidden = drawerMode !== 'tabs';
  $$('#drawer-tabs button').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.tab === drawerTab)
  );

  if (drawerMode === 'checkout') {
    titleEl.textContent = 'إتمام الطلب';
    contentEl.innerHTML = renderCheckoutView();
    bindCheckoutForm();
  } else if (drawerMode === 'receipt') {
    titleEl.textContent = 'تأكيد الطلب';
    contentEl.innerHTML = renderReceiptView();
  } else {
    titleEl.textContent =
      drawerTab === 'cart' ? 'سلة التسوق' : drawerTab === 'favorites' ? 'المفضلة' : 'طلباتي';
    contentEl.innerHTML =
      drawerTab === 'cart'
        ? renderCartView()
        : drawerTab === 'favorites'
        ? renderFavoritesView()
        : renderOrdersView();
  }
}

function bindCardFormatting() {
  const numInput = $('#card-number-input');
  if (numInput) {
    numInput.oninput = () => {
      const digits = numInput.value.replace(/\D/g, '').slice(0, 16);
      numInput.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    };
  }
  const expInput = $('#card-exp-input');
  if (expInput) {
    expInput.oninput = () => {
      const digits = expInput.value.replace(/\D/g, '').slice(0, 4);
      expInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    };
  }
}

function bindCheckoutForm() {
  const form = $('#checkout-form');
  if (!form) return;
  bindCardFormatting();

  form.onchange = (e) => {
    if (e.target.name === 'payment') {
      selectedPayment = e.target.value;
      $('#payment-details-wrap').innerHTML = renderPaymentDetails(selectedPayment);
      bindCardFormatting();
    }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const errEl = $('#checkout-error');
    $$('#checkout-form input.invalid').forEach((el) => el.classList.remove('invalid'));
    const fd = new FormData(form);
    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const addressInput = form.querySelector('[name="address"]');

    const name = String(fd.get('name') || '').trim();
    const phone = String(fd.get('phone') || '').replace(/\s+/g, '');
    const governorate = String(fd.get('governorate') || 'القاهرة');
    const address = String(fd.get('address') || '').trim();
    const notes = String(fd.get('notes') || '').trim();
    const payment = String(fd.get('payment') || 'cod');

    if (name.length < 3) {
      nameInput.classList.add('invalid');
      nameInput.focus();
      errEl.textContent = 'يرجى إدخال الاسم بالكامل بشكل صحيح.';
      errEl.hidden = false;
      return;
    }
    if (!/^01[0125]\d{8}$/.test(phone)) {
      phoneInput.classList.add('invalid');
      phoneInput.focus();
      errEl.textContent = 'يرجى إدخال رقم هاتف مصري صحيح مكوّن من ١١ رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015).';
      errEl.hidden = false;
      return;
    }
    if (address.length < 6) {
      addressInput.classList.add('invalid');
      addressInput.focus();
      errEl.textContent = 'يرجى كتابة العنوان بالتفصيل لضمان سهولة التوصيل.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;

    const { total } = getTotals();
    const code = `AM-${Math.floor(1000 + Math.random() * 9000)}`;
    const fawryCode =
      payment === 'fawry' ? `984${Math.floor(1000000 + Math.random() * 8999999)}` : null;

    const order = {
      code,
      date: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      name,
      phone,
      governorate,
      address,
      notes,
      payment,
      fawryCode,
      total,
      items: cart.map((item) => {
        const p = byId(item.id);
        return {
          id: item.id,
          name: p ? p.ar : item.id,
          size: item.size,
          qty: item.qty,
        };
      }),
    };

    orders.unshift(order);
    saveOrders();
    lastOrder = order;
    cart = [];
    appliedPromo = null;
    saveCart();
    updateHeaderCounts();
    drawerMode = 'receipt';
    renderDrawer();
    showToast(`تم تأكيد الطلب #${code}`);
  };
}

$('#drawer-content').onclick = (e) => {
  if (e.target.closest('[data-go-shop]')) {
    drawerEl.close();
    $('#shop-section').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const inc = e.target.closest('[data-cart-inc]');
  if (inc) {
    updateCartQty(inc.dataset.cartInc, inc.dataset.size, 1);
    return;
  }
  const dec = e.target.closest('[data-cart-dec]');
  if (dec) {
    updateCartQty(dec.dataset.cartDec, dec.dataset.size, -1);
    return;
  }
  const del = e.target.closest('[data-cart-del]');
  if (del) {
    removeCartItem(del.dataset.cartDel, del.dataset.size);
    return;
  }
  if (e.target.closest('#quick-promo')) {
    appliedPromo = { code: 'OMAN10', rate: 0.1 };
    renderDrawer();
    showToast('تم تطبيق خصم ١٠٪ بكود OMAN10');
    return;
  }
  if (e.target.closest('#remove-promo')) {
    appliedPromo = null;
    renderDrawer();
    showToast('تمت إزالة كود الخصم');
    return;
  }
  if (e.target.closest('#apply-promo')) {
    const val = ($('#promo-input')?.value || '').trim().toUpperCase();
    const note = $('#promo-note');
    if (PROMO_CODES[val]) {
      appliedPromo = { code: val, rate: PROMO_CODES[val] };
      renderDrawer();
      showToast(`تم تطبيق خصم ${arNum(PROMO_CODES[val] * 100)}٪`);
    } else {
      appliedPromo = null;
      if (note) {
        note.innerHTML = 'كود الخصم غير صالح. <button type="button" class="promo-quick-btn" id="quick-promo">تطبيق OMAN10</button>';
        note.className = 'promo-note error';
      }
    }
    return;
  }
  if (e.target.closest('#go-checkout')) {
    drawerMode = 'checkout';
    renderDrawer();
    return;
  }
  if (e.target.closest('#back-to-cart')) {
    drawerMode = 'tabs';
    drawerTab = 'cart';
    renderDrawer();
    return;
  }
  if (e.target.closest('#receipt-to-orders')) {
    drawerMode = 'tabs';
    drawerTab = 'orders';
    renderDrawer();
    return;
  }
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) {
    const text = copyBtn.dataset.copy;
    copyText(text).then(() => showToast(`تم النسخ: ${text}`));
    return;
  }
  const favAdd = e.target.closest('[data-fav-add]');
  if (favAdd) {
    addToCart(favAdd.dataset.favAdd, 100, 1);
    return;
  }
  const favDel = e.target.closest('[data-fav-del]');
  if (favDel) toggleFavorite(favDel.dataset.favDel);
};

// =========================================================
// Visitors Centre Gallery
// =========================================================
const historyText = [
  'في مسقط تُعرَض عطور الدار حول طاولة طويلة تتوسّط القاعة.',
  'من أرشيف الدار، زجاجات تحكي تحوّل شكل العطر العُماني عبر العقود.',
  'يروي مركز الزوّار قصة الدار منذ بداياتها في سلطنة عُمان.',
  'تتجاور في المعرض تجارب الدار ومقتنياتها التاريخية النادرة.',
];
$('.legend').textContent = historyText[0];
$$('.gallery button').forEach((b, k) => {
  const reveal = () => {
    $$('.gallery button').forEach((el) => el.setAttribute('aria-pressed', el === b));
    $('.legend').textContent = historyText[k];
    if (!reduced && window.gsap) {
      gsap.fromTo('.legend', { y: 6, opacity: 0 }, { opacity: 1, y: 0, duration: 0.4, overwrite: true });
    }
  };
  b.onclick = reveal;
  b.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') reveal();
  };
});

// =========================================================
// Interactive Fragrance Finder Book (#atlas)
// =========================================================
const questions = [
  ['المقدّمة', 'أوّل ما يلفتك', 'أوّل النفحات التي تظهر مع رذاذ العطر.', [[0, 'لُبان دافئ', [0, 3]], [3, 'ليمون منعش', [1]], [6, 'إكليل الجبل', [2]]]],
  ['قلب العطر', 'ما الذي تحبّه بعد ذلك؟', 'بعد أن تهدأ البداية، يظهر طابع العطر.', [[1, 'زعفران', [0, 1]], [7, 'ياسمين', [0, 2]], [10, 'نجيل الهند', [3]], [4, 'باتشولي', [1]]]],
  ['الأثر', 'ماذا تريده أن يبقى؟', 'النفحات الأعمق التي تستقرّ على البشرة.', [[2, 'خشب الصندل', [0, 2]], [5, 'كهرمان', [1]], [11, 'فانيلا', [0, 1, 3]], [8, 'باتشولي', [2]]]],
];
let prefs = [];
const book = $('#leaves');

function writeLeaf(reverse = false, first = false) {
  const index = prefs.length;
  const previous = book.querySelector('.folio')?.cloneNode(true);
  let left = '';
  let right = '';
  const q = questions[index];

  if (q) {
    const [stage, title, text, opts] = q;
    left = `<small>دار أمواج</small><img src="note${opts[0][0]}.jpg" alt="" referrerpolicy="no-referrer"><strong>${stage}</strong><p>${text}</p>`;
    right = `<h3>${title}</h3><div class="answers">${opts
      .map(([id, n], k) => `<button type="button" data-id="${k}"><img src="note${id}.jpg" alt="" referrerpolicy="no-referrer">${n}</button>`)
      .join('')}</div>`;
  } else {
    const scores = flagshipProducts.map((_, i) =>
      prefs.reduce((score, c) => score + (c[2].includes(i) ? 1 : 0), 0)
    );
    const winner = scores.indexOf(Math.max(...scores));
    const p = flagshipProducts[winner];
    const matches = prefs.filter((c) => c[2].includes(winner)).map((n) => n[1]);
    left = `<small>${esc(p.concentration)}</small>${bottleSvg(p, 'atlas-match')}<strong>${esc(p.ar)}</strong>`;
    right = `<h3>أقرب عطر لذوقك</h3>
      <p>وجدنا في <strong>${esc(p.ar)}</strong> نفحاتك المفضّلة: ${matches.join('، ')}.</p>
      <p class="num" style="font-weight:700;color:var(--tone)">${egp(p.price100)} · ١٠٠ مل</p>
      <div class="atlas-result-actions">
        <button type="button" class="pill" id="atlas-add">أضف للسلة</button>
        <button type="button" class="link-btn" id="atlas-view">تفاصيل الطبقات</button>
        <button type="button" class="link-btn" id="atlas-retry">إعادة الاختبار</button>
      </div>`;
  }

  book.innerHTML = `<div class="folio">${right}</div><div class="folio art">${left}</div>`;
  $$('.answers button').forEach((btn, k) => {
    const preview = () => {
      const img = $('.art img');
      if (img) img.src = `note${q[3][k][0]}.jpg`;
    };
    btn.onfocus = preview;
    btn.onmouseenter = preview;
    btn.onclick = () => {
      prefs.push(q[3][k]);
      writeLeaf();
    };
  });

  if (!q) {
    const winnerName = $('.folio.art strong').textContent;
    const winnerIdx = flagshipProducts.findIndex((p) => p.ar === winnerName);
    const winnerProduct = flagshipProducts[winnerIdx];
    $('#atlas-add').onclick = () => {
      if (winnerProduct) addToCart(winnerProduct.id, 100, 1, { sourceEl: $('.folio.art .product') });
    };
    $('#atlas-view').onclick = () => {
      if (winnerIdx >= 0) applyFlagship(winnerIdx);
      $('#layers').scrollIntoView({ behavior: 'smooth' });
    };
    $('#atlas-retry').onclick = () => {
      prefs = [];
      writeLeaf(true);
    };
  }

  $('#back').disabled = !index;
  $('#clear').disabled = !index;
  $('.bookmarks span').textContent = index === 3 ? 'النتيجة' : `${arNum(index + 1)} / ٣`;

  if (!first && !reduced && previous && window.gsap) {
    previous.classList.add('turn');
    previous.setAttribute('inert', '');
    previous.setAttribute('aria-hidden', 'true');
    book.append(previous);
    gsap.to(previous, {
      rotationY: reverse ? 130 : -130,
      duration: 0.7,
      ease: 'power2.inOut',
      onComplete: () => previous.remove(),
    });
    gsap.fromTo('.folio.art', { opacity: 0.72 }, { opacity: 1, duration: 0.48 });
  }
}

$('#back').onclick = () => {
  prefs.pop();
  writeLeaf(true);
};
$('#clear').onclick = () => {
  prefs = [];
  writeLeaf(true);
};

// =========================================================
// Initial Boot
// =========================================================
updateHeaderCounts();
applyFlagship(0, true);
renderProducts();
writeLeaf(false, true);
onScrollFrame();
if (!reduced && window.gsap) {
  gsap.from('.orbit,.ornament-ring,.lace', {
    rotation: -24,
    scale: 0.78,
    opacity: 0,
    duration: 1.1,
    stagger: 0.05,
    ease: 'expo.out',
    clearProps: 'transform,opacity',
  });
}
