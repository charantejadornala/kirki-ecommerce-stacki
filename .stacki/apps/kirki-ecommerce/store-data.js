(function (global) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$', label: 'USD ($) — US Dollar', position: 'left', decimals: 2 },
    { code: 'EUR', symbol: '€', label: 'EUR (€) — Euro', position: 'left', decimals: 2 },
    { code: 'GBP', symbol: '£', label: 'GBP (£) — British Pound', position: 'left', decimals: 2 },
    { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$) — Canadian Dollar', position: 'left', decimals: 2 },
    { code: 'AUD', symbol: 'A$', label: 'AUD (A$) — Australian Dollar', position: 'left', decimals: 2 },
    { code: 'JPY', symbol: '¥', label: 'JPY (¥) — Japanese Yen', position: 'left', decimals: 0 }
  ];

  const INDUSTRIES = [
    { value: 'fashion', label: 'Fashion & Apparel' },
    { value: 'electronics', label: 'Electronics & Tech' },
    { value: 'home', label: 'Home & Living' },
    { value: 'beauty', label: 'Beauty & Cosmetics' },
    { value: 'digital', label: 'Digital Goods' }
  ];

  const PRESET_CATALOGS = {
    fashion: {
      storeName: 'Atelier Kirki',
      categories: ['Apparel', 'Outerwear', 'Accessories'],
      products: [
        {
          id: 'prod-merino-crew',
          name: 'Merino Wool Crewneck',
          slug: 'merino-wool-crewneck',
          sku: 'KRK-MWC-01',
          category: 'Apparel',
          price: 128,
          salePrice: 98,
          stock: 24,
          lowStockThreshold: 5,
          ribbon: 'Sale',
          featured: true,
          status: 'published',
          description: 'Fine-gauge Australian merino knit with ribbed cuffs and breathable drape.',
          variants: [
            { id: 'v1', label: 'Charcoal / M', sku: 'KRK-MWC-01-CHM', price: 98, stock: 12, color: '#27272a' },
            { id: 'v2', label: 'Oatmeal / L', sku: 'KRK-MWC-01-OAL', price: 98, stock: 12, color: '#d6d3d1' }
          ]
        },
        {
          id: 'prod-canvas-tote',
          name: 'Heavyweight Canvas Tote',
          slug: 'heavyweight-canvas-tote',
          sku: 'KRK-HCT-02',
          category: 'Accessories',
          price: 54,
          salePrice: null,
          stock: 42,
          lowStockThreshold: 8,
          ribbon: 'Bestseller',
          featured: true,
          status: 'published',
          description: '18oz organic cotton duck canvas with reinforced webbing handles and inner pocket.',
          variants: [
            { id: 'v3', label: 'Natural', sku: 'KRK-HCT-02-NAT', price: 54, stock: 26, color: '#e7e5e4' },
            { id: 'v4', label: 'Forest', sku: 'KRK-HCT-02-FOR', price: 54, stock: 16, color: '#14532d' }
          ]
        },
        {
          id: 'prod-linen-overshirt',
          name: 'Relaxed Linen Overshirt',
          slug: 'relaxed-linen-overshirt',
          sku: 'KRK-RLO-03',
          category: 'Outerwear',
          price: 145,
          salePrice: null,
          stock: 3,
          lowStockThreshold: 5,
          ribbon: 'Low Stock',
          featured: false,
          status: 'published',
          description: 'Garment-washed European linen shirt jacket with corozo nut buttons.',
          variants: [
            { id: 'v5', label: 'Slate / M', sku: 'KRK-RLO-03-SLM', price: 145, stock: 3, color: '#475569' }
          ]
        }
      ]
    },
    electronics: {
      storeName: 'Kirki Hardware',
      categories: ['Audio', 'Keyboards', 'Desk Accessories'],
      products: [
        {
          id: 'prod-mech-kb',
          name: 'Tactile 75% Mechanical Keyboard',
          slug: 'tactile-75-keyboard',
          sku: 'KRK-KB75-01',
          category: 'Keyboards',
          price: 189,
          salePrice: 169,
          stock: 18,
          lowStockThreshold: 5,
          ribbon: 'New',
          featured: true,
          status: 'published',
          description: 'CNC aluminum gasket-mount 75% keyboard with hot-swap PCB and PBT keycaps.',
          variants: [
            { id: 'v1', label: 'Obsidian / Tactile', sku: 'KRK-KB75-01-OBS', price: 169, stock: 11, color: '#18181b' },
            { id: 'v2', label: 'Silver / Linear', sku: 'KRK-KB75-01-SLV', price: 169, stock: 7, color: '#cbd5e1' }
          ]
        },
        {
          id: 'prod-studio-dac',
          name: 'Compact USB-C Desktop DAC',
          slug: 'compact-usbc-dac',
          sku: 'KRK-DAC-02',
          category: 'Audio',
          price: 129,
          salePrice: null,
          stock: 9,
          lowStockThreshold: 4,
          ribbon: '',
          featured: true,
          status: 'published',
          description: '32-bit/384kHz balanced headphone amplifier with machined volume wheel.',
          variants: []
        }
      ]
    },
    home: {
      storeName: 'Kirki Living',
      categories: ['Ceramics', 'Lighting', 'Textiles'],
      products: [
        {
          id: 'prod-stoneware-mug',
          name: 'Speckled Stoneware Mug Set',
          slug: 'speckled-stoneware-mug-set',
          sku: 'KRK-SSM-01',
          category: 'Ceramics',
          price: 48,
          salePrice: null,
          stock: 30,
          lowStockThreshold: 6,
          ribbon: 'Popular',
          featured: true,
          status: 'published',
          description: 'Hand-thrown stoneware mugs in matte mineral glaze, set of two.',
          variants: [
            { id: 'v1', label: 'Sandstone', sku: 'KRK-SSM-01-SND', price: 48, stock: 18, color: '#d6ccc2' },
            { id: 'v2', label: 'Basalt', sku: 'KRK-SSM-01-BAS', price: 48, stock: 12, color: '#3f3f46' }
          ]
        }
      ]
    },
    beauty: {
      storeName: 'Kirki Botanicals',
      categories: ['Skincare', 'Serums', 'Body'],
      products: [
        {
          id: 'prod-barrier-serum',
          name: 'Niacinamide Barrier Serum',
          slug: 'niacinamide-barrier-serum',
          sku: 'KRK-NBS-01',
          category: 'Serums',
          price: 38,
          salePrice: 32,
          stock: 45,
          lowStockThreshold: 10,
          ribbon: 'Sale',
          featured: true,
          status: 'published',
          description: 'Fragrance-free 5% niacinamide + ceramide complex for daily hydration.',
          variants: []
        }
      ]
    },
    digital: {
      storeName: 'Kirki Digital',
      categories: ['UI Kits', 'Fonts', 'Templates'],
      products: [
        {
          id: 'prod-astro-kit',
          name: 'Editorial Astro Design Kit',
          slug: 'editorial-astro-design-kit',
          sku: 'KRK-DIG-01',
          category: 'Templates',
          price: 79,
          salePrice: 59,
          stock: 999,
          lowStockThreshold: 0,
          ribbon: 'Instant Download',
          featured: true,
          status: 'published',
          description: '40+ responsive Astro components, tokens, and page layouts.',
          variants: []
        }
      ]
    }
  };

  function createDefaultStore(industry) {
    const key = PRESET_CATALOGS[industry] ? industry : 'fashion';
    const preset = PRESET_CATALOGS[key];
    return {
      version: '1.1.0',
      industry: key,
      storeName: preset.storeName,
      tagline: 'Curated essentials built for fast Astro storefronts.',
      categories: preset.categories.slice(),
      products: JSON.parse(JSON.stringify(preset.products)),
      coupons: [
        {
          id: 'coup-welcome10',
          code: 'WELCOME10',
          type: 'percent',
          amount: 10,
          minSpend: 50,
          usageLimit: 100,
          usedCount: 0,
          active: true,
          freeShipping: false,
          expiresAt: ''
        },
        {
          id: 'coup-freeship',
          code: 'FREESHIP',
          type: 'free_shipping',
          amount: 0,
          minSpend: 75,
          usageLimit: 0,
          usedCount: 0,
          active: true,
          freeShipping: true,
          expiresAt: ''
        }
      ],
      settings: {
        currency: {
          code: 'USD',
          symbol: '$',
          position: 'left',
          decimals: 2,
          thousandSep: ',',
          decimalSep: '.'
        },
        tax: {
          enabled: true,
          pricesIncludeTax: false,
          defaultRate: 8.5,
          taxShipping: false,
          euVatReverseCharge: false
        },
        shipping: {
          enabled: true,
          flatRate: 9.0,
          freeShippingThreshold: 100,
          localPickup: true,
          zones: ['United States', 'Canada', 'European Union', 'United Kingdom']
        },
        payments: {
          stripe: true,
          paypal: true,
          cod: true,
          bankTransfer: false
        }
      }
    };
  }

  function formatPrice(value, currency) {
    const cur = currency || { symbol: '$', position: 'left', decimals: 2 };
    const num = Number(value || 0);
    const fixed = num.toFixed(typeof cur.decimals === 'number' ? cur.decimals : 2);
    return cur.position === 'right' ? `${fixed}${cur.symbol}` : `${cur.symbol}${fixed}`;
  }

  function getProductDisplayPrice(product) {
    if (!product) return 0;
    if (product.salePrice !== null && product.salePrice !== undefined && product.salePrice !== '' && Number(product.salePrice) > 0) {
      return Number(product.salePrice);
    }
    return Number(product.price || 0);
  }

  function buildAstroFiles(store) {
    const storeJson = JSON.stringify(store, null, 2);

    const productCardAstro = `---
import store from '../../data/kirki-ecommerce/store.json';

interface Props {
  productId?: string;
}

const { productId } = Astro.props;
const product = store.products.find((p) => p.id === productId) || store.products[0];
const cur = store.settings.currency;
const activePrice = product?.salePrice && product.salePrice > 0 ? product.salePrice : product?.price ?? 0;
const format = (n: number) =>
  cur.position === 'right' ? \`\${Number(n).toFixed(cur.decimals)}\${cur.symbol}\` : \`\${cur.symbol}\${Number(n).toFixed(cur.decimals)}\`;
---

{product && (
  <article
    class="kirki-product-card"
    data-kirki-product={product.id}
    data-kirki-sku={product.sku}
  >
    <div class="kirki-card-media">
      {product.ribbon && <span class="kirki-ribbon">{product.ribbon}</span>}
      <div class="kirki-media-placeholder">{product.category}</div>
    </div>
    <div class="kirki-card-body">
      <div class="kirki-card-meta">
        <span>{product.category}</span>
        <span>{product.stock > 0 ? \`\${product.stock} in stock\` : 'Out of stock'}</span>
      </div>
      <h3 class="kirki-card-title">{product.name}</h3>
      <p class="kirki-card-desc">{product.description}</p>
      <div class="kirki-card-footer">
        <div class="kirki-price-group">
          <strong class="kirki-price">{format(activePrice)}</strong>
          {product.salePrice && product.salePrice < product.price && (
            <s class="kirki-compare-price">{format(product.price)}</s>
          )}
        </div>
        <button
          type="button"
          class="kirki-add-btn"
          disabled={product.stock <= 0}
          data-kirki-add={product.id}
          data-kirki-name={product.name}
          data-kirki-price={activePrice}
        >
          {product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
        </button>
      </div>
    </div>
  </article>
)}

<style>
  .kirki-product-card {
    display: flex;
    flex-direction: column;
    border: 1px solid #e4e4e7;
    border-radius: 12px;
    overflow: hidden;
    background: #ffffff;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .kirki-product-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
  }
  .kirki-card-media {
    position: relative;
    aspect-ratio: 4 / 3;
    background: linear-gradient(135deg, #f4f4f5, #e4e4e7);
    display: grid;
    place-items: center;
  }
  .kirki-media-placeholder {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #71717a;
    font-weight: 600;
  }
  .kirki-ribbon {
    position: absolute;
    top: 10px;
    left: 10px;
    background: #5641f3;
    color: #ffffff;
    font-size: 0.7rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 999px;
  }
  .kirki-card-body {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
  }
  .kirki-card-meta {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: #71717a;
  }
  .kirki-card-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: #18181b;
  }
  .kirki-card-desc {
    margin: 0;
    font-size: 0.85rem;
    color: #52525b;
    line-height: 1.4;
    flex: 1;
  }
  .kirki-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
    gap: 8px;
  }
  .kirki-price-group {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .kirki-price {
    font-size: 1rem;
    color: #18181b;
  }
  .kirki-compare-price {
    font-size: 0.8rem;
    color: #a1a1aa;
  }
  .kirki-add-btn {
    background: #5641f3;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    padding: 8px 12px;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
  }
  .kirki-add-btn:disabled {
    background: #d4d4d8;
    cursor: not-allowed;
  }
</style>
`;

    const productGridAstro = `---
import store from '../../data/kirki-ecommerce/store.json';
import ProductCard from './ProductCard.astro';

interface Props {
  category?: string;
}

const { category } = Astro.props;
const products = store.products.filter((p) => {
  if (p.status !== 'published') return false;
  if (category && p.category !== category) return false;
  return true;
});
---

<section class="kirki-shop-section" data-kirki-grid>
  <div class="kirki-shop-header">
    <div>
      <h2>{store.storeName}</h2>
      <p>{store.tagline}</p>
    </div>
    <a class="kirki-cart-link" href="/cart">View Cart (<span data-kirki-cart-count>0</span>)</a>
  </div>
  <div class="kirki-product-grid">
    {products.map((product) => (
      <ProductCard productId={product.id} />
    ))}
  </div>
</section>

<script>
  const CART_KEY = 'kirki_astro_cart';
  const readCart = () => {
    try { return JSON.parse(sessionStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
  };
  const writeCart = (items) => {
    try { sessionStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {}
    const total = items.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-kirki-cart-count]').forEach((el) => {
      el.textContent = String(total);
    });
  };
  writeCart(readCart());
  document.querySelectorAll('[data-kirki-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-kirki-add');
      const name = btn.getAttribute('data-kirki-name');
      const price = Number(btn.getAttribute('data-kirki-price') || 0);
      const cart = readCart();
      const existing = cart.find((item) => item.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ id, name, price, qty: 1 });
      writeCart(cart);
    });
  });
</script>

<style>
  .kirki-shop-section {
    max-width: 1120px;
    margin: 0 auto;
    padding: 32px 20px;
    font-family: system-ui, -apple-system, sans-serif;
  }
  .kirki-shop-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 24px;
    gap: 16px;
  }
  .kirki-shop-header h2 { margin: 0 0 4px; font-size: 1.5rem; }
  .kirki-shop-header p { margin: 0; color: #52525b; font-size: 0.9rem; }
  .kirki-cart-link {
    text-decoration: none;
    background: #18181b;
    color: #ffffff;
    padding: 8px 14px;
    border-radius: 8px;
    font-size: 0.85rem;
    font-weight: 600;
  }
  .kirki-product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 20px;
  }
</style>
`;

    const shopPageAstro = `---
import ProductGrid from '../components/kirki/ProductGrid.astro';
import store from '../data/kirki-ecommerce/store.json';
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{store.storeName} — Shop</title>
  </head>
  <body>
    <main>
      <ProductGrid />
    </main>
  </body>
</html>
`;

    const cartPageAstro = `---
import store from '../data/kirki-ecommerce/store.json';
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{store.storeName} — Cart</title>
  </head>
  <body style="font-family: system-ui, sans-serif; max-width: 820px; margin: 40px auto; padding: 0 20px;">
    <header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
      <h1>Your Cart</h1>
      <a href="/shop">Continue Shopping</a>
    </header>
    <div id="kirki-cart-root"></div>
    <script define:vars={{ store }}>
      const CART_KEY = 'kirki_astro_cart';
      const root = document.getElementById('kirki-cart-root');
      const cur = store.settings.currency;
      const fmt = (n) => cur.position === 'right' ? Number(n).toFixed(cur.decimals) + cur.symbol : cur.symbol + Number(n).toFixed(cur.decimals);
      const render = () => {
        let items = [];
        try { items = JSON.parse(sessionStorage.getItem(CART_KEY) || '[]'); } catch {}
        if (!items.length) {
          root.innerHTML = '<p>Your cart is empty. <a href="/shop">Browse products</a>.</p>';
          return;
        }
        const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
        const tax = store.settings.tax.enabled && !store.settings.tax.pricesIncludeTax
          ? subtotal * (store.settings.tax.defaultRate / 100) : 0;
        const shipping = store.settings.shipping.enabled && subtotal < store.settings.shipping.freeShippingThreshold
          ? store.settings.shipping.flatRate : 0;
        const total = subtotal + tax + shipping;
        root.innerHTML =
          '<ul style="list-style:none;padding:0;border-top:1px solid #e4e4e7;">' +
          items.map((item, idx) =>
            '<li style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #e4e4e7;">' +
              '<span><strong>' + item.name + '</strong> &times; ' + item.qty + '</span>' +
              '<span>' + fmt(item.price * item.qty) + ' <button data-rm="' + idx + '">Remove</button></span>' +
            '</li>'
          ).join('') +
          '</ul>' +
          '<div style="margin-top:20px;text-align:right;">' +
            '<p>Subtotal: ' + fmt(subtotal) + '</p>' +
            '<p>Tax: ' + fmt(tax) + '</p>' +
            '<p>Shipping: ' + (shipping === 0 ? 'Free' : fmt(shipping)) + '</p>' +
            '<h3>Total: ' + fmt(total) + '</h3>' +
            '<a href="/checkout" style="display:inline-block;background:#5641f3;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">Proceed to Checkout</a>' +
          '</div>';
        root.querySelectorAll('[data-rm]').forEach((btn) => {
          btn.addEventListener('click', () => {
            items.splice(Number(btn.getAttribute('data-rm')), 1);
            try { sessionStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {}
            render();
          });
        });
      };
      render();
    </script>
  </body>
</html>
`;

    const checkoutPageAstro = `---
import store from '../data/kirki-ecommerce/store.json';
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{store.storeName} — Checkout</title>
  </head>
  <body style="font-family: system-ui, sans-serif; max-width: 680px; margin: 40px auto; padding: 0 20px;">
    <h1>Checkout — {store.storeName}</h1>
    <form style="display:grid;gap:14px;margin-top:20px;">
      <label>Full Name <input type="text" required style="width:100%;padding:8px;margin-top:4px;" /></label>
      <label>Email Address <input type="email" required style="width:100%;padding:8px;margin-top:4px;" /></label>
      <label>Shipping Address <input type="text" required style="width:100%;padding:8px;margin-top:4px;" /></label>
      <fieldset style="border:1px solid #e4e4e7;padding:12px;border-radius:8px;">
        <legend>Payment Method</legend>
        {store.settings.payments.stripe && <label style="display:block;"><input type="radio" name="pay" value="stripe" checked /> Card (Stripe)</label>}
        {store.settings.payments.paypal && <label style="display:block;"><input type="radio" name="pay" value="paypal" /> PayPal</label>}
        {store.settings.payments.cod && <label style="display:block;"><input type="radio" name="pay" value="cod" /> Cash on Delivery</label>}
        {store.settings.payments.bankTransfer && <label style="display:block;"><input type="radio" name="pay" value="bank" /> Bank Transfer</label>}
      </fieldset>
      <button type="submit" style="background:#5641f3;color:#fff;border:none;padding:12px;border-radius:8px;font-weight:600;cursor:pointer;">Place Order</button>
    </form>
  </body>
</html>
`;

    return [
      { path: 'src/data/kirki-ecommerce/store.json', content: storeJson },
      { path: 'src/components/kirki/ProductCard.astro', content: productCardAstro },
      { path: 'src/components/kirki/ProductGrid.astro', content: productGridAstro },
      { path: 'src/pages/shop.astro', content: shopPageAstro },
      { path: 'src/pages/cart.astro', content: cartPageAstro },
      { path: 'src/pages/checkout.astro', content: checkoutPageAstro }
    ];
  }

  function getCanvasBlocks(store) {
    const firstProduct = store.products[0];
    const cur = store.settings.currency;
    const priceLabel = firstProduct ? formatPrice(getProductDisplayPrice(firstProduct), cur) : '$99.00';

    return [
      {
        id: 'block-product-card',
        title: 'Product Card',
        description: 'Interactive product card bound to a Kirki catalog item.',
        item: {
          tag: 'article',
          attributes: {
            class: 'kirki-product-card',
            'data-kirki-product': firstProduct ? firstProduct.id : 'prod-1'
          },
          children: [
            { tag: 'h3', text: firstProduct ? firstProduct.name : 'Featured Product' },
            { tag: 'p', text: firstProduct ? firstProduct.description : 'Product description goes here.' },
            { tag: 'strong', text: priceLabel }
          ]
        }
      },
      {
        id: 'block-mini-cart',
        title: 'Mini Cart Link',
        description: 'Header cart badge linking to /cart.',
        item: {
          tag: 'a',
          text: 'Cart (0)',
          attributes: {
            href: '/cart',
            class: 'kirki-mini-cart',
            'data-kirki-mini-cart': 'true'
          }
        }
      },
      {
        id: 'block-promo-banner',
        title: 'Promo Coupon Banner',
        description: 'Highlight an active store discount code.',
        item: {
          tag: 'div',
          attributes: {
            class: 'kirki-promo-banner',
            'data-kirki-promo': store.coupons[0]?.code || 'WELCOME10'
          },
          children: [
            {
              tag: 'p',
              text: store.coupons[0]
                ? `Use code ${store.coupons[0].code} at checkout`
                : 'Free shipping on qualifying orders'
            }
          ]
        }
      }
    ];
  }

  global.KirkiStoreData = {
    CURRENCIES,
    INDUSTRIES,
    PRESET_CATALOGS,
    createDefaultStore,
    formatPrice,
    getProductDisplayPrice,
    buildAstroFiles,
    getCanvasBlocks
  };
})(window);
