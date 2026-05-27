async function loadProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  try {
    const products = await api('/api/products');
    if (products.length === 0) {
      grid.innerHTML = '<div class="empty-state"><h3>No products yet</h3></div>';
      return;
    }
    grid.innerHTML = products.map(p => `
      <div class="product-card">
        <img src="${p.image || 'https://via.placeholder.com/300x200?text=Product'}" alt="${p.name}">
        <div class="card-body">
          <h3>${p.name}</h3>
          <div class="price">$${p.price.toFixed(2)}</div>
          <a href="/product.html?id=${p.id}" class="btn btn-primary btn-sm">View Details</a>
        </div>
      </div>
    `).join('');
  } catch {
    grid.innerHTML = '<div class="empty-state"><h3>Failed to load products</h3></div>';
  }
}

async function loadProductDetail() {
  const el = document.getElementById('productDetail');
  if (!el) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    el.innerHTML = '<div class="empty-state"><h3>Product not found</h3></div>';
    return;
  }
  try {
    const p = await api(`/api/products/${id}`);
    if (p.error) {
      el.innerHTML = `<div class="empty-state"><h3>${p.error}</h3></div>`;
      return;
    }
    document.title = `ShopWave - ${p.name}`;
    el.innerHTML = `
      <div class="product-detail">
        <img src="${p.image || 'https://via.placeholder.com/400x400?text=Product'}" alt="${p.name}">
        <div class="detail-body">
          <h1>${p.name}</h1>
          <div class="price">$${p.price.toFixed(2)}</div>
          <p class="description">${p.description || 'No description available.'}</p>
          <div class="quantity-control">
            <label>Quantity:</label>
            <input type="number" id="qty" value="1" min="1" max="99">
          </div>
          <button class="btn btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    `;
  } catch {
    el.innerHTML = '<div class="empty-state"><h3>Failed to load product</h3></div>';
  }
}

async function addToCart(productId) {
  const qty = parseInt(document.getElementById('qty')?.value || 1);
  const data = await api('/api/cart/add', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity: qty })
  });
  if (data.error) {
    showToast(data.error, true);
  } else {
    showToast('Added to cart!');
    updateCartCount();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  loadProductDetail();
});
