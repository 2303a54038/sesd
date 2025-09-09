// ========== 1. PRODUCT DATA ==========
const PRODUCTS = [
  {
    id: 1,
    name: "Wireless Headphones",
    desc: "Noise-cancelling headphones with long battery life.",
    price: 149.99,
    img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 2,
    name: "Smart Watch",
    desc: "Heart rate, fitness tracking, and notifications.",
    price: 99.99,
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 3,
    name: "Bluetooth Speaker",
    desc: "Water-resistant, portable speaker with rich sound.",
    price: 59.99,
    img: "https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=crop&w=500&q=80"
  }
];

// ========== 2. ABSTRACT FACTORY INTERFACES ==========
class AbstractShipping {
  getName() { throw "Not implemented"; }
  getPrice(cart) { throw "Not implemented"; }
  getDescription() { throw "Not implemented"; }
  getIcon() { throw "Not implemented"; }
}

class AbstractShippingFactory {
  createShipping() { throw "Not implemented"; }
}

// ========== 3. CONCRETE SHIPPING SERVICES ==========
class StandardShipping extends AbstractShipping {
  getName() { return "Standard Shipping"; }
  getPrice(cart) {
    // $5 flat fee; free over $200
    const total = cart.reduce((sum, p) => sum + p.price * p.qty, 0);
    return total > 200 ? 0 : 5;
  }
  getDescription() { return "Delivers in 5-7 days. Free for orders over $200."; }
  getIcon() { return "https://cdn-icons-png.flaticon.com/512/2203/2203187.png"; }
}

class ExpressShipping extends AbstractShipping {
  getName() { return "Express Shipping"; }
  getPrice(cart) {
    // $15 flat fee or $7.5 if over $200
    const total = cart.reduce((sum, p) => sum + p.price * p.qty, 0);
    return total > 200 ? 7.5 : 15;
  }
  getDescription() { return "Delivery in 1-2 days nationwide."; }
  getIcon() { return "https://cdn-icons-png.flaticon.com/512/4403/4403817.png"; }
}

// ========== 4. FACTORIES ==========
class ShippingFactory extends AbstractShippingFactory {
  constructor(type) {
    super();
    this.type = type || "standard";
  }
  createShipping() {
    if (this.type === "express")
      return new ExpressShipping();
    return new StandardShipping();
  }
}

// ========== 5. CART MANAGEMENT ==========
let cart = [];
const productsDiv = document.getElementById("products");
const cartSection = document.getElementById("cartSection");
const cartTable = document.getElementById("cartTable");
const shippingSection = document.getElementById("shippingSection");

// Render products
function renderProducts() {
  productsDiv.innerHTML = "";
  PRODUCTS.forEach(p => {
    productsDiv.innerHTML += `
      <div class="product-card">
        <img src="${p.img}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="price">$${p.price.toFixed(2)}</div>
        <button onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    `;
  });
}

// Add product to cart
window.addToCart = function(pid) {
  const prod = PRODUCTS.find(p => p.id === pid);
  const existing = cart.find(p => p.id === pid);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...prod, qty: 1 });
  }
  renderCart();
};

// Render cart
function renderCart() {
  if (!cart.length) {
    cartSection.style.display = "none";
    return;
  }
  cartSection.style.display = "block";
  let out = `
    <tr>
      <th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th><th></th>
    </tr>
  `;
  cart.forEach((item, idx) => {
    out += `
      <tr>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>$${item.price.toFixed(2)}</td>
        <td>$${(item.price*item.qty).toFixed(2)}</td>
        <td><button style="background:#c0392b;padding:3px 8px" onclick="removeFromCart(${idx})">X</button></td>
      </tr>
    `;
  });
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  out += `
    <tr>
      <th colspan="3" style="text-align:right">Total:</th>
      <th colspan="2">$${total.toFixed(2)}</th>
    </tr>
  `;
  cartTable.innerHTML = out;
}

window.removeFromCart = function(idx) {
  cart.splice(idx, 1);
  renderCart();
};

// ========== 6. CHECKOUT AND SHIPPING ==========
document.getElementById("checkoutBtn").onclick = function() {
  // Choose StandardShipping via Abstract Factory
  const shippingFactory = new ShippingFactory("standard");
  const shipping = shippingFactory.createShipping();
  const shippingCost = shipping.getPrice(cart);
  const icon = shipping.getIcon();

  shippingSection.innerHTML = `
    <h3><img class="service-img" src="${icon}" alt="" />${shipping.getName()}</h3>
    <p>${shipping.getDescription()}</p>
    <p><b>Shipping Cost:</b> $${shippingCost.toFixed(2)}</p>
    <p><b>Grand Total:</b> $${(cart.reduce((s, p) => s + p.price * p.qty, 0) + shippingCost).toFixed(2)}</p>
    <p>Thank you for shopping!</p>
  `;
  shippingSection.style.display = "block";
};

renderProducts();
renderCart();
