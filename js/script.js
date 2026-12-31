const CART_STORAGE_KEY = "luxex-cart";

function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(cart)
      ? cart.filter((item) => item && typeof item.id === "string" && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Keep the current page usable if browser storage is unavailable.
  }
  updateCartBadge(cart);
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function updateCartBadge(cart = readCart()) {
  const badge = document.querySelector("[data-cart-count]");
  if (!badge) return;
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = String(count);
  badge.setAttribute("aria-label", `${count} ${count === 1 ? "item" : "items"} in cart`);
}

function renderCart() {
  const root = document.querySelector("[data-cart-page]");
  if (!root) return;

  const cart = readCart();
  if (!cart.length) {
    root.innerHTML = '<p class="cart-empty">Your cart is empty.</p><a class="btn" href="products.html">Explore the collection</a>';
    return;
  }

  const rows = cart.map((item) => `
    <article class="cart-item" data-cart-item="${item.id}">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-info"><h3>${item.name}</h3><p>${formatPrice(item.price)} each</p></div>
      <label class="cart-quantity">Quantity
        <input type="number" min="1" step="1" value="${item.quantity}" data-cart-quantity="${item.id}" aria-label="Quantity for ${item.name}">
      </label>
      <strong class="cart-line-total">${formatPrice(item.price * item.quantity)}</strong>
      <button class="cart-remove" type="button" data-cart-remove="${item.id}" aria-label="Remove ${item.name} from cart">Remove</button>
    </article>`).join("");
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  root.innerHTML = `<div class="cart-items">${rows}</div><div class="cart-summary"><strong>Subtotal</strong><strong>${formatPrice(total)}</strong></div><p class="cart-note">Shipping and taxes are calculated at checkout.</p>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const navbarContainer = document.querySelector(".navbar .container");
  if (navbarContainer && !document.querySelector(".cart-link")) {
    const link = document.createElement("a");
    link.className = "cart-link";
    link.href = "cart.html";
    link.setAttribute("aria-label", "Shopping cart");
    link.innerHTML = 'Cart <span class="cart-count" data-cart-count>0</span>';
    navbarContainer.append(link);
  }
  updateCartBadge();

  const contactForm = document.querySelector(".contact-form form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      const email = document.getElementById("email").value.trim();
      if (!document.getElementById("name").value.trim() || !email || !document.getElementById("message").value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        event.preventDefault();
        alert("Please enter your name, a valid email address, and a message.");
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const hamburger = document.querySelector(".hamburger");
  const navbar = document.querySelector(".navbar");
  if (hamburger && navbar) hamburger.addEventListener("click", () => navbar.classList.toggle("active"));

  const addToCartButton = document.querySelector(".btn.add-to-cart");
  if (addToCartButton) {
    addToCartButton.addEventListener("click", () => {
      const detail = addToCartButton.closest(".product-detail");
      const name = detail.querySelector(".product-info h1").textContent.trim();
      const price = Number(detail.querySelector(".product-info .price").textContent.replace(/[^\d.]/g, ""));
      const image = detail.querySelector(".product-images img").getAttribute("src");
      const id = location.pathname.split("/").pop().replace(/^product-/, "").replace(/\.html$/, "");
      const cart = readCart();
      const existing = cart.find((item) => item.id === id);
      if (existing) existing.quantity += 1;
      else cart.push({ id, name, price, image, quantity: 1 });
      saveCart(cart);
      addToCartButton.textContent = existing ? "Add Another" : "Added to Cart";
      addToCartButton.setAttribute("aria-live", "polite");
    });
  }

  renderCart();
  const cartPage = document.querySelector("[data-cart-page]");
  if (cartPage) {
    cartPage.addEventListener("change", (event) => {
      const input = event.target.closest("[data-cart-quantity]");
      if (!input) return;
      const quantity = Math.max(1, Math.floor(Number(input.value) || 1));
      const cart = readCart();
      const item = cart.find((entry) => entry.id === input.dataset.cartQuantity);
      if (item) item.quantity = quantity;
      saveCart(cart);
      renderCart();
    });
    cartPage.addEventListener("click", (event) => {
      const button = event.target.closest("[data-cart-remove]");
      if (!button) return;
      const cart = readCart().filter((item) => item.id !== button.dataset.cartRemove);
      saveCart(cart);
      renderCart();
    });
  }
});
