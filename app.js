'use strict';

const PHONE = '919960271709';
const WHATSAPP_BASE = 'https://wa.me/' + PHONE + '?text=';

const products = [
  {
    id: 'cottonseed',
    name: 'Cottonseed Cake',
    marathi: 'कपाशी पेंड',
    type: 'Cattle feed',
    image: 'assets/cottonseed-cake.webp',
    desc: 'A common cattle feed ingredient for dairy and livestock requirements.'
  },
  {
    id: 'bran',
    name: 'Wheat Bran',
    marathi: 'गहू भुसा',
    type: 'Cattle feed',
    image: 'assets/wheat-bran.webp',
    desc: 'Popular bran-based feed option for regular animal feeding support.'
  },
  {
    id: 'cattlefeed',
    name: 'Mixed Cattle Feed',
    marathi: 'पशुखाद्य',
    type: 'Cattle feed',
    image: 'assets/cattle-feed.webp',
    desc: 'Mixed animal feed commonly used for cattle and farm livestock.'
  },
  {
    id: 'wheat',
    name: 'Wheat',
    marathi: 'गहू',
    type: 'Food grains',
    image: 'assets/wheat-real.webp',
    desc: 'Daily-use grain for household, retail and wholesale requirements.'
  },
  {
    id: 'rice',
    name: 'Rice',
    marathi: 'तांदूळ',
    type: 'Food grains',
    image: 'assets/rice-real.webp',
    desc: 'Food grain suitable for regular household and shop purchases.'
  },
  {
    id: 'chickpeas',
    name: 'Chickpeas',
    marathi: 'हरभरा',
    type: 'Food grains',
    image: 'assets/chickpeas-real.webp',
    desc: 'A staple grain item used for daily food and dry grain requirements.'
  },
  {
    id: 'fodder',
    name: 'Chopped Fodder',
    marathi: 'कुटी / चारा',
    type: 'Fodder',
    image: 'assets/fodder-real.webp',
    desc: 'Fresh chopped fodder for animal feeding and farm support needs.'
  }
];

const categories = [
  { name: 'All products', sub: 'See all items', image: 'assets/wheat-real.webp' },
  { name: 'Cattle feed', sub: 'Feed & bran', image: 'assets/cattle-feed.webp' },
  { name: 'Food grains', sub: 'Daily essentials', image: 'assets/rice-real.webp' },
  { name: 'Fodder', sub: 'Farm supply', image: 'assets/fodder-real.webp' }
];

let selected = 'All products';
let basket = {};

try {
  basket = JSON.parse(localStorage.getItem('samarth-basket') || '{}') || {};
} catch (error) {
  basket = {};
}

basket = Object.fromEntries(products.filter(p => Number.isInteger(Number(basket[p.id])) && Number(basket[p.id]) > 0).map(p => [p.id, Math.min(999, Number(basket[p.id]))]));

const $ = (selector) => document.querySelector(selector);
const el = {
  categories: $('#categories'),
  search: $('#search'),
  productsGrid: $('#productsGrid'),
  count: $('#count'),
  reset: $('#reset'),
  basketDialog: $('#basket'),
  basketOpen: $('#cartOpen'),
  basketClose: $('#closeCart'),
  basketItems: $('#basketItems'),
  sendCart: $('#sendCart'),
  contactForm: $('#contactForm')
};

const whatsappUrl = (message) => WHATSAPP_BASE + encodeURIComponent(message);

document.querySelectorAll('.wa-link').forEach(link => {
  link.href = whatsappUrl('Hello Samarth Traders, I would like to enquire about your products.');
  link.target = '_blank';
  link.rel = 'noopener';
});

function saveBasket() {
  try {
    localStorage.setItem('samarth-basket', JSON.stringify(basket));
  } catch (error) {
    // no-op
  }
}

function totalCount() {
  return Object.values(basket).reduce((sum, qty) => sum + Number(qty || 0), 0);
}

function renderCategories() {
  const items = categories.map((category) => {
    const active = selected === category.name;
    return `
      <button class="cat-chip ${active ? 'active' : ''}" data-cat="${category.name}" aria-pressed="${active}">
        <span>
          <strong>${category.name}</strong>
          <small>${category.sub}</small>
        </span>
        <img src="${category.image}" alt="${category.name}">
      </button>
    `;
  }).join('');

  el.categories.innerHTML = items + `
    <a class="cat-chip link-only" href="#contact">
      <span>
        <strong>Bulk orders</strong>
        <small>Ask for a wholesale quote</small>
      </span>
      <img src="assets/bulk-supply.webp" alt="Samarth Traders bulk orders">
    </a>
  `;
}

function renderProducts() {
  const query = el.search.value.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchCategory = selected === 'All products' || product.type === selected;
    const matchQuery = !query || query.split(/\s+/).every(word => `${product.name} ${product.marathi} ${product.type}`.toLowerCase().includes(word));
    return matchCategory && matchQuery;
  });

  $('#searchStatus').textContent = query || selected !== 'All products' ? `${filtered.length} matching product${filtered.length === 1 ? '' : 's'}` : '';
  if (!filtered.length) {
    el.productsGrid.innerHTML = '<div class="empty-state">No matching products found. Try another search term.</div>';
    el.count.textContent = totalCount();
    return;
  }

  el.productsGrid.innerHTML = filtered.map((product) => {
    const inBasket = basket[product.id] ? `In enquiry list · ${basket[product.id]}` : 'Add to enquiry';
    return `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}">
        <div class="product-body">
          <span class="product-type">${product.type}</span>
          <h3 class="product-title">${product.name}</h3>
          <p class="product-sub" lang="mr">${product.marathi}</p>
          <p class="product-desc">${product.desc}</p>
          <span class="product-price">Ask for latest price</span>
          <button class="add-btn" data-add="${product.id}" aria-label="Add ${product.name} to enquiry list">
            <span>${inBasket}</span><span>＋</span>
          </button>
        </div>
      </article>
    `;
  }).join('');

  el.count.textContent = totalCount();
}

function updateBasket(id, change) {
  basket[id] = Math.max(0, Math.min(999, Number(basket[id] || 0) + change));
  if (!basket[id]) delete basket[id];
  saveBasket();
  renderProducts();
  renderBasket();
}

function renderBasket() {
  const selectedItems = products.filter((product) => basket[product.id] > 0);

  if (!selectedItems.length) {
    el.basketItems.innerHTML = '<div class="empty-state">Your enquiry list is empty. Add products to continue.</div>';
    el.sendCart.disabled = true;
    return;
  }

  el.basketItems.innerHTML = selectedItems.map((product) => `
    <div class="basket-row">
      <div>
        <strong>${product.name}</strong>
        <small>${product.marathi}</small>
      </div>
      <div class="qty-box">
        <button data-minus="${product.id}" aria-label="Decrease ${product.name}">−</button>
        <span>${basket[product.id]}</span>
        <button data-plus="${product.id}" aria-label="Increase ${product.name}">+</button>
      </div>
    </div>
  `).join('');

  el.sendCart.disabled = false;
}

function sendBasketToWhatsApp() {
  const lines = products
    .filter((product) => basket[product.id] > 0)
    .map((product) => `${product.name} (${product.marathi}) — ${basket[product.id]} item(s)`);

  if (!lines.length) return;

  const message = [
    'Hello Samarth Traders,',
    'Please share price and availability for:',
    ...lines
  ].join('\n');

  window.open(whatsappUrl(message), '_blank', 'noopener');
}

function handleContactSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    'Hello Samarth Traders,',
    `Name: ${data.get('name')}`,
    `Phone: ${data.get('phone')}`,
    `Enquiry type: ${data.get('type')}`,
    `${data.get('message')}`
  ].join('\n');

  window.open(whatsappUrl(message), '_blank', 'noopener');
}

el.categories.addEventListener('click', (event) => {
  const button = event.target.closest('[data-cat]');
  if (!button) return;
  selected = button.dataset.cat;
  el.search.value = '';
  renderCategories();
  renderProducts();
  $('#products').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

el.productsGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  updateBasket(button.dataset.add, 1);
});

el.search.addEventListener('input', () => {
  selected = 'All products';
  renderCategories();
  renderProducts();
});

$('#searchForm').addEventListener('submit', event => {
  event.preventDefault();
  selected = 'All products';
  renderCategories();
  renderProducts();
  el.search.blur();
  $('#products').scrollIntoView({behavior: 'smooth', block: 'start'});
});

el.reset.addEventListener('click', () => {
  selected = 'All products';
  el.search.value = '';
  renderCategories();
  renderProducts();
});

el.basketOpen.addEventListener('click', () => {
  renderBasket();
  el.basketDialog.showModal();
});

el.basketClose.addEventListener('click', () => el.basketDialog.close());

el.basketItems.addEventListener('click', (event) => {
  if (event.target.dataset.minus) updateBasket(event.target.dataset.minus, -1);
  if (event.target.dataset.plus) updateBasket(event.target.dataset.plus, 1);
});

el.sendCart.addEventListener('click', sendBasketToWhatsApp);
el.contactForm.addEventListener('submit', handleContactSubmit);

renderCategories();
renderProducts();
renderBasket();
