async function loadCart() {
  const el = document.getElementById('cartContent');
  if (!el) return;
  try {
    const cart = await api('/api/cart');
    if (cart.length === 0) {
      el.innerHTML = '<div class="empty-state"><h3>Your cart is empty</h3><p><a href="/">Browse products</a></p></div>';
      return;
    }
    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    el.innerHTML = `
      <div class="cart-page">
        ${cart.map(item => `
          <div class="cart-item">
            <img src="${item.image || 'https://via.placeholder.com/80?text=Item'}" alt="${item.name}">
            <div class="item-info">
              <h4>${item.name}</h4>
              <div class="item-price">$${item.price.toFixed(2)}</div>
            </div>
            <div class="item-actions">
              <input type="number" value="${item.quantity}" min="0" max="99"
                onchange="updateCartItem(${item.productId}, this.value)">
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
              <button class="btn btn-danger btn-sm" onclick="removeCartItem(${item.productId})">Remove</button>
            </div>
          </div>
        `).join('')}
        <div class="cart-summary">
          <div class="total">Total: $${total.toFixed(2)}</div>
          <button class="btn btn-danger btn-sm" onclick="clearCart()">Clear Cart</button>
          <a href="/checkout.html" class="btn btn-success">Proceed to Checkout</a>
        </div>
      </div>
    `;
  } catch {
    el.innerHTML = '<div class="empty-state"><h3>Failed to load cart</h3></div>';
  }
}

async function loadCheckout() {
  const el = document.getElementById('checkoutContent');
  if (!el) return;
  try {
    const auth = await api('/api/auth/me');
    if (!auth.user) {
      el.innerHTML = '<div class="empty-state"><h3>Please login to checkout</h3><p><a href="/login.html">Login</a></p></div>';
      return;
    }
    const cart = await api('/api/cart');
    if (cart.length === 0) {
      el.innerHTML = '<div class="empty-state"><h3>Your cart is empty</h3><p><a href="/">Browse products</a></p></div>';
      return;
    }
    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    el.innerHTML = `
      <div class="cart-page">
        ${cart.map(item => `
          <div class="cart-item">
            <img src="${item.image || 'https://via.placeholder.com/80?text=Item'}" alt="${item.name}">
            <div class="item-info">
              <h4>${item.name}</h4>
              <div class="item-price">$${item.price.toFixed(2)} x ${item.quantity}</div>
            </div>
            <div class="item-actions">
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          </div>
        `).join('')}
        <div class="cart-summary">
          <div class="total">Total: $${total.toFixed(2)}</div>
          <button class="btn btn-success" onclick="placeOrder()">Place Order</button>
        </div>
      </div>
    `;
  } catch {
    el.innerHTML = '<div class="empty-state"><h3>Something went wrong</h3></div>';
  }
}

async function updateCartItem(productId, quantity) {
  quantity = parseInt(quantity);
  if (quantity <= 0) {
    await removeCartItem(productId);
    return;
  }
  await api('/api/cart/update', {
    method: 'PUT',
    body: JSON.stringify({ productId, quantity })
  });
  loadCart();
  updateCartCount();
}

async function removeCartItem(productId) {
  await api(`/api/cart/remove/${productId}`, { method: 'DELETE' });
  showToast('Item removed');
  loadCart();
  updateCartCount();
}

async function clearCart() {
  await api('/api/cart/clear', { method: 'DELETE' });
  showToast('Cart cleared');
  loadCart();
  updateCartCount();
}

async function placeOrder() {
  const data = await api('/api/orders', { method: 'POST' });
  if (data.error) {
    showToast(data.error, true);
  } else {
    showToast('Order placed successfully!');
    setTimeout(() => window.location.href = '/orders.html', 1000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  loadCheckout();
});
