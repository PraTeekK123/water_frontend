const cartItems = [];
const cartItemsList = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');

document.querySelectorAll('.product-card').forEach(card => {
  const minusBtn = card.querySelector('.quantity-selector button:first-child');
  const plusBtn = card.querySelector('.quantity-selector button:last-child');
  const quantityDisplay = card.querySelector('.quantity-selector span');

  minusBtn.addEventListener('click', (e) => {
    e.preventDefault();
    let qty = parseInt(quantityDisplay.innerText);
    if (qty > 1) {
      qty -= 1;
      quantityDisplay.innerText = qty;
    }
  });

  plusBtn.addEventListener('click', (e) => {
    e.preventDefault();
    let qty = parseInt(quantityDisplay.innerText);
    qty += 1;
    quantityDisplay.innerText = qty;
  });

  const addToCartBtn = card.querySelector('.add-btn');
  addToCartBtn.addEventListener('click', (e) => {
    e.preventDefault();

    const productName = card.querySelector('h3').innerText;
    const volume = card.querySelector('.volume').innerText;
    const quantity = Math.max(1, parseInt(quantityDisplay.innerText));
    const price = parseInt(card.querySelector('.price').innerText.replace('₹', ''));

    quantityDisplay.innerText = quantity;

    const existingItem = cartItems.find(item => item.name === productName && item.volume === volume);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cartItems.push({ name: productName, volume, price, quantity });
    }

    renderCart();
    quantityDisplay.innerText = 1;
  });
});

function renderCart() {
  cartItemsList.innerHTML = '';
  let total = 0;

  cartItems.forEach((item, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${item.quantity} × ${item.name} (${item.volume}) - ₹${item.quantity * item.price}
      <button class="remove-btn" data-index="${index}">🗑️</button>
    `;
    cartItemsList.appendChild(li);
    total += item.quantity * item.price;
  });

  cartTotalEl.textContent = `Total: ₹${total}`;

  if (cartItemsList.parentElement) {
    cartItemsList.parentElement.style.display = 'block';
  }

  const removeButtons = document.querySelectorAll('.remove-btn');
  removeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const index = parseInt(button.getAttribute('data-index'));
      cartItems.splice(index, 1);
      renderCart();
    });
  });
}

// Location drop-down menu
const locationSelect = document.getElementById('location-select');
if (locationSelect) {
  locationSelect.addEventListener('change', () => {
    const statusSpan = document.querySelector('.location .status');
    const selected = locationSelect.value;

    const serviceableLocations = [
      "Gaur City Mall",
      "Golf Homes Society",
      "Galaxy Blue Sapphire Plaza"
    ];

    if (serviceableLocations.includes(selected)) {
      statusSpan.textContent = "Serviceable";
      statusSpan.style.color = "green";
    } else {
      statusSpan.textContent = "Not Serviceable";
      statusSpan.style.color = "red";
    }
  });
}

// ✅ SAFELY add listener for "Place Your Order" button
document.addEventListener('DOMContentLoaded', () => {
  const placeOrderBtn = document.getElementById('place-order-btn'); // <--- Must match button's ID
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', () => {
      if (cartItems.length === 0) {
        alert("Your cart is empty. Please add items before placing an order.");
        return;
      }

      // Save cart to localStorage to access it on checkout.html
      localStorage.setItem('cartItems', JSON.stringify(cartItems));

      // Redirect to checkout page
      window.location.href = 'checkout.html';
    });
  }
});
