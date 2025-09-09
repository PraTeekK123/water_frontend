document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('checkout-form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.elements['name'].value.trim();
    const email = form.elements['email'].value.trim();
    const address = form.elements['address'].value.trim();
    const location = form.elements['location'].value.trim();
    const phone = form.elements['phone'].value.trim();
    const paymentType = form.elements['paymentType'].value.trim();
    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');

    if (!name || !email || !address || !location || !phone || !paymentType || cartItems.length === 0) {
      alert('❗ Please fill all fields and ensure cart is not empty.');
      return;
    }

    const orderData = { name, email, address, location, phone, paymentType, cart: cartItems };
    console.log("📤 Sending order to /api/order", orderData);

    // WhatsApp number of delivery boy with country code (no + or 00)

    try {
      // Submit order data to backend
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      const result = await res.json();

      if (res.ok && result.success) {
        if (paymentType === 'COD') {
          // COD selected: show success popup + WhatsApp notification + redirect
          Swal.fire({
            icon: 'success',
            title: 'Order placed successfully! Please pay on delivery.',
            showConfirmButton: true,
            timer: 3000
          }).then(() => {
            sendOrderToWhatsApp();
            localStorage.removeItem('cartItems');
            window.location.href = '/order-confirmation.html';
          });
        } else {
          // Online payment: create Razorpay order and open payment popup
          let totalAmount = 0;
          cartItems.forEach(item => {
            totalAmount += item.price * item.quantity;
          });
          const amountInPaise = totalAmount * 100;

          const paymentRes = await fetch('/api/create-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: amountInPaise })
          });

          const paymentOrder = await paymentRes.json();

          if (!paymentRes.ok || !paymentOrder.id) {
            alert('❌ Failed to initiate payment. Please try again.');
            return;
          }

          var options = {
            key: 'rzp_test_RFTyfQa5g2fUDY', // Your Razorpay key ID
            amount: paymentOrder.amount,
            currency: paymentOrder.currency,
            name: 'Your Company Name',
            description: 'Order Payment',
            order_id: paymentOrder.id,
            handler: function (response) {
              Swal.fire({
                icon: 'success',
                title: 'Payment successful!',
                showConfirmButton: true,
                timer: 3000
              }).then(() => {
                sendOrderToWhatsApp();
                localStorage.removeItem('cartItems');
                window.location.href = '/order-confirmation.html';
              });
            },
            prefill: {
              name: name,
              email: email,
              contact: phone
            },
            theme: { color: '#3399cc' }
          };

          var rzp1 = new Razorpay(options);
          rzp1.open();
        }
      } else {
        alert('❌ ' + (result.message || 'Unknown server error'));
        console.error('❌ Server Error:', result);
      }
    } catch (error) {
      console.error("❌ Network error or fetch failed:", error);
      alert('❌ Failed to submit order. Please try again.');
    }
  });
});
