/* ============================================================
   AgriFresh - Complete MERN Stack Frontend JavaScript
   Features: DB Fetch, Auth, Checkout Redirect, Cart, Auto-Cleanup, All UI Features
   ============================================================ */

'use strict';

/* ============================================================
   GLOBAL VARIABLES & STATE
   ============================================================ */
let PRODUCTS = []; 
let cart = JSON.parse(localStorage.getItem('agrifresh_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('agrifresh_wishlist')) || [];
const API_URL = 'http://localhost:5000/api';

/* ============================================================
   FETCH DATA & SANITIZE STORAGE
   ============================================================ */
async function fetchProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        
        PRODUCTS = await response.json();
        
        // BUG FIX: Remove "Ghost" items from old static HTML days
        const validProductIds = PRODUCTS.map(p => p._id);
        cart = cart.filter(item => validProductIds.includes(item.id));
        wishlist = wishlist.filter(id => validProductIds.includes(id));
        saveCart(); 
        saveWishlist();
        
        // Populate UI
        populateAllSections();
        updateCartCount();
        updateWishlistCount();
        renderCartDrawer();
        renderWishlistDrawer();
    } catch (error) {
        console.error("Error loading products:", error);
        showToast('Error loading products from server.', 'error');
    }
}

/* ============================================================
   UTILITY FUNCTIONS & MAPS
   ============================================================ */
const CATEGORY_ICONS = {
    "seeds": "fa-seedling", "fertilizers": "fa-flask", "equipment": "fa-tools",
    "crop-protection": "fa-shield-alt", "irrigation": "fa-tint", "organic": "fa-leaf",
    "organic-farming": "fa-leaf", "growth-regulators": "fa-chart-line", "bulk": "fa-boxes"
};

const CATEGORY_LABELS = {
    "seeds": "Seeds", "fertilizers": "Fertilizers", "equipment": "Equipment",
    "crop-protection": "Crop Protection", "irrigation": "Irrigation", "organic": "Organic",
    "organic-farming": "Organic Farming", "growth-regulators": "Growth Regulators", "bulk": "Bulk Orders"
};

function saveCart() { localStorage.setItem('agrifresh_cart', JSON.stringify(cart)); updateCartCount(); }
function saveWishlist() { localStorage.setItem('agrifresh_wishlist', JSON.stringify(wishlist)); updateWishlistCount(); }
function getDiscount(original, current) { if(!original || !current) return 0; return Math.round(((original - current) / original) * 100); }
function formatPrice(price) { return 'Rs ' + price.toLocaleString('en-IN'); }

function generateStars(rating) {
    let html = '<div class="stars">';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) html += '<i class="fas fa-star star"></i>';
        else if (i - 0.5 <= rating) html += '<i class="fas fa-star-half-alt star"></i>';
        else html += '<i class="fas fa-star star empty"></i>';
    }
    return html + '</div>';
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if(!container) return;
    const icons = { success: 'fa-check-circle', warning: 'fa-exclamation-circle', error: 'fa-times-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type]} toast-icon"></i><span class="toast-message">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 3000);
}

/* ============================================================
   PRODUCT CARD RENDERER
   ============================================================ */
function createProductCard(product) {
    const productId = product._id; 
    const isInWishlist = wishlist.includes(productId);
    const isInCart = cart.some(item => item.id === productId);
    const discount = product.discountPercentage || getDiscount(product.originalPrice, product.price);
    const catSlug = product.category?.slug || product.category || 'seeds';

    let badgeClass = '';
    if (product.badge) {
        if (['New', 'Organic', 'Bio'].includes(product.badge)) badgeClass = 'new';
        else if (['Best Seller', 'Hot', 'Popular', 'Premium'].includes(product.badge)) badgeClass = 'hot';
    }

    const hasImage = product.images && product.images.length > 0 && product.images[0] !== 'placeholder.jpg';
    const imageHtml = hasImage 
        ? `<img src="${product.images[0]}" alt="${product.title}" class="real-product-image" loading="lazy" onerror="this.onerror=null;this.style.display='none';this.nextElementSibling.style.display='flex';" />
           <div class="product-img-placeholder" style="display:none;">
                <i class="fas ${product.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}"></i>
                <span>${product.quantityVolume || CATEGORY_LABELS[catSlug] || catSlug}</span>
           </div>`
        : `<div class="product-img-placeholder">
                <i class="fas ${product.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}"></i>
                <span>${product.quantityVolume || CATEGORY_LABELS[catSlug] || catSlug}</span>
           </div>`;

    return `
        <div class="product-card" data-product-id="${productId}">
            <div class="product-img">
                ${imageHtml}
                ${product.badge ? `<span class="product-badge ${badgeClass}">${product.badge}</span>` : `<span class="product-badge">-${discount}%</span>`}
                <button class="product-wishlist-btn ${isInWishlist ? 'active' : ''}" data-id="${productId}">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <span class="product-category-tag">${CATEGORY_LABELS[catSlug] || catSlug}</span>
                <h3 class="product-name" title="${product.title}">${product.title}</h3>
                <div class="product-rating">
                    ${generateStars(product.rating)}
                    <span class="rating-count">(${product.reviewsCount || 0})</span>
                </div>
                <div class="product-price-row">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <span class="product-original-price">${formatPrice(product.originalPrice)}</span>
                </div>
                <button class="add-to-cart-btn ${isInCart ? 'added' : ''}" data-id="${productId}">
                    <i class="fas ${isInCart ? 'fa-check' : 'fa-shopping-cart'}"></i>
                    ${isInCart ? 'Added to Cart' : 'Add to Cart'}
                </button>
            </div>
        </div>`;
}

function renderProductSection(containerId, products) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = products.map(p => createProductCard(p)).join('');
}

function populateAllSections() {
    const getByCategory = (slug) => PRODUCTS.filter(p => p.category?.slug === slug || p.category === slug);

    // Dynamic Section Population
    renderProductSection('bestSellersGrid', [...PRODUCTS].sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0)).slice(0, 10));
    renderProductSection('offersGrid', [...PRODUCTS].sort((a, b) => getDiscount(b.originalPrice, b.price) - getDiscount(a.originalPrice, a.price)).slice(0, 10));
    
    const newArrivals = PRODUCTS.filter(p => p.badge === 'New').slice(0, 10);
    if (newArrivals.length < 10) newArrivals.push(...PRODUCTS.slice(0, 10 - newArrivals.length));
    renderProductSection('newArrivalsGrid', newArrivals);

    renderProductSection('seedsGrid', getByCategory('seeds'));
    renderProductSection('equipmentGrid', getByCategory('equipment'));
    renderProductSection('fertilizersGrid', getByCategory('fertilizers'));
    renderProductSection('cropProtectionGrid', getByCategory('crop-protection'));
    renderProductSection('irrigationGrid', getByCategory('irrigation'));
    renderProductSection('organicGrid', getByCategory('organic-farming'));
    renderProductSection('growthGrid', getByCategory('growth-regulators'));
    renderProductSection('bulkGrid', getByCategory('bulk'));
}

/* ============================================================
   CART MANAGEMENT & CHECKOUT REDIRECT
   ============================================================ */
function addToCart(productId) {
    const product = PRODUCTS.find(p => p._id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) { existing.qty += 1; showToast(`Increased ${product.title} quantity`, 'success'); } 
    else { cart.push({ id: productId, qty: 1 }); showToast(`${product.title} added to cart!`, 'success'); }
    
    saveCart(); updateCartButtons(); renderCartDrawer();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart(); updateCartButtons(); renderCartDrawer();
    showToast('Item removed from cart', 'warning');
}

function updateCartQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) { removeFromCart(productId); return; }
    saveCart(); renderCartDrawer();
}

window.clearCart = function() {
    if (cart.length === 0) return;
    cart = []; saveCart(); updateCartButtons(); renderCartDrawer();
    showToast('Cart cleared completely.', 'warning');
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    ['topCartCount', 'cartCount', 'mobileCartCount', 'mobileBottomCartCount'].forEach(id => {
        const el = document.getElementById(id); if (el) el.textContent = totalItems;
    });
}

function updateCartButtons() {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        const inCart = cart.some(item => item.id === btn.dataset.id);
        btn.innerHTML = inCart ? '<i class="fas fa-check"></i> Added' : '<i class="fas fa-shopping-cart"></i> Add to Cart';
        btn.classList.toggle('added', inCart);
    });
}

function renderCartDrawer() {
    const body = document.getElementById('cartItems');
    const emptyMsg = document.getElementById('cartEmpty');
    const footer = document.getElementById('cartDrawerFooter');

    if (!body || !emptyMsg || !footer) return;

    if (cart.length === 0) {
        emptyMsg.style.display = 'flex'; body.innerHTML = ''; footer.style.display = 'none'; return;
    }

    emptyMsg.style.display = 'none'; footer.style.display = 'block';

    let subtotal = 0, html = '';
    cart.forEach(item => {
        const p = PRODUCTS.find(prod => prod._id === item.id);
        if (!p) return;
        subtotal += p.price * item.qty;
        const catSlug = p.category?.slug || p.category || 'seeds';
        
        const hasImage = p.images && p.images.length > 0 && p.images[0] !== 'placeholder.jpg';
        const imageHtml = hasImage 
            ? `<img src="${p.images[0]}" class="real-product-image" alt="${p.title}" onerror="this.onerror=null;this.outerHTML='<i class=\\\'fas ${p.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}\\\'></i>';" />`
            : `<i class="fas ${p.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}"></i>`;
        
        html += `
            <div class="cart-item" data-id="${p._id}">
                <div class="cart-item-img">${imageHtml}</div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${p.title}</div>
                    <div class="cart-item-price">${formatPrice(p.price)}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn cart-qty-minus" data-id="${p._id}"><i class="fas fa-minus"></i></button>
                        <span class="cart-item-qty">${item.qty}</span>
                        <button class="qty-btn cart-qty-plus" data-id="${p._id}"><i class="fas fa-plus"></i></button>
                        <button class="cart-item-remove" data-id="${p._id}"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            </div>`;
    });

    body.innerHTML = html;

    let shipping = subtotal > 999 ? 0 : 99;
    let finalTotal = subtotal + shipping;

    footer.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.9rem; color:var(--text-light);">
            <span>Subtotal:</span><span>${formatPrice(subtotal)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-size:0.9rem; color:var(--text-light);">
            <span>Shipping:</span><span>${shipping === 0 ? '<span style="color:var(--primary);font-weight:600;">FREE</span>' : formatPrice(shipping)}</span>
        </div>
        <div class="cart-total" style="border-top:1px solid var(--border-light); padding-top:12px; margin-bottom:16px;">
            <span>Total:</span><span class="cart-total-amount">${formatPrice(finalTotal)}</span>
        </div>
        <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1; border-color:var(--border); color:var(--dark); padding:10px;" onclick="clearCart()">Clear</button>
            <button class="btn btn-primary" style="flex:2;" id="checkoutBtnDynamic">Checkout</button>
        </div>
    `;

    body.querySelectorAll('.cart-qty-minus').forEach(btn => btn.addEventListener('click', () => updateCartQty(btn.dataset.id, -1)));
    body.querySelectorAll('.cart-qty-plus').forEach(btn => btn.addEventListener('click', () => updateCartQty(btn.dataset.id, 1)));
    body.querySelectorAll('.cart-item-remove').forEach(btn => btn.addEventListener('click', () => removeFromCart(btn.dataset.id)));
    
    document.getElementById('checkoutBtnDynamic').addEventListener('click', () => {
        const token = localStorage.getItem('agrifresh_token');
        if (!token) {
            showToast('Please login to checkout securely.', 'warning');
            document.getElementById('loginBtn').click(); 
            return;
        }
        // Redirect to new Checkout Page
        window.location.href = 'checkout.html';
    });
}

/* ============================================================
   WISHLIST MANAGEMENT
   ============================================================ */
function toggleWishlist(productId) {
    const idx = wishlist.indexOf(productId);
    const product = PRODUCTS.find(p => p._id === productId);
    if (idx > -1) { wishlist.splice(idx, 1); showToast(`Removed from wishlist`, 'warning'); } 
    else { wishlist.push(productId); showToast(`${product ? product.title : 'Item'} added to wishlist!`, 'success'); }
    saveWishlist(); updateWishlistButtons(); renderWishlistDrawer();
}

window.clearWishlist = function() {
    wishlist = []; saveWishlist(); updateWishlistButtons(); renderWishlistDrawer();
    showToast('Wishlist cleared.', 'warning');
}

window.addAllWishlistToCart = function() {
    let itemsAdded = 0;
    wishlist.forEach(id => {
        if (!cart.some(item => item.id === id)) { cart.push({ id: id, qty: 1 }); itemsAdded++; }
    });
    
    if (itemsAdded > 0) { saveCart(); updateCartButtons(); renderCartDrawer(); showToast(`Added ${itemsAdded} items to cart!`, 'success'); } 
    else { showToast('All wishlist items are already in your cart.', 'warning'); }
}

function updateWishlistCount() {
    ['wishlistCount', 'mobileWishlistCount'].forEach(id => {
        const el = document.getElementById(id); if (el) el.textContent = wishlist.length;
    });
}

function updateWishlistButtons() {
    document.querySelectorAll('.product-wishlist-btn').forEach(btn => {
        btn.classList.toggle('active', wishlist.includes(btn.dataset.id));
    });
}

function renderWishlistDrawer() {
    const body = document.getElementById('wishlistItems');
    const emptyMsg = document.getElementById('wishlistEmpty');
    if (!body || !emptyMsg) return;

    if (wishlist.length === 0) { emptyMsg.style.display = 'flex'; body.innerHTML = ''; return; }

    emptyMsg.style.display = 'none';
    let html = '';
    wishlist.forEach(id => {
        const p = PRODUCTS.find(prod => prod._id === id);
        if (!p) return;
        const catSlug = p.category?.slug || p.category || 'seeds';
        
        const hasImage = p.images && p.images.length > 0 && p.images[0] !== 'placeholder.jpg';
        const imageHtml = hasImage 
            ? `<img src="${p.images[0]}" class="real-product-image" alt="${p.title}" onerror="this.onerror=null;this.outerHTML='<i class=\\\'fas ${p.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}\\\'></i>';" />`
            : `<i class="fas ${p.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}"></i>`;

        html += `
            <div class="cart-item" data-id="${p._id}">
                <div class="cart-item-img">${imageHtml}</div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${p.title}</div>
                    <div class="cart-item-price">${formatPrice(p.price)}</div>
                    <div class="cart-item-controls">
                        <button class="add-to-cart-btn btn-sm wishlist-add-cart" data-id="${p._id}"><i class="fas fa-shopping-cart"></i> Add</button>
                        <button class="cart-item-remove wishlist-remove" data-id="${p._id}"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            </div>`;
    });

    html += `
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border-light);">
            <button class="btn btn-primary btn-block" onclick="addAllWishlistToCart()" style="margin-bottom: 10px;">Move All to Cart</button>
            <button class="btn btn-outline btn-block" onclick="clearWishlist()" style="border-color: var(--border); color: #e53935;">Clear Wishlist</button>
        </div>`;

    body.innerHTML = html;
    body.querySelectorAll('.wishlist-add-cart').forEach(btn => btn.addEventListener('click', () => addToCart(btn.dataset.id)));
    body.querySelectorAll('.wishlist-remove').forEach(btn => btn.addEventListener('click', () => toggleWishlist(btn.dataset.id)));
}

/* ============================================================
   AUTH STATE & LOGIN MODAL
   ============================================================ */
function checkAuthState() {
    const token = localStorage.getItem('agrifresh_token');
    const userName = localStorage.getItem('agrifresh_user_name');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const mobileLoginLink = document.getElementById('mobileLoginLink');

    if (token && !userName) { localStorage.removeItem('agrifresh_token'); }

    if (token && userName) {
        if(loginBtn) loginBtn.innerHTML = `<i class="fas fa-user-check"></i><span>Hi, ${userName.split(' ')[0]}</span>`;
        if(mobileLoginLink) mobileLoginLink.innerHTML = `<i class="fas fa-user-check"></i> Hi, ${userName.split(' ')[0]}`;
        if(logoutBtn) logoutBtn.classList.remove('hidden');
    } else {
        if(loginBtn) loginBtn.innerHTML = `<i class="fas fa-user"></i><span>Login / Register</span>`;
        if(mobileLoginLink) mobileLoginLink.innerHTML = `<i class="fas fa-user"></i> Login / Register`;
        if(logoutBtn) logoutBtn.classList.add('hidden');
    }
}

window.logoutUser = function() {
    localStorage.removeItem('agrifresh_token');
    localStorage.removeItem('agrifresh_user_name');
    checkAuthState();
    showToast('Logged out successfully.', 'success');
}

function initLoginModal() {
    const modal = document.getElementById('loginModal');
    if (!modal) return; 

    const closeBtn = document.getElementById('loginModalClose');
    const loginBtn = document.getElementById('loginBtn');
    const mobileLoginLink = document.getElementById('mobileLoginLink');
    const profileBtn = document.getElementById('profileBtn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    const registerSubmitBtn = document.getElementById('registerSubmitBtn');

    function openModal() { 
        if(!localStorage.getItem('agrifresh_token')) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; } 
        else { showToast("You are already logged in!", "success"); }
    }
    function closeModal() { modal.classList.remove('active'); document.body.style.overflow = ''; }

    if(loginBtn) loginBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    if(mobileLoginLink) mobileLoginLink.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    if(profileBtn) profileBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    if(closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    modal.querySelectorAll('.modal-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            modal.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            if (tab.dataset.tab === 'login') { if(loginForm) loginForm.classList.remove('hidden'); if(registerForm) registerForm.classList.add('hidden'); } 
            else { if(loginForm) loginForm.classList.add('hidden'); if(registerForm) registerForm.classList.remove('hidden'); }
        });
    });

    document.querySelectorAll('.toggle-password').forEach(icon => {
        icon.addEventListener('click', function() {
            const input = this.previousElementSibling;
            if (input.type === 'password') { input.type = 'text'; this.classList.replace('fa-eye', 'fa-eye-slash'); } 
            else { input.type = 'password'; this.classList.replace('fa-eye-slash', 'fa-eye'); }
        });
    });

    if(loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const inputs = loginForm.querySelectorAll('input');
            if(loginSubmitBtn) loginSubmitBtn.classList.add('loading');

            try {
                const res = await fetch(`${API_URL}/users/login`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ emailOrPhone: inputs[0].value, password: inputs[1].value })
                });
                const data = await res.json();
                
                if (res.ok) {
                    localStorage.setItem('agrifresh_token', data.token);
                    localStorage.setItem('agrifresh_user_name', data.user.name);
                    checkAuthState(); showToast('Login successful!', 'success'); closeModal(); loginForm.reset();
                } else showToast(data.message || 'Login failed', 'error');
            } catch (error) { showToast('Cannot connect to server', 'error'); } 
            finally { if(loginSubmitBtn) loginSubmitBtn.classList.remove('loading'); }
        });
    }

    if(registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const inputs = registerForm.querySelectorAll('input');
            if(registerSubmitBtn) registerSubmitBtn.classList.add('loading');

            try {
                const res = await fetch(`${API_URL}/users/register`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: inputs[0].value, email: inputs[1].value, phone: inputs[2].value, password: inputs[3].value })
                });
                const data = await res.json();
                
                if (res.ok) {
                    showToast('Account created! Please login.', 'success');
                    modal.querySelector('.modal-tab[data-tab="login"]').click(); registerForm.reset();
                } else showToast(data.message || 'Registration failed', 'error');
            } catch (error) { showToast('Cannot connect to server', 'error'); } 
            finally { if(registerSubmitBtn) registerSubmitBtn.classList.remove('loading'); }
        });
    }
}

/* ============================================================
   RESTORED ORIGINAL UI FUNCTIONS
   ============================================================ */

function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchCategory = document.getElementById('searchCategory');
    const suggestions = document.getElementById('searchSuggestions');
    const searchBtn = document.getElementById('searchBtn');
    const mobileSearchInput = document.getElementById('mobileSearchInput');

    if (!searchInput) return;

    function performSearch(query, category) {
        query = query.toLowerCase().trim();
        if (query.length < 2) { suggestions.classList.remove('active'); return; }

        let results = PRODUCTS.filter(p => {
            const catSlug = p.category?.slug || p.category;
            const matchesQuery = p.title.toLowerCase().includes(query) || catSlug.toLowerCase().includes(query);
            const matchesCategory = category === 'all' || catSlug === category;
            return matchesQuery && matchesCategory;
        });

        if (results.length === 0) {
            suggestions.innerHTML = `<div class="suggestion-item"><i class="fas fa-search"></i><span class="suggestion-text">No results found for "${query}"</span></div>`;
        } else {
            suggestions.innerHTML = results.slice(0, 8).map(p => {
                const catSlug = p.category?.slug || p.category;
                return `
                <div class="suggestion-item" data-id="${p._id}">
                    <i class="fas ${p.icon || CATEGORY_ICONS[catSlug] || 'fa-box'}"></i>
                    <span class="suggestion-text">${p.title}</span>
                    <span class="suggestion-category">${CATEGORY_LABELS[catSlug] || catSlug}</span>
                </div>
            `}).join('');
        }
        suggestions.classList.add('active');

        suggestions.querySelectorAll('.suggestion-item[data-id]').forEach(item => {
            item.addEventListener('click', () => {
                const product = PRODUCTS.find(p => p._id === item.dataset.id);
                if (product) {
                    const sectionMap = {
                        'seeds': 'seeds-section', 'fertilizers': 'fertilizers-section', 'equipment': 'equipment-section',
                        'crop-protection': 'crop-protection-section', 'irrigation': 'irrigation-section', 'organic-farming': 'organic-section',
                        'growth-regulators': 'growth-section', 'bulk': 'bulk-section'
                    };
                    const sectionId = sectionMap[product.category?.slug || product.category];
                    if (sectionId) document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
                    suggestions.classList.remove('active');
                    searchInput.value = '';
                }
            });
        });
    }

    searchInput.addEventListener('input', () => performSearch(searchInput.value, searchCategory.value));
    searchCategory.addEventListener('change', () => { if(searchInput.value.length>=2) performSearch(searchInput.value, searchCategory.value); });
    searchBtn.addEventListener('click', () => performSearch(searchInput.value, searchCategory.value));
    
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav-search')) suggestions.classList.remove('active'); });

    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('input', () => {
            const query = mobileSearchInput.value.toLowerCase().trim();
            if (query.length < 2) return;
            const sectionMap = { 'seeds': 'seeds-section', 'fertilizer': 'fertilizers-section', 'equipment': 'equipment-section', 'crop': 'crop-protection-section', 'irrigation': 'irrigation-section', 'organic': 'organic-section', 'growth': 'growth-section', 'bulk': 'bulk-section' };
            for (const [key, sectionId] of Object.entries(sectionMap)) {
                if (query.includes(key)) { document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' }); break; }
            }
        });
    }
}

function initHeroCarousel() {
    const slides = document.getElementById('heroSlides');
    const dotsContainer = document.getElementById('heroDots');
    const prevBtn = document.getElementById('heroPrev');
    const nextBtn = document.getElementById('heroNext');
    if (!slides) return;
    
    const totalSlides = slides.children.length;
    let currentSlide = 0;
    let autoSlideInterval;

    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.className = `hero-dot ${i === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    }

    function goToSlide(index) {
        currentSlide = index;
        slides.style.transform = `translateX(-${currentSlide * 100}%)`;
        dotsContainer.querySelectorAll('.hero-dot').forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
    }
    
    function nextSlide() { goToSlide((currentSlide + 1) % totalSlides); }
    function prevSlide() { goToSlide((currentSlide - 1 + totalSlides) % totalSlides); }

    if(nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoSlide(); });
    if(prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoSlide(); });

    function startAutoSlide() { autoSlideInterval = setInterval(nextSlide, 5000); }
    function resetAutoSlide() { clearInterval(autoSlideInterval); startAutoSlide(); }
    startAutoSlide();

    // Touch Support
    let touchStartX = 0;
    slides.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    slides.addEventListener('touchend', (e) => {
        let touchEndX = e.changedTouches[0].screenX;
        if (touchStartX - touchEndX > 50) { nextSlide(); resetAutoSlide(); }
        if (touchStartX - touchEndX < -50) { prevSlide(); resetAutoSlide(); }
    }, { passive: true });
}

function initProductCarousels() {
    document.querySelectorAll('.carousel-arrow').forEach(arrow => {
        arrow.addEventListener('click', () => {
            const container = document.getElementById(arrow.dataset.target);
            if (!container) return;
            const scrollAmount = container.clientWidth * 0.7;
            container.scrollBy({ left: arrow.classList.contains('carousel-next') ? scrollAmount : -scrollAmount, behavior: 'smooth' });
        });
    });
}

function initStickyNav() {
    const mainNav = document.getElementById('mainNav');
    if(!mainNav) return;
    window.addEventListener('scroll', () => { mainNav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });
}

function initScrollToTop() {
    const btn = document.getElementById('scrollTopBtn');
    if (!btn) return;
    window.addEventListener('scroll', () => { btn.classList.toggle('visible', window.scrollY > 500); }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initMobileMenu() {
    const hamburger = document.getElementById('hamburgerBtn');
    const mobileNav = document.getElementById('mobileNav');
    const mobileOverlay = document.getElementById('mobileNavOverlay');
    const mobileClose = document.getElementById('mobileNavClose');

    if(!hamburger || !mobileNav) return;

    function openMobileNav() { mobileNav.classList.add('active'); mobileOverlay.classList.add('active'); hamburger.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeMobileNav() { mobileNav.classList.remove('active'); mobileOverlay.classList.remove('active'); hamburger.classList.remove('active'); document.body.style.overflow = ''; }

    hamburger.addEventListener('click', () => mobileNav.classList.contains('active') ? closeMobileNav() : openMobileNav());
    mobileOverlay.addEventListener('click', closeMobileNav);
    mobileClose.addEventListener('click', closeMobileNav);
    mobileNav.querySelectorAll('.mobile-nav-links a').forEach(link => link.addEventListener('click', closeMobileNav));
}

function initDrawers() {
    const cd = document.getElementById('cartDrawer'), co = document.getElementById('cartOverlay');
    const wd = document.getElementById('wishlistDrawer'), wo = document.getElementById('wishlistOverlay');
    
    function openCart() { if(cd) cd.classList.add('active'); if(co) co.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeCart() { if(cd) cd.classList.remove('active'); if(co) co.classList.remove('active'); document.body.style.overflow = ''; }
    function openWishlist() { if(wd) wd.classList.add('active'); if(wo) wo.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeWishlist() { if(wd) wd.classList.remove('active'); if(wo) wo.classList.remove('active'); document.body.style.overflow = ''; }

    document.getElementById('cartBtn')?.addEventListener('click', e => { e.preventDefault(); openCart(); });
    document.getElementById('topCartBtn')?.addEventListener('click', e => { e.preventDefault(); openCart(); });
    document.getElementById('cartClose')?.addEventListener('click', closeCart);
    document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
    document.getElementById('cartShopNow')?.addEventListener('click', e => { e.preventDefault(); closeCart(); });
    document.getElementById('mobileBottomCart')?.addEventListener('click', e => { e.preventDefault(); openCart(); });
    document.getElementById('mobileCartLink')?.addEventListener('click', e => { e.preventDefault(); openCart(); });
    
    document.getElementById('wishlistBtn')?.addEventListener('click', e => { e.preventDefault(); openWishlist(); });
    document.getElementById('wishlistClose')?.addEventListener('click', closeWishlist);
    document.getElementById('wishlistOverlay')?.addEventListener('click', closeWishlist);
    document.getElementById('wishlistShopNow')?.addEventListener('click', e => { e.preventDefault(); closeWishlist(); });
    document.getElementById('mobileBottomWishlist')?.addEventListener('click', e => { e.preventDefault(); openWishlist(); });
    document.getElementById('mobileWishlistLink')?.addEventListener('click', e => { e.preventDefault(); openWishlist(); });
}

function initLocationSelector() {
    const selector = document.getElementById('locationSelector');
    const dropdown = document.getElementById('locationDropdown');
    const selectedText = document.getElementById('selectedLocation');
    if (!selector || !dropdown) return;

    selector.addEventListener('click', (e) => { e.stopPropagation(); dropdown.classList.toggle('active'); });
    dropdown.querySelectorAll('.location-option').forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedText.textContent = option.dataset.location;
            dropdown.classList.remove('active');
            showToast(`Location set to ${option.dataset.location}`, 'success');
        });
    });
    document.addEventListener('click', () => dropdown.classList.remove('active'));
}

function initCategoryFilter() {
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach(item => {
        item.addEventListener('click', () => {
            categoryItems.forEach(ci => ci.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

function initCountdownTimer() {
    const hoursEl = document.getElementById('timerHours');
    const minutesEl = document.getElementById('timerMinutes');
    const secondsEl = document.getElementById('timerSeconds');
    if (!hoursEl) return;

    let endTime = new Date();
    endTime.setHours(23, 59, 59, 999);

    function updateTimer() {
        const now = new Date();
        let diff = endTime - now;
        if (diff <= 0) { endTime = new Date(); endTime.setDate(endTime.getDate() + 1); endTime.setHours(23, 59, 59, 999); diff = endTime - now; }
        hoursEl.textContent = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
        minutesEl.textContent = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        secondsEl.textContent = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    }
    updateTimer(); setInterval(updateTimer, 1000);
}

function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletterEmail').value;
        if (email) { showToast('Thank you for subscribing!', 'success'); document.getElementById('newsletterEmail').value = ''; }
    });
}

function initGlobalEvents() {
    document.body.addEventListener('click', (e) => {
        const cartBtn = e.target.closest('.add-to-cart-btn:not(.wishlist-add-cart)');
        if (cartBtn && cartBtn.dataset.id) { e.preventDefault(); addToCart(cartBtn.dataset.id); }
        const wishBtn = e.target.closest('.product-wishlist-btn');
        if (wishBtn && wishBtn.dataset.id) { e.preventDefault(); toggleWishlist(wishBtn.dataset.id); }
    });
}

function initLazyLoading() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.classList.add('reveal', 'visible'); observer.unobserve(entry.target); }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.product-section, .trust-section, .banner-ads-section, .brands-section, .newsletter-section').forEach(el => {
        el.classList.add('reveal'); observer.observe(el);
    });
}

function initMobileBottomBar() {
    const categoriesBtn = document.getElementById('mobileBottomCategories');
    if (!categoriesBtn) return;
    categoriesBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const categoryBar = document.getElementById('categoryBar');
        if (categoryBar) categoryBar.scrollIntoView({ behavior: 'smooth' });
    });
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
        });
    });
}

/* ============================================================
   INITIALIZE EVERYTHING
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
    checkAuthState();
    fetchProducts();
    initHeroCarousel();
    initProductCarousels();
    initStickyNav();
    initScrollToTop();
    initMobileMenu();
    initDrawers();
    initLocationSelector();
    initLoginModal();
    initSearch();
    initCategoryFilter();
    initCountdownTimer();
    initNewsletter();
    initGlobalEvents();
    initLazyLoading();
    initMobileBottomBar();
    initSmoothScroll();
});