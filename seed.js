const { getDb, saveDb } = require('./database');

async function seed() {
  const db = await getDb();

  db.run(`DELETE FROM order_items`);
  db.run(`DELETE FROM orders`);
  db.run(`DELETE FROM products`);
  db.run(`DELETE FROM users`);

  const products = [
    { name: 'Wireless Headphones', description: 'Premium noise-cancelling wireless headphones with 30-hour battery life and crystal-clear audio.', price: 79.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', category: 'Electronics' },
    { name: 'Smart Watch', description: 'Feature-packed smartwatch with heart rate monitor, GPS, and 7-day battery life.', price: 199.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', category: 'Electronics' },
    { name: 'Canvas Backpack', description: 'Durable and stylish canvas backpack with padded laptop compartment.', price: 49.99, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', category: 'Accessories' },
    { name: 'Running Shoes', description: 'Lightweight and responsive running shoes with superior cushioning.', price: 89.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', category: 'Sports' },
    { name: 'Coffee Maker', description: 'Programmable 12-cup coffee maker with built-in grinder and thermal carafe.', price: 129.99, image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400', category: 'Home' },
    { name: 'E-Reader', description: 'Lightweight e-reader with high-resolution display and weeks-long battery life.', price: 139.99, image: 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?w=400', category: 'Electronics' },
    { name: 'Yoga Mat', description: 'Non-slip premium yoga mat with alignment lines and carrying strap.', price: 34.99, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', category: 'Sports' },
    { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness, color temperature, and USB charging port.', price: 44.99, image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400', category: 'Home' },
    { name: 'Sunglasses', description: 'Polarized UV400 protection sunglasses with lightweight titanium frame.', price: 59.99, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', category: 'Accessories' },
    { name: 'Bluetooth Speaker', description: 'Portable waterproof Bluetooth speaker with 360-degree sound and 12-hour playtime.', price: 39.99, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', category: 'Electronics' },
    { name: 'Leather Wallet', description: 'Genuine leather bifold wallet with RFID blocking and multiple card slots.', price: 29.99, image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400', category: 'Accessories' },
    { name: 'Water Bottle', description: 'Insulated stainless steel water bottle that keeps drinks cold for 24 hours.', price: 24.99, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400', category: 'Sports' }
  ];

  for (const p of products) {
    db.run(`INSERT INTO products (name, description, price, image, category) VALUES ('${p.name}', '${p.description}', ${p.price}, '${p.image}', '${p.category}')`);
  }

  saveDb();
  console.log('Database seeded with 12 products!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
