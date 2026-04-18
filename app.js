(function () {
  const app = {
    lang: localStorage.getItem('pinstyle-lang') || 'ru',
    user: JSON.parse(localStorage.getItem('pinstyle-user') || 'null'),
    favorites: JSON.parse(localStorage.getItem('pinstyle-favorites') || '[]'),
    cart: JSON.parse(localStorage.getItem('pinstyle-cart') || '[]')
  };

  const state = window.appState = app;
  const config = window.appConfig;
  const products = window.productsTable || [];
  const collections = window.homeCollections || [];

  function saveState() {
    localStorage.setItem('pinstyle-lang', state.lang);
    localStorage.setItem('pinstyle-user', JSON.stringify(state.user));
    localStorage.setItem('pinstyle-favorites', JSON.stringify(state.favorites));
    localStorage.setItem('pinstyle-cart', JSON.stringify(state.cart));
  }

  function t(node) {
    if (!node) return '';
    if (typeof node === 'string') return node;
    return node[state.lang] || node.ru || node.en || '';
  }

  function money(value) {
    return new Intl.NumberFormat(state.lang === 'ru' ? 'ru-RU' : 'en-US', {
      style: 'currency',
      currency: state.lang === 'ru' ? 'RUB' : 'USD',
      maximumFractionDigits: 0
    }).format(state.lang === 'ru' ? value : Math.round(value / 95));
  }

  function el(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qs(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function getProduct(id) {
    return products.find((item) => item.id === id);
  }

  function isFav(id) {
    return state.favorites.includes(id);
  }

  function setLang(lang) {
    state.lang = lang;
    saveState();
    renderAll();
  }

  function toggleFavorite(id) {
    state.favorites = isFav(id) ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
    saveState();
    renderAll();
  }

  function addToCart(id) {
    const existing = state.cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id, qty: 1 });
    }
    saveState();
    renderAll();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter((item) => item.id !== id);
    saveState();
    renderAll();
  }

  function setQty(id, delta) {
    const item = state.cart.find((entry) => entry.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter((entry) => entry.id !== id);
    saveState();
    renderAll();
  }

  function cartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function renderHeader(page) {
    const header = el('#app-header');
    if (!header) return;
    const nav = config.navigation;
    header.innerHTML = `
      <div class="header">
        <div class="container header-main">
          <a class="brand" href="index.html">
            <div class="brand-mark">P</div>
            <div>
              <div class="brand-title">${t(config.brand[state.lang === 'ru' ? 'ru' : 'en']) ? config.brand[state.lang].name : config.brand.ru.name}</div>
              <div class="brand-subtitle">${t(config.brand[state.lang].tagline)}</div>
            </div>
          </a>
          <nav class="nav">
            ${Object.entries(nav).map(([key, label]) => `<a class="nav-link ${page === key ? 'active' : ''}" href="${key === 'home' ? 'index.html' : key + '.html'}">${t(label)}</a>`).join('')}
          </nav>
          <div class="header-tools">
            <div class="lang-switch">
              <button class="lang-btn ${state.lang === 'ru' ? 'active' : ''}" data-lang="ru">RU</button>
              <button class="lang-btn ${state.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            </div>
            <a class="tool-btn" href="favorites.html">♡ <span>${state.favorites.length}</span></a>
            <a class="tool-btn" href="cart.html">👜 <span>${cartCount()}</span></a>
            <a class="account-chip" href="account.html">${state.user ? state.user.name : t(config.account.signIn)}</a>
          </div>
        </div>
      </div>
    `;
    qs('[data-lang]').forEach((btn) => btn.addEventListener('click', () => setLang(btn.dataset.lang)));
  }

  function renderFooter() {
    const footer = el('#app-footer');
    if (!footer) return;
    footer.innerHTML = `
      <div class="footer">
        <div class="container">
          <div class="footer-card">
            <div>
              <div class="brand-title">PinStyle</div>
              <div class="footer-text">${t(config.footer.text)}</div>
            </div>
            <div class="footer-links">
              <a href="catalog.html">${t(config.navigation.catalog)}</a>
              <a href="favorites.html">${t(config.navigation.favorites)}</a>
              <a href="about.html">${t(config.navigation.about)}</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function productCard(item) {
    return `
      <article class="product-card">
        <div class="product-top">
          <a href="product.html?id=${item.id}"><img class="product-image" src="${item.image}" alt="${t(item.title)}"></a>
          <button class="product-fav ${isFav(item.id) ? 'active' : ''}" data-fav="${item.id}">${isFav(item.id) ? '♥' : '♡'}</button>
        </div>
        <div class="product-body">
          <div class="product-kicker">${t(item.subtitle)}</div>
          <h3 class="product-title"><a href="product.html?id=${item.id}">${t(item.title)}</a></h3>
          <p class="product-desc">${t(item.description)}</p>
          <div class="price-row"><div class="price">${money(item.price)}</div><div class="old-price">${money(item.oldPrice)}</div></div>
          <div class="meta-row">
            <span class="meta-pill">${item.sizes.join(' • ')}</span>
            <span class="meta-pill">${item.colors[0]}</span>
          </div>
          <div class="product-actions">
            <button class="primary-btn" data-cart="${item.id}">${state.lang === 'ru' ? 'В корзину' : 'Add to cart'}</button>
            <a class="ghost-btn" href="product.html?id=${item.id}">${state.lang === 'ru' ? 'Открыть' : 'Open'}</a>
          </div>
        </div>
      </article>
    `;
  }

  function bindProductActions() {
    qs('[data-fav]').forEach((btn) => btn.addEventListener('click', () => toggleFavorite(btn.dataset.fav)));
    qs('[data-cart]').forEach((btn) => btn.addEventListener('click', () => addToCart(btn.dataset.cart)));
    qs('[data-remove]').forEach((btn) => btn.addEventListener('click', () => removeFromCart(btn.dataset.remove)));
    qs('[data-plus]').forEach((btn) => btn.addEventListener('click', () => setQty(btn.dataset.plus, 1)));
    qs('[data-minus]').forEach((btn) => btn.addEventListener('click', () => setQty(btn.dataset.minus, -1)));
    const authForm = el('#auth-form');
    if (authForm) {
      authForm.onsubmit = (event) => {
        event.preventDefault();
        const name = el('#auth-name').value.trim();
        const email = el('#auth-email').value.trim();
        if (!name || !email) return;
        state.user = { name, email };
        saveState();
        renderAll();
      };
    }
    const signOut = el('#sign-out');
    if (signOut) signOut.onclick = () => { state.user = null; saveState(); renderAll(); };
    const checkout = el('#checkout-btn');
    if (checkout) checkout.onclick = () => {
      if (!state.cart.length) return;
      const status = el('#checkout-status');
      state.cart = [];
      saveState();
      renderAll();
      if (status) status.textContent = state.lang === 'ru' ? 'Заказ оформлен. Подтверждение отправлено на почту.' : 'Order placed. Confirmation has been sent by email.';
    };
  }

  function renderHome() {
    const root = el('#page-root');
    if (!root) return;
    const first = collections[0], second = collections[1], third = collections[2];
    root.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-card">
            <div class="hero-content">
              <div class="badge">${t(config.home.badge)}</div>
              <h1 class="hero-title">${t(config.home.title)}</h1>
              <p class="hero-text">${t(config.home.text)}</p>
              <div class="btn-row">
                <a class="primary-btn" href="catalog.html">${t(config.home.primary)}</a>
                <a class="secondary-btn" href="new.html">${t(config.home.secondary)}</a>
              </div>
            </div>
          </div>
          <div class="side-stack">
            <section class="panel">
              <h2 class="panel-title">${t(config.home.sideTopTitle)}</h2>
              <ul class="panel-list">${config.home.sideTopItems[state.lang].map((item) => `<li>${item}</li>`).join('')}</ul>
            </section>
            <section class="panel">
              <h2 class="panel-title">${t(config.home.sideBottomTitle)}</h2>
              <ul class="panel-list">${config.home.sideBottomItems[state.lang].map((item) => `<li>${item}</li>`).join('')}</ul>
            </section>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title">${state.lang === 'ru' ? 'Подборки' : 'Edits'}</h2>
              <p class="section-text">${state.lang === 'ru' ? 'Готовые направления для быстрого старта' : 'Curated directions for a quick start'}</p>
            </div>
          </div>
          <div class="collections-grid">
            ${[first, second, third].map((item) => `
              <article class="collection-card">
                <a href="${item.link}"><img class="collection-image" src="${item.image}" alt="${t(item.title)}"></a>
                <div class="collection-body">
                  <h3 class="card-title">${t(item.title)}</h3>
                  <p class="card-text">${t(item.text)}</p>
                  <a class="ghost-btn" href="${item.link}">${state.lang === 'ru' ? 'Смотреть' : 'Open'}</a>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title">${state.lang === 'ru' ? 'Популярное сейчас' : 'Popular right now'}</h2>
              <p class="section-text">${t(config.home.featuresText)}</p>
            </div>
          </div>
          <div class="products-grid">
            ${products.slice(0, 4).map(productCard).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderCatalog(mode) {
    const root = el('#page-root');
    if (!root) return;
    const params = new URLSearchParams(location.search);
    const preset = params.get('category') || '';
    const onlyNew = mode === 'new';
    const title = onlyNew ? (state.lang === 'ru' ? 'Новинки' : 'New arrivals') : (state.lang === 'ru' ? 'Каталог' : 'Catalog');
    const text = onlyNew ? (state.lang === 'ru' ? 'Свежие поступления в мягкой нейтральной палитре.' : 'Fresh arrivals in a soft neutral palette.') : (state.lang === 'ru' ? 'Поиск по категориям, настроению и цене.' : 'Search by category, mood and price.');
    root.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="catalog-banner panel">
            <div class="banner-content">
              <h1 class="banner-title">${title}</h1>
              <p class="banner-text">${text}</p>
            </div>
          </div>
          <div class="filters">
            <input id="search-field" class="field" placeholder="${state.lang === 'ru' ? 'Поиск по названию или описанию' : 'Search by name or description'}">
            <select id="category-field" class="select">
              <option value="">${state.lang === 'ru' ? 'Все категории' : 'All categories'}</option>
              <option value="knitwear">${state.lang === 'ru' ? 'Трикотаж' : 'Knitwear'}</option>
              <option value="outerwear">${state.lang === 'ru' ? 'Верхняя одежда' : 'Outerwear'}</option>
              <option value="bags">${state.lang === 'ru' ? 'Сумки' : 'Bags'}</option>
              <option value="shoes">${state.lang === 'ru' ? 'Обувь' : 'Shoes'}</option>
              <option value="bottoms">${state.lang === 'ru' ? 'Брюки и деним' : 'Bottoms and denim'}</option>
              <option value="tops">${state.lang === 'ru' ? 'Топы' : 'Tops'}</option>
            </select>
            <select id="mood-field" class="select">
              <option value="">${state.lang === 'ru' ? 'Любое настроение' : 'Any mood'}</option>
              <option value="minimal">Minimal</option>
              <option value="soft">Soft</option>
              <option value="city">City</option>
              <option value="classic">Classic</option>
            </select>
            <select id="sort-field" class="select">
              <option value="default">${state.lang === 'ru' ? 'По умолчанию' : 'Default order'}</option>
              <option value="price-asc">${state.lang === 'ru' ? 'Сначала дешевле' : 'Price: low to high'}</option>
              <option value="price-desc">${state.lang === 'ru' ? 'Сначала дороже' : 'Price: high to low'}</option>
            </select>
          </div>
          <div id="catalog-grid" class="products-grid"></div>
        </div>
      </section>
    `;
    const searchField = el('#search-field');
    const categoryField = el('#category-field');
    const moodField = el('#mood-field');
    const sortField = el('#sort-field');
    categoryField.value = preset;
    function draw() {
      let list = [...products];
      if (onlyNew) list = list.slice(0, 4);
      const search = searchField.value.trim().toLowerCase();
      if (search) {
        list = list.filter((item) => `${t(item.title)} ${t(item.description)}`.toLowerCase().includes(search));
      }
      if (categoryField.value) list = list.filter((item) => item.category === categoryField.value);
      if (moodField.value) list = list.filter((item) => item.mood === moodField.value);
      if (sortField.value === 'price-asc') list.sort((a, b) => a.price - b.price);
      if (sortField.value === 'price-desc') list.sort((a, b) => b.price - a.price);
      el('#catalog-grid').innerHTML = list.length ? list.map(productCard).join('') : `<div class="empty-state panel">${state.lang === 'ru' ? 'По текущим фильтрам ничего не найдено.' : 'No items match the current filters.'}</div>`;
      bindProductActions();
    }
    [searchField, categoryField, moodField, sortField].forEach((field) => field.addEventListener('input', draw));
    [categoryField, moodField, sortField].forEach((field) => field.addEventListener('change', draw));
    draw();
  }

  function renderFavorites() {
    const root = el('#page-root');
    if (!root) return;
    const list = products.filter((item) => isFav(item.id));
    root.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="catalog-banner panel">
            <div class="banner-content">
              <h1 class="banner-title">${state.lang === 'ru' ? 'Избранное' : 'Saved items'}</h1>
              <p class="banner-text">${state.lang === 'ru' ? 'Вещи, к которым хочется вернуться позже.' : 'Pieces you want to keep close for later.'}</p>
            </div>
          </div>
          <div class="products-grid">
            ${list.length ? list.map(productCard).join('') : `<div class="empty-state panel">${state.lang === 'ru' ? 'Пока ничего не сохранено.' : 'Nothing saved yet.'}</div>`}
          </div>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    const root = el('#page-root');
    if (!root) return;
    root.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="about-banner panel">
            <div class="banner-content">
              <h1 class="banner-title">${t(config.about.title)}</h1>
              <p class="banner-text">${t(config.about.lead)}</p>
            </div>
          </div>
          <div class="summary-grid">
            <section class="summary-card">
              <h2 class="panel-title">${state.lang === 'ru' ? 'Философия' : 'Philosophy'}</h2>
              <p class="detail-text">${t(config.about.text)}</p>
            </section>
            <section class="summary-card">
              <h2 class="panel-title">${t(config.faq.title)}</h2>
              <div class="faq-grid">
                ${config.faq.items.map((item) => `
                  <article class="faq-item">
                    <h3 class="card-title">${t(item.q)}</h3>
                    <p class="card-text">${t(item.a)}</p>
                  </article>
                `).join('')}
              </div>
            </section>
          </div>
        </div>
      </section>
    `;
  }

  function renderAccount() {
    const root = el('#page-root');
    if (!root) return;
    const profile = state.user ? `
      <div class="account-grid">
        <section class="account-panel">
          <h2 class="account-title panel-title">${state.lang === 'ru' ? 'Ваш профиль' : 'Your account'}</h2>
          <div class="account-row"><span>${state.lang === 'ru' ? 'Имя' : 'Name'}</span><strong>${state.user.name}</strong></div>
          <div class="account-row"><span>Email</span><strong>${state.user.email}</strong></div>
          <div class="account-row"><span>${state.lang === 'ru' ? 'Избранное' : 'Saved'}</span><strong>${state.favorites.length}</strong></div>
          <div class="account-row"><span>${state.lang === 'ru' ? 'Корзина' : 'Cart'}</span><strong>${cartCount()}</strong></div>
          <div class="btn-row" style="margin-top:18px;">
            <button class="primary-btn" id="sign-out">${t(config.account.signOut)}</button>
            <a class="ghost-btn" href="favorites.html">${state.lang === 'ru' ? 'Открыть избранное' : 'Open saved list'}</a>
          </div>
        </section>
        <section class="account-panel">
          <h2 class="account-title panel-title">${state.lang === 'ru' ? 'Личный доступ' : 'Personal access'}</h2>
          <p class="detail-text">${t(config.account.text)}</p>
        </section>
      </div>
    ` : `
      <div class="account-grid">
        <section class="account-panel">
          <h2 class="account-title panel-title">${t(config.account.signIn)}</h2>
          <form id="auth-form" class="form-grid">
            <label class="label">${state.lang === 'ru' ? 'Имя' : 'Name'}<input id="auth-name" class="input" required></label>
            <label class="label">Email<input id="auth-email" class="input" type="email" required></label>
            <div class="btn-row"><button class="primary-btn" type="submit">${t(config.account.register)}</button></div>
            <div class="status">${state.lang === 'ru' ? 'Профиль создаётся мгновенно и сохраняется в этом браузере.' : 'The profile is created instantly and stays in this browser.'}</div>
          </form>
        </section>
        <section class="account-panel">
          <h2 class="account-title panel-title">${state.lang === 'ru' ? 'Что сохраняется' : 'What is saved'}</h2>
          <p class="detail-text">${t(config.account.text)}</p>
        </section>
      </div>
    `;
    root.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="account-banner panel">
            <div class="banner-content">
              <h1 class="banner-title">${t(config.account.title)}</h1>
              <p class="banner-text">${t(config.account.text)}</p>
            </div>
          </div>
          ${profile}
        </div>
      </section>
    `;
  }

  function renderCart() {
    const root = el('#page-root');
    if (!root) return;
    const lines = state.cart.map((entry) => {
      const item = getProduct(entry.id);
      return item ? { item, qty: entry.qty, sum: item.price * entry.qty } : null;
    }).filter(Boolean);
    const total = lines.reduce((sum, row) => sum + row.sum, 0);
    root.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="cart-banner panel">
            <div class="banner-content">
              <h1 class="banner-title">${state.lang === 'ru' ? 'Корзина' : 'Cart'}</h1>
              <p class="banner-text">${state.lang === 'ru' ? 'Проверьте выбранные позиции перед оформлением.' : 'Review the selected pieces before checkout.'}</p>
            </div>
          </div>
          <div class="summary-grid">
            <section class="summary-card">
              <h2 class="panel-title">${state.lang === 'ru' ? 'Состав заказа' : 'Your order'}</h2>
              ${lines.length ? lines.map((row) => `
                <div class="summary-line">
                  <div>
                    <strong>${t(row.item.title)}</strong>
                    <div class="footer-text">${row.qty} × ${money(row.item.price)}</div>
                  </div>
                  <div class="btn-row">
                    <button class="ghost-btn" data-minus="${row.item.id}">−</button>
                    <button class="ghost-btn" data-plus="${row.item.id}">+</button>
                    <button class="ghost-btn" data-remove="${row.item.id}">${state.lang === 'ru' ? 'Убрать' : 'Remove'}</button>
                  </div>
                </div>
              `).join('') : `<div class="empty-state">${state.lang === 'ru' ? 'Корзина пока пуста.' : 'Your cart is empty.'}</div>`}
            </section>
            <section class="checkout-card">
              <h2 class="panel-title">${state.lang === 'ru' ? 'Итого' : 'Summary'}</h2>
              <div class="summary-line"><span>${state.lang === 'ru' ? 'Количество' : 'Items'}</span><strong>${cartCount()}</strong></div>
              <div class="summary-line"><span>${state.lang === 'ru' ? 'Сумма' : 'Total'}</span><strong>${money(total)}</strong></div>
              <div class="btn-row" style="margin-top:18px;">
                <button class="primary-btn" id="checkout-btn">${state.lang === 'ru' ? 'Оформить заказ' : 'Place order'}</button>
              </div>
              <div id="checkout-status" class="status"></div>
            </section>
          </div>
        </div>
      </section>
    `;
  }

  function renderProduct() {
    const root = el('#page-root');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id');
    const item = getProduct(id) || products[0];
    root.innerHTML = `
      <section class="section">
        <div class="container detail-grid">
          <section class="detail-gallery">
            <img class="detail-main-image panel" src="${item.gallery[0]}" alt="${t(item.title)}">
            <div class="thumb-list">
              ${item.gallery.map((image) => `<img class="panel" src="${image}" alt="${t(item.title)}">`).join('')}
            </div>
          </section>
          <section class="detail-info panel">
            <div class="product-kicker">${t(item.subtitle)}</div>
            <h1 class="detail-title">${t(item.title)}</h1>
            <div class="detail-subtitle">${state.lang === 'ru' ? 'Спокойный гардероб без лишнего шума' : 'A quiet wardrobe piece with a clean presence'}</div>
            <p class="detail-text">${t(item.description)}</p>
            <div class="price-row"><div class="price">${money(item.price)}</div><div class="old-price">${money(item.oldPrice)}</div></div>
            <div class="detail-list">
              <div class="detail-line"><span>${state.lang === 'ru' ? 'Цвета' : 'Colors'}</span><strong>${item.colors.join(', ')}</strong></div>
              <div class="detail-line"><span>${state.lang === 'ru' ? 'Размеры' : 'Sizes'}</span><strong>${item.sizes.join(', ')}</strong></div>
              <div class="detail-line"><span>${state.lang === 'ru' ? 'Категория' : 'Category'}</span><strong>${t(item.subtitle)}</strong></div>
            </div>
            <div class="btn-row">
              <button class="primary-btn" data-cart="${item.id}">${state.lang === 'ru' ? 'Добавить в корзину' : 'Add to cart'}</button>
              <button class="ghost-btn" data-fav="${item.id}">${isFav(item.id) ? (state.lang === 'ru' ? 'Убрать из избранного' : 'Remove from saved') : (state.lang === 'ru' ? 'Сохранить' : 'Save item')}</button>
            </div>
          </section>
        </div>
      </section>
    `;
  }

  function renderAll() {
    const page = document.body.dataset.page;
    renderHeader(page);
    if (page === 'home') renderHome();
    if (page === 'catalog') renderCatalog('catalog');
    if (page === 'new') renderCatalog('new');
    if (page === 'favorites') renderFavorites();
    if (page === 'about') renderAbout();
    if (page === 'account') renderAccount();
    if (page === 'cart') renderCart();
    if (page === 'product') renderProduct();
    renderFooter();
    bindProductActions();
  }

  document.addEventListener('DOMContentLoaded', renderAll);
})();
