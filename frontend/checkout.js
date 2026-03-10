// const API_URL = 'http://localhost:5000/api';
// let cart = JSON.parse(localStorage.getItem('agrifresh_cart')) || [];
// let products = [];
// let checkoutTotals = { subtotal: 0, shipping: 0, total: 0 };

// // 1. Initialize Page & Fetch Products to guarantee accurate pricing
// async function initCheckoutPage() {
//     if (cart.length === 0) {
//         alert("Your cart is empty! Redirecting to home.");
//         window.location.href = '/';
//         return;
//     }
//     try {
//         const res = await fetch(`${API_URL}/products`);
//         products = await res.json();
//         renderOrderSummary();
//     } catch (error) {
//         console.error("Failed to fetch products");
//     }
// }

// // 2. Render Order Summary Sidebar
// function renderOrderSummary() {
//     const list = document.getElementById('checkoutItemsList');
//     let html = '';
//     let subtotal = 0;

//     cart.forEach(item => {
//         const p = products.find(prod => prod._id === item.id);
//         if (!p) return;
//         subtotal += p.price * item.qty;
        
//         // Find image or fallback to icon logic
//         const hasImage = p.images && p.images.length > 0 && p.images[0] !== 'placeholder.jpg';
//         const imgHtml = hasImage ? `<img src="${p.images[0]}" style="width:50px; height:50px; object-fit:contain; border-radius:6px; border:1px solid #eee;" onerror="this.style.display='none'">` : `<div style="width:50px; height:50px; background:#e8f5e9; border-radius:6px; display:flex; align-items:center; justify-content:center; color:#2E7D32;"><i class="fas fa-box"></i></div>`;

//         html += `
//             <div class="summary-item" style="display:flex; gap:15px; align-items:center;">
//                 ${imgHtml}
//                 <div style="flex:1;">
//                     <div class="summary-item-title">${p.title}</div>
//                     <small style="color:#78909c;">Qty: ${item.qty}</small>
//                 </div>
//                 <div class="summary-item-price">Rs ${(p.price * item.qty).toLocaleString('en-IN')}</div>
//             </div>
//         `;
//     });

//     list.innerHTML = html;
//     checkoutTotals.subtotal = subtotal;
//     checkoutTotals.shipping = subtotal > 999 ? 0 : 99; // Free shipping over 999
//     checkoutTotals.total = subtotal + checkoutTotals.shipping;

//     document.getElementById('summarySubtotal').textContent = `Rs ${checkoutTotals.subtotal.toLocaleString('en-IN')}`;
//     document.getElementById('summaryShipping').textContent = checkoutTotals.shipping === 0 ? 'FREE' : `Rs ${checkoutTotals.shipping}`;
//     document.getElementById('summaryTotal').textContent = `Rs ${checkoutTotals.total.toLocaleString('en-IN')}`;
//     document.getElementById('payBtnAmount').textContent = `Rs ${checkoutTotals.total.toLocaleString('en-IN')}`;
// }

// // 3. UI Interactions (Stepper & Mock Card Typing)
// document.getElementById('shippingForm').addEventListener('submit', (e) => {
//     e.preventDefault();
//     document.getElementById('step-shipping').style.display = 'none';
//     document.getElementById('step-payment').style.display = 'block';
//     document.getElementById('step1-indicator').classList.add('completed');
//     document.getElementById('step2-indicator').classList.add('active');
// });

// document.getElementById('backToShippingBtn').addEventListener('click', () => {
//     document.getElementById('step-payment').style.display = 'none';
//     document.getElementById('step-shipping').style.display = 'block';
//     document.getElementById('step2-indicator').classList.remove('active');
//     document.getElementById('step1-indicator').classList.remove('completed');
// });

// // Live update mock credit card visually
// document.getElementById('payCardNum').addEventListener('input', (e) => {
//     let val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
//     e.target.value = val; 
//     document.getElementById('displayCardNum').textContent = val || '#### #### #### ####';
// });
// document.getElementById('payCardName').addEventListener('input', (e) => {
//     document.getElementById('displayCardName').textContent = e.target.value.toUpperCase() || 'YOUR NAME';
// });
// document.getElementById('payCardExp').addEventListener('input', (e) => {
//     let val = e.target.value.replace(/\D/g, '');
//     if (val.length > 2) val = val.substring(0,2) + '/' + val.substring(2,4);
//     e.target.value = val; 
//     document.getElementById('displayCardExp').textContent = val || 'MM/YY';
// });

// // 4. Submit Order to Backend API
// document.getElementById('paymentForm').addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const btn = document.getElementById('processPaymentBtn');
//     btn.innerHTML = 'Processing...'; btn.disabled = true;

//     // Compile the data for MongoDB
//     const orderData = {
//         orderItems: cart.map(item => {
//             const p = products.find(prod => prod._id === item.id);
//             return { name: p.title, qty: item.qty, price: p.price, product: p._id };
//         }),
//         shippingAddress: {
//             fullName: document.getElementById('shipName').value,
//             phone: document.getElementById('shipPhone').value,
//             address: document.getElementById('shipAddress').value,
//             city: document.getElementById('shipCity').value,
//             postalCode: document.getElementById('shipPin').value
//         },
//         itemsPrice: checkoutTotals.subtotal,
//         shippingPrice: checkoutTotals.shipping,
//         totalPrice: checkoutTotals.total,
//         user: localStorage.getItem('agrifresh_user_name') || 'Guest'
//     };

//     try {
//         const res = await fetch(`${API_URL}/orders`, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(orderData)
//         });
        
//         if (!res.ok) throw new Error('Payment Failed');
//         const savedOrder = await res.json();

//         // Hide forms, show success receipt
//         document.getElementById('step-payment').style.display = 'none';
//         document.getElementById('orderSummaryColumn').style.display = 'none'; 
//         document.getElementById('step-receipt').style.display = 'block';
//         document.getElementById('step2-indicator').classList.add('completed');
//         document.getElementById('step3-indicator').classList.add('active', 'completed');

//         // Populate receipt data from MongoDB response
//         document.getElementById('receiptId').textContent = savedOrder._id;
//         document.getElementById('receiptDate').textContent = new Date().toLocaleDateString();
//         document.getElementById('receiptTotal').textContent = `Rs ${savedOrder.totalPrice.toLocaleString('en-IN')}`;
//         document.getElementById('receiptAddress').textContent = `${savedOrder.shippingAddress.fullName}, ${savedOrder.shippingAddress.address}, ${savedOrder.shippingAddress.city} - ${savedOrder.shippingAddress.postalCode}`;

//         // Clear local cart
//         localStorage.removeItem('agrifresh_cart');

//     } catch (err) {
//         alert("Payment failed. Please check your connection and try again.");
//         btn.innerHTML = 'Pay'; btn.disabled = false;
//     }
// });

// document.addEventListener('DOMContentLoaded', initCheckoutPage);

const API_URL = 'http://localhost:5000/api';
let cart = JSON.parse(localStorage.getItem('agrifresh_cart')) || [];
let products = [];
let checkoutTotals = { subtotal: 0, shipping: 0, total: 0 };
let selectedPaymentMethod = 'Card'; // Default

// 1. Initialize Page
async function initCheckoutPage() {
    if (cart.length === 0) {
        alert("Your cart is empty! Redirecting to home.");
        window.location.href = '/';
        return;
    }
    try {
        const res = await fetch(`${API_URL}/products`);
        products = await res.json();
        renderOrderSummary();
    } catch (error) {
        console.error("Failed to fetch products");
    }
}

// 2. Render Sidebar Summary
function renderOrderSummary() {
    const list = document.getElementById('checkoutItemsList');
    let html = '', subtotal = 0;

    cart.forEach(item => {
        const p = products.find(prod => prod._id === item.id);
        if (!p) return;
        subtotal += p.price * item.qty;
        const hasImage = p.images && p.images.length > 0 && p.images[0] !== 'placeholder.jpg';
        const imgHtml = hasImage ? `<img src="${p.images[0]}" style="width:50px; height:50px; object-fit:contain; border-radius:6px; border:1px solid #eee;">` : `<div style="width:50px; height:50px; background:#e8f5e9; border-radius:6px; display:flex; align-items:center; justify-content:center; color:#2E7D32;"><i class="fas fa-box"></i></div>`;

        html += `
            <div class="summary-item" style="display:flex; gap:15px; align-items:center;">
                ${imgHtml}
                <div style="flex:1;">
                    <div class="summary-item-title">${p.title}</div>
                    <small style="color:#78909c;">Qty: ${item.qty}</small>
                </div>
                <div class="summary-item-price">Rs ${(p.price * item.qty).toLocaleString('en-IN')}</div>
            </div>`;
    });

    list.innerHTML = html;
    checkoutTotals.subtotal = subtotal;
    checkoutTotals.shipping = subtotal > 999 ? 0 : 99; 
    checkoutTotals.total = subtotal + checkoutTotals.shipping;

    document.getElementById('summarySubtotal').textContent = `Rs ${checkoutTotals.subtotal.toLocaleString('en-IN')}`;
    document.getElementById('summaryShipping').textContent = checkoutTotals.shipping === 0 ? 'FREE' : `Rs ${checkoutTotals.shipping}`;
    document.getElementById('summaryTotal').textContent = `Rs ${checkoutTotals.total.toLocaleString('en-IN')}`;
}

// 3. UI Navigation (Stepper)
document.getElementById('shippingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('step-shipping').style.display = 'none';
    document.getElementById('step-payment').style.display = 'block';
    document.getElementById('step1-indicator').classList.add('completed');
    document.getElementById('step2-indicator').classList.add('active');
});

document.getElementById('backToShippingBtn').addEventListener('click', () => {
    document.getElementById('step-payment').style.display = 'none';
    document.getElementById('step-shipping').style.display = 'block';
    document.getElementById('step2-indicator').classList.remove('active');
    document.getElementById('step1-indicator').classList.remove('completed');
});

// 4. Payment Methods Tab Logic
const payTabs = document.querySelectorAll('.pay-method');
const views = {
    'card': document.getElementById('card-view'),
    'upi': document.getElementById('upi-view'),
    'cod': document.getElementById('cod-view')
};
// Inputs that need required toggling
const cardInputs = [document.getElementById('payCardNum'), document.getElementById('payCardName'), document.getElementById('payCardExp'), document.getElementById('payCardCvv')];

payTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Update active class
        payTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        selectedPaymentMethod = tab.dataset.method.toUpperCase();

        // Hide all views, show selected
        Object.values(views).forEach(v => v.style.display = 'none');
        views[tab.dataset.method].style.display = 'block';

        // Toggle 'required' attributes so form submits properly
        if (tab.dataset.method === 'card') {
            cardInputs.forEach(i => i.setAttribute('required', 'true'));
            document.getElementById('processPaymentBtn').innerHTML = '<i class="fas fa-lock"></i> Pay Securely';
        } else {
            cardInputs.forEach(i => i.removeAttribute('required'));
            document.getElementById('processPaymentBtn').innerHTML = tab.dataset.method === 'cod' ? '<i class="fas fa-check"></i> Place Order' : '<i class="fas fa-shield-alt"></i> Verify & Pay';
        }
    });
});

// Mock Card Typing
document.getElementById('payCardNum').addEventListener('input', e => {
    let val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
    e.target.value = val; document.getElementById('displayCardNum').textContent = val || '#### #### #### ####';
});
document.getElementById('payCardName').addEventListener('input', e => {
    document.getElementById('displayCardName').textContent = e.target.value.toUpperCase() || 'YOUR NAME';
});
document.getElementById('payCardExp').addEventListener('input', e => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 2) val = val.substring(0,2) + '/' + val.substring(2,4);
    e.target.value = val; document.getElementById('displayCardExp').textContent = val || 'MM/YY';
});

// 5. Submit Order & Render Receipt
document.getElementById('paymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('processPaymentBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...'; btn.disabled = true;

    // Compile Data
    const orderData = {
        orderItems: cart.map(item => {
            const p = products.find(prod => prod._id === item.id);
            return { name: p.title, qty: item.qty, price: p.price, product: p._id };
        }),
        shippingAddress: {
            fullName: document.getElementById('shipName').value,
            phone: document.getElementById('shipPhone').value,
            address: document.getElementById('shipAddress').value,
            city: document.getElementById('shipCity').value,
            postalCode: document.getElementById('shipPin').value
        },
        paymentMethod: selectedPaymentMethod,
        itemsPrice: checkoutTotals.subtotal,
        shippingPrice: checkoutTotals.shipping,
        totalPrice: checkoutTotals.total,
        user: localStorage.getItem('agrifresh_user_name') || 'Guest'
    };

    try {
        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData)
        });
        if (!res.ok) throw new Error('Failed');
        const savedOrder = await res.json();

        // ---- POPULATE PREMIUM RECEIPT ----
        document.getElementById('receiptId').textContent = '#' + savedOrder._id.substring(0, 8).toUpperCase();
        document.getElementById('receiptDate').textContent = new Date().toLocaleString();
        document.getElementById('receiptMethod').textContent = selectedPaymentMethod;
        
        // Render itemized list in receipt
        let itemsHtml = '';
        orderData.orderItems.forEach(item => {
            itemsHtml += `
                <div class="r-item">
                    <span class="r-item-name">${item.qty}x ${item.name}</span>
                    <span>Rs ${(item.price * item.qty).toLocaleString('en-IN')}</span>
                </div>`;
        });
        document.getElementById('receiptItemsContainer').innerHTML = itemsHtml;

        document.getElementById('receiptSub').textContent = `Rs ${savedOrder.itemsPrice.toLocaleString('en-IN')}`;
        document.getElementById('receiptShip').textContent = savedOrder.shippingPrice === 0 ? 'FREE' : `Rs ${savedOrder.shippingPrice}`;
        document.getElementById('receiptTotal').textContent = `Rs ${savedOrder.totalPrice.toLocaleString('en-IN')}`;
        document.getElementById('receiptAddress').innerHTML = `${savedOrder.shippingAddress.fullName}<br>${savedOrder.shippingAddress.address}<br>${savedOrder.shippingAddress.city} - ${savedOrder.shippingAddress.postalCode}<br>Ph: ${savedOrder.shippingAddress.phone}`;

        // Change View
        document.getElementById('step-payment').style.display = 'none';
        document.getElementById('orderSummaryColumn').style.display = 'none'; 
        document.getElementById('step-receipt').style.display = 'block';
        document.getElementById('step2-indicator').classList.add('completed');
        document.getElementById('step3-indicator').classList.add('active', 'completed');

        // Clear local cart
        localStorage.removeItem('agrifresh_cart');

    } catch (err) {
        alert("Payment failed. Please try again.");
        btn.innerHTML = originalText; btn.disabled = false;
    }
});

document.addEventListener('DOMContentLoaded', initCheckoutPage);
