async function loadOrders() {
  const el = document.getElementById('ordersContent');
  if (!el) return;
  try {
    const auth = await api('/api/auth/me');
    if (!auth.user) {
      el.innerHTML = '<div class="empty-state"><h3>Please login to view orders</h3><p><a href="/login.html">Login</a></p></div>';
      return;
    }
    const orders = await api('/api/orders');
    if (orders.length === 0) {
      el.innerHTML = '<div class="empty-state"><h3>No orders yet</h3><p><a href="/">Start shopping</a></p></div>';
      return;
    }
    el.innerHTML = orders.map(order => `
      <div class="order-card">
        <div class="order-header">
          <span><strong>Order #${order.id}</strong></span>
          <span>${new Date(order.createdAt).toLocaleDateString()}</span>
          <span class="status ${order.status}">${order.status}</span>
        </div>
        <div class="order-items">
          ${order.items.map(item => `
            <div class="order-item">
              <img src="${item.image || 'https://via.placeholder.com/50?text=Item'}" alt="${item.name}">
              <span>${item.name} x ${item.quantity}</span>
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          `).join('')}
        </div>
        <div class="order-total">Total: $${order.total.toFixed(2)}</div>
      </div>
    `).join('');
  } catch {
    el.innerHTML = '<div class="empty-state"><h3>Failed to load orders</h3></div>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadOrders();
});
