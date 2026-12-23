(function () {
  const STORE_STORAGE_KEY = 'kirki/store';
  const STORE_JSON_PATH = 'src/data/kirki-ecommerce/store.json';
  const {
    CURRENCIES,
    INDUSTRIES,
    createDefaultStore,
    formatPrice,
    getProductDisplayPrice,
    buildAstroFiles,
    getCanvasBlocks
  } = window.KirkiStoreData;

  const state = {
    store: createDefaultStore('fashion'),
    searchQuery: '',
    categoryFilter: 'all',
    couponQuery: '',
    editingProductId: null,
    editingVariants: [],
    editingCouponId: null,
    selectedNodeId: undefined,
    selectedNode: null,
    overlaysEnabled: false,
    hasStoreJsonFile: false
  };

  const $ = (id) => document.getElementById(id);

  function getVal(el) {
    if (!el) return '';
    return el.value !== undefined ? el.value : el.getAttribute('value') || '';
  }

  function setVal(el, val) {
    if (!el) return;
    el.value = val ?? '';
  }

  function getChecked(el) {
    if (!el) return false;
    return Boolean(el.checked);
  }

  function setChecked(el, val) {
    if (!el) return;
    el.checked = Boolean(val);
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
  }

  async function canPerform(permission) {
    try {
      const allowed = await stacki.role.can({ permission });
      if (!allowed) {
        await stacki.ui.notify({
          message: `Permission "${permission}" is required for this action.`,
          kind: 'warning'
        });
        return false;
      }
      return true;
    } catch {
      return true;
    }
  }

  async function canWriteFiles() {
    try {
      const info = await stacki.app.info();
      if (info && info.can && info.can.files === false) {
        await stacki.ui.notify({
          message: 'This Stacki environment cannot edit project files.',
          kind: 'warning'
        });
        return false;
      }
    } catch {
      // Proceed if capability check is unavailable
    }
    return true;
  }

  async function loadStore() {
    let loaded = null;
    try {
      const fileRes = await stacki.files.read({ path: STORE_JSON_PATH });
      if (fileRes && typeof fileRes.content === 'string') {
        loaded = JSON.parse(fileRes.content);
        state.hasStoreJsonFile = true;
      }
    } catch {
      state.hasStoreJsonFile = false;
    }

    if (!loaded) {
      try {
        const stored = await stacki.storage.get({ key: STORE_STORAGE_KEY, scope: 'project' });
        if (stored && stored.value && typeof stored.value === 'object') {
          loaded = stored.value;
        }
      } catch {
        // Fallback to default store
      }
    }

    if (loaded && Array.isArray(loaded.products)) {
      state.store = loaded;
    } else {
      state.store = createDefaultStore('fashion');
    }
  }

  async function persistStore(stepLabel, writeJsonNow = false) {
    try {
      await stacki.storage.set({
        key: STORE_STORAGE_KEY,
        value: state.store,
        scope: 'project'
      });
    } catch {
      // Ignore storage error if offline
    }

    if (writeJsonNow || state.hasStoreJsonFile) {
      if (!(await canWriteFiles())) return;
      try {
        await stacki.history.step(stepLabel || 'Update Kirki store', async () => {
          await stacki.files.write({
            path: STORE_JSON_PATH,
            content: JSON.stringify(state.store, null, 2)
          });
        });
        state.hasStoreJsonFile = true;
      } catch (err) {
        await stacki.ui.notify({
          message: err?.message || 'Failed to write store.json',
          kind: 'error'
        });
      }
    }

    renderHeader();
    if (state.overlaysEnabled) {
      await refreshCanvasOverlays();
    }
  }

  function renderHeader() {
    const store = state.store;
    $('header-store-name').textContent = store.storeName || 'Kirki eCommerce';
    const publishedCount = store.products.filter((p) => p.status === 'published').length;
    const lowStockCount = store.products.filter((p) => p.stock <= (p.lowStockThreshold || 0)).length;
    const parts = [
      `${publishedCount} products`,
      `${store.coupons.filter((c) => c.active).length} active coupons`,
      store.settings.currency.code
    ];
    if (lowStockCount > 0) {
      parts.push(`${lowStockCount} low stock`);
    }
    $('header-store-stats').textContent = parts.join(' • ');
    $('storefront-status-pill').textContent = state.hasStoreJsonFile ? 'Synced' : 'Draft';
  }

  function populateDropdowns() {
    const categories = state.store.categories || [];
    const filterEl = $('catalog-category-filter');
    filterEl.options = [
      { value: 'all', label: 'All categories' },
      ...categories.map((c) => ({ value: c, label: c }))
    ];
    setVal(filterEl, state.categoryFilter);

    const prodCatEl = $('prod-category');
    prodCatEl.options = categories.map((c) => ({ value: c, label: c }));

    const coupTypeEl = $('coup-type');
    coupTypeEl.options = [
      { value: 'percent', label: 'Percentage (%)' },
      { value: 'fixed', label: 'Fixed Amount' },
      { value: 'free_shipping', label: 'Free Shipping' }
    ];

    const indEl = $('setting-industry');
    indEl.options = INDUSTRIES;
    setVal(indEl, state.store.industry || 'fashion');

    const curEl = $('setting-currency');
    curEl.options = CURRENCIES.map((c) => ({ value: c.code, label: c.label }));
    setVal(curEl, state.store.settings.currency.code || 'USD');

    const selProdEl = $('selection-product-dropdown');
    selProdEl.options = state.store.products.map((p) => ({
      value: p.id,
      label: `${p.name} (${formatPrice(getProductDisplayPrice(p), state.store.settings.currency)})`,
      icon: 'component'
    }));
  }

  function renderProducts() {
    const container = $('product-list');
    const q = state.searchQuery.trim().toLowerCase();
    const cur = state.store.settings.currency;

    const filtered = state.store.products.filter((p) => {
      if (state.categoryFilter !== 'all' && p.category !== state.categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      container.innerHTML = '<div class="empty-state">No products match your filter.</div>';
      return;
    }

    container.innerHTML = '';
    filtered.forEach((product) => {
      const card = document.createElement('div');
      card.className = 'item-card';

      const displayPrice = formatPrice(getProductDisplayPrice(product), cur);
      const isOut = product.stock <= 0;
      const isLow = !isOut && product.stock <= (product.lowStockThreshold || 0);
      const stockBadge = isOut
        ? '<span class="badge badge-danger">Out of stock</span>'
        : isLow
          ? `<span class="badge badge-warn">${product.stock} left</span>`
          : `<span class="badge">${product.stock} in stock</span>`;

      card.innerHTML = `
        <div class="item-card-main">
          <div class="item-card-title-row">
            <span class="item-card-title">${escapeHtml(product.name)}</span>
            ${product.ribbon ? `<span class="badge">${escapeHtml(product.ribbon)}</span>` : ''}
            ${stockBadge}
          </div>
          <div class="item-card-meta">
            ${escapeHtml(product.category)} • ${escapeHtml(product.sku || 'No SKU')} • ${displayPrice}
            ${product.variants?.length ? ` • ${product.variants.length} variants` : ''}
          </div>
        </div>
        <div class="item-card-actions">
          <stacki-button size="sm" variant="ghost" data-action="edit">Edit</stacki-button>
        </div>
      `;

      card.querySelector('[data-action="edit"]').addEventListener('click', () => {
        openProductEditor(product.id);
      });

      container.appendChild(card);
    });
  }

  function openProductEditor(productId) {
    const isNew = !productId;
    const existing = isNew ? null : state.store.products.find((p) => p.id === productId);

    state.editingProductId = isNew ? '__new__' : existing.id;
    $('product-editor-title').textContent = isNew ? 'New Product' : `Edit: ${existing.name}`;

    setVal($('prod-name'), existing ? existing.name : '');
    setVal($('prod-sku'), existing ? existing.sku : `KRK-${Math.floor(100 + Math.random() * 900)}`);
    setVal($('prod-category'), existing ? existing.category : state.store.categories[0] || 'Apparel');
    setVal($('prod-price'), existing ? String(existing.price) : '49');
    setVal($('prod-sale-price'), existing && existing.salePrice ? String(existing.salePrice) : '');
    setVal($('prod-stock'), existing ? String(existing.stock) : '20');
    setVal($('prod-ribbon'), existing ? existing.ribbon || '' : '');
    setVal($('prod-desc'), existing ? existing.description || '' : '');
    setChecked($('prod-featured'), existing ? existing.featured : true);
    setChecked($('prod-published'), existing ? existing.status === 'published' : true);

    $('btn-delete-product').classList.toggle('hidden', isNew);
    state.editingVariants = existing && existing.variants ? JSON.parse(JSON.stringify(existing.variants)) : [];
    renderVariantsEditor();

    $('product-editor').classList.remove('hidden');
    $('product-editor').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderVariantsEditor() {
    const list = $('variants-list');
    $('variants-count').textContent = String(state.editingVariants.length);
    list.innerHTML = '';

    state.editingVariants.forEach((variant, idx) => {
      const row = document.createElement('div');
      row.className = 'variant-row';
      row.innerHTML = `
        <stacki-input size="sm" placeholder="Variant (e.g. Blue / M)" value="${escapeAttr(variant.label)}"></stacki-input>
        <stacki-input size="sm" type="number" placeholder="Price" value="${escapeAttr(String(variant.price ?? ''))}"></stacki-input>
        <stacki-input size="sm" type="number" placeholder="Stock" value="${escapeAttr(String(variant.stock ?? 0))}"></stacki-input>
        <stacki-button size="sm" variant="ghost">✕</stacki-button>
      `;

      const inputs = row.querySelectorAll('stacki-input');
      inputs[0].addEventListener('input', (e) => {
        state.editingVariants[idx].label = e.target.value;
      });
      inputs[1].addEventListener('input', (e) => {
        state.editingVariants[idx].price = Number(e.target.value || 0);
      });
      inputs[2].addEventListener('input', (e) => {
        state.editingVariants[idx].stock = Number(e.target.value || 0);
      });
      row.querySelector('stacki-button').addEventListener('click', () => {
        state.editingVariants.splice(idx, 1);
        renderVariantsEditor();
      });

      list.appendChild(row);
    });
  }

  async function saveProductEditor() {
    if (!(await canPerform('catalog-edit'))) return;

    const name = String(getVal($('prod-name'))).trim();
    if (!name) {
      await stacki.ui.notify({ message: 'Product name is required.', kind: 'warning' });
      return;
    }

    const saleRaw = String(getVal($('prod-sale-price'))).trim();
    const productData = {
      id: state.editingProductId === '__new__' ? `prod-${slugify(name)}` : state.editingProductId,
      name,
      slug: slugify(name),
      sku: String(getVal($('prod-sku'))).trim() || `KRK-${Date.now()}`,
      category: String(getVal($('prod-category'))) || state.store.categories[0] || 'General',
      price: Number(getVal($('prod-price')) || 0),
      salePrice: saleRaw === '' ? null : Number(saleRaw),
      stock: Number(getVal($('prod-stock')) || 0),
      lowStockThreshold: 5,
      ribbon: String(getVal($('prod-ribbon'))).trim(),
      featured: getChecked($('prod-featured')),
      status: getChecked($('prod-published')) ? 'published' : 'draft',
      description: String(getVal($('prod-desc'))).trim(),
      variants: state.editingVariants.map((v, idx) => ({
        id: v.id || `var-${idx + 1}`,
        label: v.label || `Option ${idx + 1}`,
        sku: v.sku || `${String(getVal($('prod-sku'))).trim()}-${idx + 1}`,
        price: Number(v.price ?? getVal($('prod-price')) ?? 0),
        stock: Number(v.stock ?? 0)
      }))
    };

    if (state.editingProductId === '__new__') {
      state.store.products.unshift(productData);
    } else {
      const index = state.store.products.findIndex((p) => p.id === state.editingProductId);
      if (index >= 0) state.store.products[index] = productData;
    }

    $('product-editor').classList.add('hidden');
    state.editingProductId = null;

    populateDropdowns();
    renderProducts();
    await persistStore(`Save product ${productData.name}`);
    await stacki.ui.notify({ message: `Saved "${productData.name}"`, kind: 'success' });
  }

  async function deleteEditingProduct() {
    if (!(await canPerform('catalog-edit'))) return;
    const product = state.store.products.find((p) => p.id === state.editingProductId);
    if (!product) return;

    const ok = await stackiConfirm({
      title: 'Delete product?',
      message: `Remove "${product.name}" from your catalog? This can be undone if synced.`,
      confirmLabel: 'Delete',
      tone: 'danger',
      anchor: $('btn-delete-product')
    });
    if (!ok) return;

    state.store.products = state.store.products.filter((p) => p.id !== product.id);
    $('product-editor').classList.add('hidden');
    state.editingProductId = null;
    populateDropdowns();
    renderProducts();
    await persistStore(`Delete product ${product.name}`);
    await stacki.ui.notify({ message: `Deleted "${product.name}"`, kind: 'info' });
  }

  function renderCoupons() {
    const container = $('coupon-list');
    const q = state.couponQuery.trim().toLowerCase();
    const cur = state.store.settings.currency;

    const filtered = state.store.coupons.filter((c) => {
      if (!q) return true;
      return c.code.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      container.innerHTML = '<div class="empty-state">No coupons created yet.</div>';
      return;
    }

    container.innerHTML = '';
    filtered.forEach((coupon) => {
      const card = document.createElement('div');
      card.className = 'item-card';
      const label =
        coupon.type === 'percent'
          ? `${coupon.amount}% off`
          : coupon.type === 'free_shipping'
            ? 'Free Shipping'
            : `${formatPrice(coupon.amount, cur)} off`;

      card.innerHTML = `
        <div class="item-card-main">
          <div class="item-card-title-row">
            <span class="item-card-title">${escapeHtml(coupon.code)}</span>
            <span class="badge ${coupon.active ? '' : 'badge-warn'}">${coupon.active ? 'Active' : 'Paused'}</span>
          </div>
          <div class="item-card-meta">
            ${label}${coupon.minSpend > 0 ? ` • Min ${formatPrice(coupon.minSpend, cur)}` : ''}
          </div>
        </div>
        <div class="item-card-actions">
          <stacki-button size="sm" variant="ghost" data-action="edit">Edit</stacki-button>
        </div>
      `;

      card.querySelector('[data-action="edit"]').addEventListener('click', () => {
        openCouponEditor(coupon.id);
      });
      container.appendChild(card);
    });
  }

  function openCouponEditor(couponId) {
    const isNew = !couponId;
    const existing = isNew ? null : state.store.coupons.find((c) => c.id === couponId);
    state.editingCouponId = isNew ? '__new__' : existing.id;

    $('coupon-editor-title').textContent = isNew ? 'New Coupon' : `Edit ${existing.code}`;
    setVal($('coup-code'), existing ? existing.code : '');
    setVal($('coup-type'), existing ? existing.type : 'percent');
    setVal($('coup-amount'), existing ? String(existing.amount) : '15');
    setVal($('coup-min-spend'), existing ? String(existing.minSpend) : '50');
    setChecked($('coup-active'), existing ? existing.active : true);
    setChecked($('coup-free-ship'), existing ? existing.freeShipping : false);
    $('btn-delete-coupon').classList.toggle('hidden', isNew);

    $('coupon-editor').classList.remove('hidden');
  }

  async function saveCouponEditor() {
    if (!(await canPerform('catalog-edit'))) return;
    const code = String(getVal($('coup-code'))).trim().toUpperCase();
    if (!code) {
      await stacki.ui.notify({ message: 'Coupon code is required.', kind: 'warning' });
      return;
    }

    const coupon = {
      id: state.editingCouponId === '__new__' ? `coup-${slugify(code)}` : state.editingCouponId,
      code,
      type: String(getVal($('coup-type'))) || 'percent',
      amount: Number(getVal($('coup-amount')) || 0),
      minSpend: Number(getVal($('coup-min-spend')) || 0),
      usageLimit: 0,
      usedCount: 0,
      active: getChecked($('coup-active')),
      freeShipping: getChecked($('coup-free-ship')),
      expiresAt: ''
    };

    if (state.editingCouponId === '__new__') {
      state.store.coupons.unshift(coupon);
    } else {
      const idx = state.store.coupons.findIndex((c) => c.id === state.editingCouponId);
      if (idx >= 0) state.store.coupons[idx] = coupon;
    }

    $('coupon-editor').classList.add('hidden');
    state.editingCouponId = null;
    renderCoupons();
    await persistStore(`Save coupon ${coupon.code}`);
    await stacki.ui.notify({ message: `Saved coupon ${coupon.code}`, kind: 'success' });
  }

  async function deleteEditingCoupon() {
    if (!(await canPerform('catalog-edit'))) return;
    const coupon = state.store.coupons.find((c) => c.id === state.editingCouponId);
    if (!coupon) return;

    const ok = await stackiConfirm({
      title: 'Delete coupon?',
      message: `Delete discount code "${coupon.code}"?`,
      confirmLabel: 'Delete',
      tone: 'danger',
      anchor: $('btn-delete-coupon')
    });
    if (!ok) return;

    state.store.coupons = state.store.coupons.filter((c) => c.id !== coupon.id);
    $('coupon-editor').classList.add('hidden');
    state.editingCouponId = null;
    renderCoupons();
    await persistStore(`Delete coupon ${coupon.code}`);
  }

  function renderSettings() {
    const s = state.store;
    setVal($('setting-industry'), s.industry || 'fashion');
    setVal($('setting-store-name'), s.storeName || '');
    setVal($('setting-tagline'), s.tagline || '');
    setVal($('setting-currency'), s.settings.currency.code || 'USD');
    setChecked($('setting-tax-enabled'), s.settings.tax.enabled);
    setChecked($('setting-tax-inclusive'), s.settings.tax.pricesIncludeTax);
    setChecked($('setting-eu-vat'), s.settings.tax.euVatReverseCharge);
    setVal($('setting-tax-rate'), String(s.settings.tax.defaultRate ?? 8.5));
    setChecked($('setting-ship-enabled'), s.settings.shipping.enabled);
    setVal($('setting-ship-flat'), String(s.settings.shipping.flatRate ?? 9));
    setVal($('setting-ship-free'), String(s.settings.shipping.freeShippingThreshold ?? 100));
    setChecked($('setting-local-pickup'), s.settings.shipping.localPickup);
    setChecked($('setting-pay-stripe'), s.settings.payments.stripe);
    setChecked($('setting-pay-paypal'), s.settings.payments.paypal);
    setChecked($('setting-pay-cod'), s.settings.payments.cod);
    setChecked($('setting-pay-bank'), s.settings.payments.bankTransfer);
  }

  async function saveSettings() {
    if (!(await canPerform('settings-edit'))) return;
    const code = String(getVal($('setting-currency'))) || 'USD';
    const curDef = CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];

    state.store.storeName = String(getVal($('setting-store-name'))).trim() || 'Kirki Store';
    state.store.tagline = String(getVal($('setting-tagline'))).trim();
    state.store.settings.currency = {
      ...state.store.settings.currency,
      code: curDef.code,
      symbol: curDef.symbol,
      position: curDef.position,
      decimals: curDef.decimals
    };
    state.store.settings.tax = {
      enabled: getChecked($('setting-tax-enabled')),
      pricesIncludeTax: getChecked($('setting-tax-inclusive')),
      euVatReverseCharge: getChecked($('setting-eu-vat')),
      defaultRate: Number(getVal($('setting-tax-rate')) || 0),
      taxShipping: false
    };
    state.store.settings.shipping = {
      ...state.store.settings.shipping,
      enabled: getChecked($('setting-ship-enabled')),
      flatRate: Number(getVal($('setting-ship-flat')) || 0),
      freeShippingThreshold: Number(getVal($('setting-ship-free')) || 0),
      localPickup: getChecked($('setting-local-pickup'))
    };
    state.store.settings.payments = {
      stripe: getChecked($('setting-pay-stripe')),
      paypal: getChecked($('setting-pay-paypal')),
      cod: getChecked($('setting-pay-cod')),
      bankTransfer: getChecked($('setting-pay-bank'))
    };

    populateDropdowns();
    renderProducts();
    renderCoupons();
    await persistStore('Update store settings');
    await stacki.ui.notify({ message: 'Store settings saved', kind: 'success' });
  }

  async function applyIndustryPreset() {
    if (!(await canPerform('catalog-edit'))) return;
    const nextIndustry = String(getVal($('setting-industry'))) || 'fashion';
    const ok = await stackiConfirm({
      title: 'Load industry preset?',
      message: `Replace current products and categories with the ${nextIndustry} starter catalog?`,
      confirmLabel: 'Load Preset',
      tone: 'danger',
      anchor: $('btn-apply-preset')
    });
    if (!ok) return;

    const fresh = createDefaultStore(nextIndustry);
    state.store.industry = fresh.industry;
    state.store.storeName = fresh.storeName;
    state.store.categories = fresh.categories;
    state.store.products = fresh.products;

    populateDropdowns();
    renderProducts();
    renderSettings();
    await persistStore(`Load ${nextIndustry} preset`);
    await stacki.ui.notify({ message: `Loaded ${nextIndustry} preset`, kind: 'success' });
  }

  function renderBlocks() {
    const list = $('blocks-list');
    const blocks = getCanvasBlocks(state.store);
    list.innerHTML = '';

    blocks.forEach((block) => {
      const card = document.createElement('div');
      card.className = 'item-card is-draggable';
      card.innerHTML = `
        <div class="item-card-main">
          <span class="item-card-title">${escapeHtml(block.title)}</span>
          <span class="item-card-meta">${escapeHtml(block.description)}</span>
        </div>
        <div class="item-card-actions">
          <stacki-button size="sm" variant="secondary">Insert</stacki-button>
        </div>
      `;

      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('stacki-button')) return;
        try {
          stacki.canvas.startInsertDrag(block.item);
        } catch {
          // Ignore if canvas drag is unavailable
        }
      });

      card.querySelector('stacki-button').addEventListener('click', async () => {
        try {
          await stacki.node.insert({
            targetNodeId: state.selectedNodeId,
            item: block.item
          });
          await stacki.ui.notify({ message: `Inserted ${block.title}`, kind: 'success' });
        } catch (err) {
          await stacki.ui.notify({
            message: err?.message || 'Select a container on the canvas to insert.',
            kind: 'warning'
          });
        }
      });

      list.appendChild(card);
    });
  }

  async function scaffoldAstroStorefront() {
    if (!(await canPerform('storefront-generate'))) return;
    if (!(await canWriteFiles())) return;

    const files = buildAstroFiles(state.store);
    try {
      await stacki.history.step('Generate Kirki Astro storefront', async () => {
        for (const f of files) {
          await stacki.files.write({ path: f.path, content: f.content });
        }
      });
      state.hasStoreJsonFile = true;
      renderHeader();
      await stacki.ui.notify({
        message: `Generated ${files.length} Astro storefront files`,
        kind: 'success'
      });
    } catch (err) {
      await stacki.ui.notify({
        message: err?.message || 'Failed to generate storefront files',
        kind: 'error'
      });
    }
  }

  async function refreshCanvasOverlays() {
    if (!state.overlaysEnabled) {
      try {
        await stacki.overlay.set({ items: [] });
      } catch {}
      return;
    }

    try {
      const matches = await stacki.page.findByAttribute({ name: 'data-kirki-product' });
      const items = [];
      const cur = state.store.settings.currency;

      (matches || []).forEach((m, idx) => {
        const prod = state.store.products.find((p) => p.id === m.value);
        if (!prod) return;
        const price = formatPrice(getProductDisplayPrice(prod), cur);
        items.push({
          kind: 'label',
          id: `kirki-ov-${idx}-${prod.id}`,
          anchor: { nodeId: m.nodeId },
          text: `${prod.name} • ${price} (${prod.stock} left)`,
          tone: prod.stock <= (prod.lowStockThreshold || 0) ? 'warning' : 'accent',
          interactive: true
        });
      });

      await stacki.overlay.set({ items });
    } catch {
      // Ignore if page has no matching nodes or overlay API unavailable
    }
  }

  async function updateSelectionBar(nodeId) {
    state.selectedNodeId = nodeId;
    const bar = $('selection-bar');

    if (nodeId === undefined) {
      state.selectedNode = null;
      bar.classList.add('hidden');
      return;
    }

    try {
      const node = await stacki.node.get({ nodeId });
      state.selectedNode = node;
      $('selection-node-name').textContent = node.name ? `<${node.name}>` : `Node #${nodeId}`;

      const boundId = node.attributes && node.attributes['data-kirki-product'];
      setVal($('selection-product-dropdown'), boundId || '');
      $('btn-inspect-bound').classList.toggle('hidden', !boundId);
      bar.classList.remove('hidden');
    } catch {
      bar.classList.add('hidden');
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  function bindEvents() {
    $('btn-sync-json').addEventListener('click', async () => {
      await persistStore('Sync Kirki store.json', true);
      await stacki.ui.notify({ message: 'Synced src/data/kirki-ecommerce/store.json', kind: 'success' });
    });

    $('btn-app-settings').addEventListener('click', () => {
      stacki.app.openSettings();
    });

    $('catalog-search').addEventListener('input', (e) => {
      state.searchQuery = e.target.value || '';
      renderProducts();
    });

    $('catalog-category-filter').addEventListener('change', (e) => {
      state.categoryFilter = e.detail?.value ?? getVal(e.target) ?? 'all';
      renderProducts();
    });

    $('btn-new-product').addEventListener('click', () => openProductEditor(null));
    $('btn-close-product-editor').addEventListener('click', () => {
      $('product-editor').classList.add('hidden');
      state.editingProductId = null;
    });
    $('btn-add-variant').addEventListener('click', () => {
      state.editingVariants.push({ label: '', price: Number(getVal($('prod-price')) || 0), stock: 10 });
      renderVariantsEditor();
    });
    $('btn-save-product').addEventListener('click', saveProductEditor);
    $('btn-delete-product').addEventListener('click', deleteEditingProduct);

    $('coupon-search').addEventListener('input', (e) => {
      state.couponQuery = e.target.value || '';
      renderCoupons();
    });
    $('btn-new-coupon').addEventListener('click', () => openCouponEditor(null));
    $('btn-close-coupon-editor').addEventListener('click', () => {
      $('coupon-editor').classList.add('hidden');
      state.editingCouponId = null;
    });
    $('btn-save-coupon').addEventListener('click', saveCouponEditor);
    $('btn-delete-coupon').addEventListener('click', deleteEditingCoupon);

    $('btn-save-settings').addEventListener('click', saveSettings);
    $('btn-apply-preset').addEventListener('click', applyIndustryPreset);

    $('btn-scaffold-storefront').addEventListener('click', scaffoldAstroStorefront);
    $('btn-open-shop-page').addEventListener('click', async () => {
      try {
        await stacki.page.open({ path: '/shop' });
      } catch {
        await stacki.ui.notify({
          message: 'Generate Storefront Files first to create /shop.',
          kind: 'info'
        });
      }
    });

    $('switch-canvas-overlays').addEventListener('change', async (e) => {
      state.overlaysEnabled = Boolean(e.target.checked);
      await refreshCanvasOverlays();
    });

    $('selection-product-dropdown').addEventListener('change', async (e) => {
      const productId = e.detail?.value ?? getVal(e.target);
      if (!productId || state.selectedNodeId === undefined) return;
      try {
        await stacki.node.setAttribute({
          nodeId: state.selectedNodeId,
          name: 'data-kirki-product',
          value: productId
        });
        $('btn-inspect-bound').classList.remove('hidden');
        if (state.overlaysEnabled) await refreshCanvasOverlays();
        await stacki.ui.notify({ message: 'Bound element to product', kind: 'success' });
      } catch (err) {
        await stacki.ui.notify({ message: err?.message || 'Could not bind attribute', kind: 'error' });
      }
    });

    $('selection-product-dropdown').addEventListener('highlight', (e) => {
      if (state.selectedNodeId === undefined) return;
      const productId = e.detail?.value;
      if (!productId) {
        stacki.canvas.highlight();
        return;
      }
      stacki.canvas.highlight({ nodeId: state.selectedNodeId });
    });

    $('btn-inspect-bound').addEventListener('click', () => {
      const productId = getVal($('selection-product-dropdown'));
      if (!productId) return;
      setVal($('main-tabs'), 'catalog');
      openProductEditor(productId);
    });
  }

  async function init() {
    await loadStore();
    populateDropdowns();
    renderHeader();
    renderProducts();
    renderCoupons();
    renderSettings();
    renderBlocks();
    bindEvents();

    try {
      const sel = await stacki.selection.get();
      await updateSelectionBar(sel?.nodeId);
    } catch {}

    stacki.on('selection.change', ({ nodeId }) => updateSelectionBar(nodeId));
    stacki.on('page.change', () => {
      if (state.overlaysEnabled) refreshCanvasOverlays();
    });
    stacki.on('project.change', () => {
      if (state.overlaysEnabled) refreshCanvasOverlays();
    });
    stacki.on('overlay.click', ({ id }) => {
      if (!id || !id.startsWith('kirki-ov-')) return;
      const prodId = id.replace(/^kirki-ov-\d+-/, '');
      setVal($('main-tabs'), 'catalog');
      openProductEditor(prodId);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
