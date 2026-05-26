// Supabase Configuration Constants
const SUPABASE_URL = 'https://bzfehsfluhsuoaeccten.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZmVoc2ZsdWhzdW9hZWNjdGVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3OTUxNjEsImV4cCI6MjA5NTM3MTE2MX0.IF7T1kGN2w1uDuggWMRj06oIRvoy7UfXuQNrZc3R-V4';

// Global Variables
let supabaseClient = null;
let productsData = [];
let shoppingCart = [];
let currentCategoryFilter = 'all';
let sellerActiveTab = 'inventory'; // 'inventory' or 'orders'

// Order Tracking State
let currentOrderId = null;
let currentOrderTotal = 0;
let currentBuyerName = '';
let currentBuyerEmail = '';
let currentPaymentMethod = '';

// DOM Elements - Navigation & View toggles
const toggleBuyerBtn = document.getElementById('toggle-buyer-btn');
const toggleSellerBtn = document.getElementById('toggle-seller-btn');
const buyerView = document.getElementById('buyer-view');
const sellerView = document.getElementById('seller-view');
const buyerSidebar = document.getElementById('buyer-sidebar');
const sellerSidebar = document.getElementById('seller-sidebar');
const connectionStatus = document.getElementById('connection-status');
const copySqlBtn = document.getElementById('copy-sql-btn');

// DOM Elements - Seller Tabs Switching
const sellerTabInventoryBtn = document.getElementById('seller-tab-inventory');
const sellerTabOrdersBtn = document.getElementById('seller-tab-orders');
const sellerInventoryTab = document.getElementById('seller-inventory-tab');
const sellerOrdersTab = document.getElementById('seller-orders-tab');

// DOM Elements - Buyer View
const buyerSearch = document.getElementById('buyer-search');
const productsGrid = document.getElementById('products-grid');
const productsLoading = document.getElementById('products-loading');
const productsEmpty = document.getElementById('products-empty');
const emptyStateMsg = document.getElementById('empty-state-msg');
const filterItems = document.querySelectorAll('.filter-item');

// DOM Elements - Seller View (CRUD & Orders)
const inventoryTableBody = document.getElementById('inventory-table-body');
const ordersTableBody = document.getElementById('orders-table-body');
const newProductBtn = document.getElementById('new-product-btn');
const statTotalProducts = document.getElementById('stat-total-products');
const statTotalValue = document.getElementById('stat-total-value');
const statLowStock = document.getElementById('stat-low-stock');

// DOM Elements - Cart Sidebar
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartBadge = document.getElementById('cart-badge');
const cartSidebar = document.getElementById('cart-sidebar');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

// DOM Elements - Product Modals
const productModal = document.getElementById('product-modal');
const modalTitle = document.getElementById('modal-title');
const productForm = document.getElementById('product-form');
const editProductId = document.getElementById('edit-product-id');
const prodName = document.getElementById('prod-name');
const prodCategory = document.getElementById('prod-category');
const prodPrice = document.getElementById('prod-price');
const prodStock = document.getElementById('prod-stock');
const prodImage = document.getElementById('prod-image');
const prodDesc = document.getElementById('prod-desc');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelProductBtn = document.getElementById('cancel-product-btn');

// DOM Elements - Checkout Flow Modal
const checkoutModal = document.getElementById('checkout-modal');
const checkoutStepForm = document.getElementById('checkout-step-form');
const checkoutStepPayment = document.getElementById('checkout-step-payment');
const checkoutStepSuccess = document.getElementById('checkout-step-success');

const billingForm = document.getElementById('billing-form');
const buyerNameInput = document.getElementById('buyer-name-input');
const buyerEmailInput = document.getElementById('buyer-email-input');
const paymentMethodSelect = document.getElementById('payment-method-select');
const checkoutModalSubtotal = document.getElementById('checkout-modal-subtotal');
const closeCheckoutBtn = document.getElementById('close-checkout-btn');
const cancelCheckoutBtn = document.getElementById('cancel-checkout-btn');

const displayPaymentMethod = document.getElementById('display-payment-method');
const paymentQrisView = document.getElementById('payment-qris-view');
const paymentBankView = document.getElementById('payment-bank-view');
const paymentCardView = document.getElementById('payment-card-view');
const displayPaymentTotal = document.getElementById('display-payment-total');
const paymentVerifying = document.getElementById('payment-verifying');
const payNowBtn = document.getElementById('pay-now-btn');

const receiptOrderId = document.getElementById('receipt-order-id');
const receiptBuyerName = document.getElementById('receipt-buyer-name');
const receiptBuyerEmail = document.getElementById('receipt-buyer-email');
const receiptPaymentMethod = document.getElementById('receipt-payment-method');
const receiptTotalPaid = document.getElementById('receipt-total-paid');
const closeSuccessBtn = document.getElementById('close-success-btn');

const toastContainer = document.getElementById('toast-container');

// Category Image Placeholders
const categoryPlaceholders = {
    'Electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=60',
    'Fashion': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop&q=60',
    'Digital': 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=60',
    'Home': 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&auto=format&fit=crop&q=60'
};

// Event Listeners Setup
document.addEventListener('DOMContentLoaded', initApp);
toggleBuyerBtn.addEventListener('click', () => switchView('buyer'));
toggleSellerBtn.addEventListener('click', () => switchView('seller'));
copySqlBtn.addEventListener('click', copySqlSchema);

// Seller Tab switching
sellerTabInventoryBtn.addEventListener('click', () => switchSellerTab('inventory'));
sellerTabOrdersBtn.addEventListener('click', () => switchSellerTab('orders'));

// Buyer searches and filters
buyerSearch.addEventListener('input', renderBuyerProducts);
filterItems.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterItems.forEach(item => item.classList.remove('active'));
        e.target.classList.add('active');
        currentCategoryFilter = e.target.dataset.category;
        renderBuyerProducts();
    });
});

// Cart sidebar toggling
cartToggleBtn.addEventListener('click', () => toggleCartSidebar(true));
closeCartBtn.addEventListener('click', () => toggleCartSidebar(false));
cartSidebar.addEventListener('click', (e) => {
    if (e.target === cartSidebar) toggleCartSidebar(false);
});
checkoutBtn.addEventListener('click', openCheckoutModal);

// Checkout flow triggers
closeCheckoutBtn.addEventListener('click', closeCheckoutModal);
cancelCheckoutBtn.addEventListener('click', closeCheckoutModal);
billingForm.addEventListener('submit', handleBillingSubmit);
payNowBtn.addEventListener('click', handleSimulatePayment);
closeSuccessBtn.addEventListener('click', finishCheckoutFlow);

// Seller action modal triggers
newProductBtn.addEventListener('click', () => openProductModal());
closeModalBtn.addEventListener('click', closeProductModal);
cancelProductBtn.addEventListener('click', closeProductModal);
productForm.addEventListener('submit', handleProductFormSubmit);

// Initialize Application
async function initApp() {
    initSupabase();
    await fetchAndSyncData();
}

// Initialize Supabase
function initSupabase() {
    try {
        const { createClient } = window.supabase;
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);
    } catch (e) {
        console.error('Failed to initialize Supabase client:', e);
        showToast('DB Error', 'Failed to load Supabase SDK.', 'error');
        updateStatusBadge('disconnected', 'Client Failed');
    }
}

// Fetch Products from database & calculate statistics
async function fetchAndSyncData() {
    if (!supabaseClient) return;

    showLoadingState(true);
    updateStatusBadge('disconnected', 'Connecting...');

    try {
        const { data, error } = await supabaseClient
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            if (error.code === 'PGRST116' || error.message.includes('relation "products" does not exist') || error.code === '42P01') {
                updateStatusBadge('disconnected', 'Table Missing');
                showToast('Table Missing', 'Table "products" was not found in Supabase. Run SQL script.', 'warning');
                showLoadingState(false);
                productsData = [];
                renderBuyerProducts();
                renderSellerInventory();
                calculateStats();
                return;
            }
            throw error;
        }

        productsData = data || [];
        updateStatusBadge('connected', 'Connected');
        showLoadingState(false);
        renderBuyerProducts();
        renderSellerInventory();
        calculateStats();
        
        // If we are currently on the Seller Orders tab, refresh it too
        if (sellerActiveTab === 'orders') {
            await fetchOrders();
        }
        
    } catch (err) {
        console.error('Database connection error:', err);
        updateStatusBadge('disconnected', 'Connection Error');
        showToast('Connection Error', err.message || 'Could not fetch products.', 'error');
        showLoadingState(false);
        productsData = [];
        renderBuyerProducts();
        renderSellerInventory();
        calculateStats();
    }
}

// Switch between Buyer and Seller views
function switchView(view) {
    if (view === 'buyer') {
        toggleBuyerBtn.classList.add('active');
        toggleSellerBtn.classList.remove('active');
        buyerSidebar.classList.remove('hidden');
        sellerSidebar.classList.add('hidden');
        buyerView.classList.remove('hidden');
        sellerView.classList.add('hidden');
        renderBuyerProducts();
    } else {
        toggleBuyerBtn.classList.remove('active');
        toggleSellerBtn.classList.add('active');
        buyerSidebar.classList.add('hidden');
        sellerSidebar.classList.remove('hidden');
        buyerView.classList.add('hidden');
        sellerView.classList.remove('hidden');
        switchSellerTab(sellerActiveTab);
    }
}

// Switch between Seller Console Tabs (Inventory vs Orders)
async function switchSellerTab(tab) {
    sellerActiveTab = tab;
    sellerTabInventoryBtn.classList.remove('active');
    sellerTabOrdersBtn.classList.remove('active');
    sellerInventoryTab.classList.add('hidden');
    sellerOrdersTab.classList.add('hidden');

    if (tab === 'inventory') {
        sellerTabInventoryBtn.classList.add('active');
        sellerInventoryTab.classList.remove('hidden');
        renderSellerInventory();
        calculateStats();
    } else {
        sellerTabOrdersBtn.classList.add('active');
        sellerOrdersTab.classList.remove('hidden');
        await fetchOrders();
    }
}

// Update DB connection indicator status badge
function updateStatusBadge(status, text) {
    connectionStatus.className = `status-badge ${status}`;
    const badgeText = connectionStatus.querySelector('.status-text');
    if (badgeText) badgeText.textContent = text;
}

// Render Products Grid for Buyer View
function renderBuyerProducts() {
    // Return early if loading
    if (!productsLoading.classList.contains('hidden')) return;

    const query = buyerSearch.value.toLowerCase().trim();
    
    const filtered = productsData.filter(p => {
        const matchesCategory = currentCategoryFilter === 'all' || p.category === currentCategoryFilter;
        const matchesSearch = p.name.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query));
        return matchesCategory && matchesSearch;
    });

    productsGrid.innerHTML = '';

    if (filtered.length === 0) {
        productsGrid.classList.add('hidden');
        productsEmpty.classList.remove('hidden');
        if (productsData.length === 0) {
            emptyStateMsg.textContent = 'The marketplace has no products listed. Switch to Seller Console to create one!';
        } else {
            emptyStateMsg.textContent = 'No products match your filters or search keywords.';
        }
        return;
    }

    productsEmpty.classList.add('hidden');
    productsGrid.classList.remove('hidden');

    filtered.forEach(product => {
        const card = document.createElement('article');
        card.className = 'product-card';
        
        const fallbackImg = categoryPlaceholders[product.category] || categoryPlaceholders['Electronics'];
        const imgUrl = product.image_url ? escapeHTML(product.image_url) : fallbackImg;
        
        const isOutOfStock = product.stock <= 0;
        const isLowStock = !isOutOfStock && product.stock <= 3;
        
        let stockClass = '';
        let stockText = `${product.stock} in stock`;
        if (isOutOfStock) {
            stockClass = 'out-of-stock';
            stockText = 'Out of Stock';
        } else if (isLowStock) {
            stockClass = 'low-stock';
            stockText = `Only ${product.stock} left`;
        }

        card.innerHTML = `
            <div class="product-img-wrapper">
                <span class="product-badge">${escapeHTML(product.category)}</span>
                <img src="${imgUrl}" alt="${escapeHTML(product.name)}" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-title">${escapeHTML(product.name)}</h3>
                <p class="product-desc">${escapeHTML(product.description || 'No description provided.')}</p>
                <div class="product-meta">
                    <span class="product-price">$${Number(product.price).toFixed(2)}</span>
                    <span class="product-stock ${stockClass}">${stockText}</span>
                </div>
                <button class="btn btn-gradient btn-add-cart" ${isOutOfStock ? 'disabled' : ''}>
                    <i class="fa-solid fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        `;

        // Attach action for Add to Cart
        const addBtn = card.querySelector('.btn-add-cart');
        addBtn.addEventListener('click', () => addToCart(product));

        productsGrid.appendChild(card);
    });
}

// Render Products Table for Seller Inventory View
function renderSellerInventory() {
    inventoryTableBody.innerHTML = '';

    if (productsData.length === 0) {
        inventoryTableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 3rem 1rem;">
                    No products listed. Click "List New Product" to add.
                </td>
            </tr>
        `;
        return;
    }

    productsData.forEach(product => {
        const row = document.createElement('tr');
        const fallbackImg = categoryPlaceholders[product.category] || categoryPlaceholders['Electronics'];
        const imgUrl = product.image_url ? escapeHTML(product.image_url) : fallbackImg;
        
        row.innerHTML = `
            <td>
                <div class="table-product-cell">
                    <img src="${imgUrl}" alt="${escapeHTML(product.name)}">
                    <div class="table-product-info">
                        <span class="table-product-name">${escapeHTML(product.name)}</span>
                        <span class="table-product-desc">${escapeHTML(product.description || '')}</span>
                    </div>
                </div>
            </td>
            <td><span class="badge-cat">${escapeHTML(product.category)}</span></td>
            <td><strong>$${Number(product.price).toFixed(2)}</strong></td>
            <td><span class="${product.stock <= 0 ? 'text-danger' : ''}">${product.stock} units</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-sm edit-btn" title="Edit details"><i class="fa-solid fa-pen"></i> Edit</button>
                    <button class="btn btn-danger btn-sm delete-btn" title="Delete product"><i class="fa-solid fa-trash-can"></i> Delete</button>
                </div>
            </td>
        `;

        // Bind events
        row.querySelector('.edit-btn').addEventListener('click', () => openProductModal(product));
        row.querySelector('.delete-btn').addEventListener('click', () => deleteProduct(product.id));

        inventoryTableBody.appendChild(row);
    });
}

// Fetch orders list for Seller View
async function fetchOrders() {
    if (!supabaseClient) return;

    ordersTableBody.innerHTML = `
        <tr>
            <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 2rem 1rem;">
                <i class="fa-solid fa-spinner fa-spin"></i> Loading transactions...
            </td>
        </tr>
    `;

    try {
        const { data, error } = await supabaseClient
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        renderSellerOrders(data || []);
    } catch (err) {
        console.error('Error fetching orders:', err);
        showToast('Error', 'Could not load orders log from DB.', 'error');
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--danger-color); padding: 2rem 1rem;">
                    Failed to sync order log records. Make sure orders table exists.
                </td>
            </tr>
        `;
    }
}

// Render Sales Orders for Seller View
function renderSellerOrders(ordersList) {
    ordersTableBody.innerHTML = '';

    if (ordersList.length === 0) {
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 3rem 1rem;">
                    No transactions recorded yet.
                </td>
            </tr>
        `;
        return;
    }

    ordersList.forEach(order => {
        const row = document.createElement('tr');
        
        let statusClass = 'warning';
        if (order.status === 'Paid') {
            statusClass = 'connected';
        }
        
        row.innerHTML = `
            <td><strong>#ORD-${order.id}</strong></td>
            <td>
                <div style="display: flex; flex-direction: column;">
                    <span style="font-weight:600;">${escapeHTML(order.buyer_name)}</span>
                    <span style="font-size: 0.78rem; color: var(--text-secondary);">${escapeHTML(order.buyer_email)}</span>
                </div>
            </td>
            <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${escapeHTML(order.payment_method)}</span></td>
            <td><strong>$${Number(order.total_amount).toFixed(2)}</strong></td>
            <td>
                <span class="status-badge ${statusClass}">
                    <span class="status-dot"></span>
                    <span class="status-text">${order.status}</span>
                </span>
            </td>
            <td>
                <div class="table-actions">
                    ${order.status === 'Pending Payment' ? `
                        <button class="btn btn-secondary btn-sm confirm-order-btn" title="Simulate Paid"><i class="fa-solid fa-circle-check"></i> Validate Paid</button>
                    ` : ''}
                    <button class="btn btn-danger btn-sm delete-order-btn" title="Delete record"><i class="fa-solid fa-trash-can"></i> Delete</button>
                </div>
            </td>
        `;

        if (row.querySelector('.confirm-order-btn')) {
            row.querySelector('.confirm-order-btn').addEventListener('click', () => confirmOrderPayment(order));
        }
        row.querySelector('.delete-order-btn').addEventListener('click', () => deleteOrder(order.id));

        ordersTableBody.appendChild(row);
    });
}

// Calculate Seller Statistics
function calculateStats() {
    statTotalProducts.textContent = productsData.length;
    
    const value = productsData.reduce((total, p) => total + (Number(p.price) * Number(p.stock)), 0);
    statTotalValue.textContent = `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const outOfStock = productsData.filter(p => p.stock <= 0).length;
    statLowStock.textContent = outOfStock;
}

// Add Item to Shopping Cart
function addToCart(product) {
    const existingIndex = shoppingCart.findIndex(item => item.product.id === product.id);

    if (existingIndex > -1) {
        // Check if addition exceeds stock limit
        if (shoppingCart[existingIndex].quantity >= product.stock) {
            showToast('Stock Limit', 'Cannot add more. Inventory limit reached.', 'warning');
            return;
        }
        shoppingCart[existingIndex].quantity += 1;
    } else {
        shoppingCart.push({
            product: product,
            quantity: 1
        });
    }

    updateCartUI();
    showToast('Cart Updated', `Added "${product.name}" to cart.`, 'success');
}

// Update Shopping Cart UI variables & lists
function updateCartUI() {
    // Total count of items
    const count = shoppingCart.reduce((total, item) => total + item.quantity, 0);
    cartBadge.textContent = count;

    // Render list
    cartItemsContainer.innerHTML = '';
    
    if (shoppingCart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-secondary); padding: 3rem 1rem; display: flex; flex-direction: column; gap: 0.5rem;">
                <i class="fa-solid fa-cart-shopping" style="font-size: 2rem; opacity: 0.3;"></i>
                <span>Your cart is empty.</span>
            </div>
        `;
        cartSubtotal.textContent = '$0.00';
        cartTotal.textContent = '$0.00';
        checkoutBtn.disabled = true;
        return;
    }

    checkoutBtn.disabled = false;
    let subtotal = 0;

    shoppingCart.forEach(item => {
        const itemTotal = Number(item.product.price) * item.quantity;
        subtotal += itemTotal;

        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'cart-item';
        
        const fallbackImg = categoryPlaceholders[item.product.category] || categoryPlaceholders['Electronics'];
        const imgUrl = item.product.image_url ? escapeHTML(item.product.image_url) : fallbackImg;

        cartItemDiv.innerHTML = `
            <img src="${imgUrl}" alt="${escapeHTML(item.product.name)}">
            <div class="cart-item-details">
                <span class="cart-item-title">${escapeHTML(item.product.name)}</span>
                <span class="cart-item-price">$${Number(item.product.price).toFixed(2)}</span>
            </div>
            <div class="cart-item-controls">
                <button class="cart-qty-btn qty-dec-btn" title="Decrease qty">-</button>
                <span class="cart-item-qty">${item.quantity}</span>
                <button class="cart-qty-btn qty-inc-btn" title="Increase qty">+</button>
                <button class="cart-item-remove" title="Remove item"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;

        // Bind events
        cartItemDiv.querySelector('.qty-dec-btn').addEventListener('click', () => changeCartQuantity(item.product.id, -1));
        cartItemDiv.querySelector('.qty-inc-btn').addEventListener('click', () => changeCartQuantity(item.product.id, 1));
        cartItemDiv.querySelector('.cart-item-remove').addEventListener('click', () => removeCartItem(item.product.id));

        cartItemsContainer.appendChild(cartItemDiv);
    });

    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartTotal.textContent = `$${subtotal.toFixed(2)}`;
}

// Change item quantity in cart
function changeCartQuantity(productId, delta) {
    const itemIndex = shoppingCart.findIndex(item => item.product.id === productId);
    if (itemIndex === -1) return;

    const item = shoppingCart[itemIndex];
    const newQty = item.quantity + delta;

    if (newQty <= 0) {
        removeCartItem(productId);
        return;
    }

    // Check inventory stock limit
    if (newQty > item.product.stock) {
        showToast('Limit Reached', `Only ${item.product.stock} units are in stock.`, 'warning');
        return;
    }

    item.quantity = newQty;
    updateCartUI();
}

// Remove item entirely from cart
function removeCartItem(productId) {
    shoppingCart = shoppingCart.filter(item => item.product.id !== productId);
    updateCartUI();
}

// Toggle Cart Sidebar overlay
function toggleCartSidebar(isOpen) {
    if (isOpen) {
        cartSidebar.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } else {
        cartSidebar.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// Open Checkout Modal & reset tabs
function openCheckoutModal() {
    if (shoppingCart.length === 0) return;
    
    // Hide shopping cart drawer first
    toggleCartSidebar(false);

    checkoutModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Show step 1 billing form, hide others
    checkoutStepForm.classList.remove('hidden');
    checkoutStepPayment.classList.add('hidden');
    checkoutStepSuccess.classList.add('hidden');

    // Reset Form
    billingForm.reset();

    // Populate billing total display
    const total = shoppingCart.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0);
    checkoutModalSubtotal.textContent = `$${total.toFixed(2)}`;
}

// Close Checkout Modal
function closeCheckoutModal() {
    checkoutModal.classList.add('hidden');
    document.body.style.overflow = '';
}

// Step 1: Submit Billing Details & Create Pending Transaction in DB
async function handleBillingSubmit(e) {
    e.preventDefault();

    if (!supabaseClient) {
        showToast('DB Error', 'Supabase client is not connected.', 'error');
        return;
    }

    const name = buyerNameInput.value.trim();
    const email = buyerEmailInput.value.trim();
    const paymentMethod = paymentMethodSelect.value;
    const totalAmount = shoppingCart.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0);

    const submitBtn = billingForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Order...';

    try {
        // 1. Insert order into 'orders' table
        const { data: orderData, error: orderError } = await supabaseClient
            .from('orders')
            .insert([{
                buyer_name: name,
                buyer_email: email,
                payment_method: paymentMethod,
                total_amount: totalAmount,
                status: 'Pending Payment'
            }])
            .select();

        if (orderError) throw orderError;
        
        const createdOrder = orderData[0];
        currentOrderId = createdOrder.id;
        currentOrderTotal = totalAmount;
        currentBuyerName = name;
        currentBuyerEmail = email;
        currentPaymentMethod = paymentMethod;

        // 2. Insert items into 'order_items' table
        const itemsPayload = shoppingCart.map(item => ({
            order_id: currentOrderId,
            product_id: item.product.id,
            product_name: item.product.name,
            price: Number(item.product.price),
            quantity: item.quantity
        }));

        const { error: itemsError } = await supabaseClient
            .from('order_items')
            .insert(itemsPayload);

        if (itemsError) throw itemsError;

        showToast('Order Placed', 'Order created. Proceeding to simulated payment.', 'success');

        // Transition to Step 2: Payment Simulator Screen
        transitionToPaymentStep();

    } catch (err) {
        console.error('Error placing order:', err);
        showToast('Database Error', err.message || 'Could not register order details.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Transition from form step to payment screen
function transitionToPaymentStep() {
    checkoutStepForm.classList.add('hidden');
    checkoutStepPayment.classList.remove('hidden');

    displayPaymentMethod.textContent = currentPaymentMethod;
    displayPaymentTotal.textContent = `$${currentOrderTotal.toFixed(2)}`;

    // Show corresponding payment view details
    paymentQrisView.classList.add('hidden');
    paymentBankView.classList.add('hidden');
    paymentCardView.classList.add('hidden');

    if (currentPaymentMethod.includes('QRIS')) {
        paymentQrisView.classList.remove('hidden');
    } else if (currentPaymentMethod.includes('Virtual Account')) {
        paymentBankView.classList.remove('hidden');
    } else {
        paymentCardView.classList.remove('hidden');
    }

    // Hide loading screen
    paymentVerifying.classList.add('hidden');
}

// Step 2: Simulate Gateway Verification & Confirm Order Payment
async function handleSimulatePayment() {
    paymentVerifying.classList.remove('hidden');
    payNowBtn.disabled = true;

    try {
        // Wait 2 seconds simulating credit verification / webhook callbacks
        await new Promise(resolve => setTimeout(resolve, 2000));

        // 1. Update order status to 'Paid' in 'orders' table
        const { error: orderUpdateErr } = await supabaseClient
            .from('orders')
            .update({ status: 'Paid' })
            .eq('id', currentOrderId);

        if (orderUpdateErr) throw orderUpdateErr;

        // 2. Decrement stock for each item purchased
        for (const item of shoppingCart) {
            // Get latest product data to verify stock
            const { data: currentProd, error: prodErr } = await supabaseClient
                .from('products')
                .select('stock')
                .eq('id', item.product.id)
                .single();

            if (!prodErr && currentProd) {
                const updatedStock = Math.max(0, currentProd.stock - item.quantity);
                
                await supabaseClient
                    .from('products')
                    .update({ stock: updatedStock })
                    .eq('id', item.product.id);
            }
        }

        // Show verification success toast
        showToast('Payment Validated', 'Simulated transaction validated successfully!', 'success');

        // Transition to Step 3: Success Receipt
        transitionToSuccessReceipt();

    } catch (err) {
        console.error('Payment confirmation failure:', err);
        showToast('Fulfillment Error', err.message || 'Failed to update order state.', 'error');
        paymentVerifying.classList.add('hidden');
        payNowBtn.disabled = false;
    }
}

// Transition to success screen & populate variables
function transitionToSuccessReceipt() {
    checkoutStepPayment.classList.add('hidden');
    checkoutStepSuccess.classList.remove('hidden');

    receiptOrderId.textContent = `ORD-${currentOrderId}`;
    receiptBuyerName.textContent = currentBuyerName;
    receiptBuyerEmail.textContent = currentBuyerEmail;
    receiptPaymentMethod.textContent = currentPaymentMethod;
    receiptTotalPaid.textContent = `$${currentOrderTotal.toFixed(2)}`;

    // Clear cart since transaction successfully finished
    shoppingCart = [];
    updateCartUI();
}

// Terminate checkout flow, sync data back to main shop
async function finishCheckoutFlow() {
    closeCheckoutModal();
    await fetchAndSyncData();
}

// Seller Dashboard: Mark order paid and update stock manually
async function confirmOrderPayment(order) {
    try {
        const { error: orderErr } = await supabaseClient
            .from('orders')
            .update({ status: 'Paid' })
            .eq('id', order.id);

        if (orderErr) throw orderErr;

        // Fetch order items to decrement stock
        const { data: items, error: itemsErr } = await supabaseClient
            .from('order_items')
            .select('*')
            .eq('order_id', order.id);

        if (itemsErr) throw itemsErr;

        // Decrement stock for each item
        for (const item of items) {
            if (item.product_id) {
                const { data: prod, error: prodErr } = await supabaseClient
                    .from('products')
                    .select('stock')
                    .eq('id', item.product_id)
                    .single();

                if (!prodErr && prod) {
                    const newStock = Math.max(0, prod.stock - item.quantity);
                    await supabaseClient
                        .from('products')
                        .update({ stock: newStock })
                        .eq('id', item.product_id);
                }
            }
        }

        showToast('Order Confirmed', `Order #ORD-${order.id} marked as Paid. Inventory updated.`, 'success');
        await fetchOrders();
        await fetchAndSyncData();
    } catch (err) {
        console.error('Error verifying order manually:', err);
        showToast('Error', 'Could not confirm order.', 'error');
    }
}

// Seller Dashboard: Delete order record
async function deleteOrder(orderId) {
    if (!confirm(`Are you sure you want to delete order record #ORD-${orderId}?`)) return;

    try {
        const { error } = await supabaseClient
            .from('orders')
            .delete()
            .eq('id', orderId);

        if (error) throw error;

        showToast('Order Deleted', `Removed order #ORD-${orderId} from transaction logs.`, 'success');
        await fetchOrders();
    } catch (err) {
        console.error('Error deleting order record:', err);
        showToast('Database Error', 'Could not delete order log.', 'error');
    }
}

// Open Form Modal for Listing/Editing
function openProductModal(product = null) {
    productModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    if (product) {
        modalTitle.textContent = 'Edit Product';
        editProductId.value = product.id;
        prodName.value = product.name;
        prodCategory.value = product.category;
        prodPrice.value = product.price;
        prodStock.value = product.stock;
        prodImage.value = product.image_url || '';
        prodDesc.value = product.description || '';
    } else {
        modalTitle.textContent = 'List New Product';
        editProductId.value = '';
        productForm.reset();
    }
}

// Close Form Modal
function closeProductModal() {
    productModal.classList.add('hidden');
    document.body.style.overflow = '';
    productForm.reset();
}

// Create or Update Product in DB
async function handleProductFormSubmit(e) {
    e.preventDefault();

    if (!supabaseClient) {
        showToast('Action Denied', 'Database connection not available.', 'error');
        return;
    }

    const id = editProductId.value;
    const name = prodName.value.trim();
    const category = prodCategory.value;
    const price = parseFloat(prodPrice.value);
    const stock = parseInt(prodStock.value);
    const image_url = prodImage.value.trim();
    const description = prodDesc.value.trim();

    if (!name || isNaN(price) || isNaN(stock)) {
        showToast('Validation Error', 'Invalid input data.', 'error');
        return;
    }

    const submitBtn = document.getElementById('save-product-submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

    const productPayload = { name, category, price, stock, image_url, description };

    try {
        if (id) {
            // Update Existing Product
            const { error } = await supabaseClient
                .from('products')
                .update(productPayload)
                .eq('id', id);

            if (error) throw error;
            showToast('Product Updated', `Successfully updated "${name}".`, 'success');
        } else {
            // Insert New Product
            const { error } = await supabaseClient
                .from('products')
                .insert([productPayload]);

            if (error) throw error;
            showToast('Product Listed', `Successfully listed "${name}" in the store.`, 'success');
        }

        closeProductModal();
        await fetchAndSyncData();

    } catch (err) {
        console.error('Error saving product:', err);
        showToast('Database Error', err.message || 'Could not save the product.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Delete Product Action
async function deleteProduct(id) {
    if (!supabaseClient) return;

    const item = productsData.find(p => p.id === id);
    const name = item ? item.name : 'this item';

    if (!confirm(`Are you sure you want to delete "${name}" from the store?`)) return;

    try {
        const { error } = await supabaseClient
            .from('products')
            .delete()
            .eq('id', id);

        if (error) throw error;

        showToast('Product Deleted', `Removed "${name}" from listings.`, 'success');
        await fetchAndSyncData();
    } catch (err) {
        console.error('Error deleting product:', err);
        showToast('Database Error', err.message || 'Could not delete product.', 'error');
    }
}

// Show/Hide Loading Skeletons
function showLoadingState(isLoading) {
    if (isLoading) {
        productsLoading.classList.remove('hidden');
        productsGrid.classList.add('hidden');
        productsEmpty.classList.add('hidden');
    } else {
        productsLoading.classList.add('hidden');
    }
}

// Copy SQL Schema Helper to clipboard
function copySqlSchema() {
    const sqlCode = `-- 1. Products Table
create table products (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  price numeric not null,
  stock integer not null default 10,
  image_url text,
  category text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Orders Table
create table orders (
  id bigint generated always as identity primary key,
  buyer_name text not null,
  buyer_email text not null,
  payment_method text not null,
  total_amount numeric not null,
  status text not null default 'Pending Payment',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Order Items Table
create table order_items (
  id bigint generated always as identity primary key,
  order_id bigint references orders(id) on delete cascade not null,
  product_id bigint references products(id) on delete set null,
  product_name text not null,
  price numeric not null,
  quantity integer not null
);`;

    navigator.clipboard.writeText(sqlCode).then(() => {
        showToast('Copied', 'SQL Table script copied to clipboard.', 'info');
    }).catch(() => {
        showToast('Error', 'Failed to copy SQL script.', 'error');
    });
}

// Safe Escaping HTML strings
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Toast Notifications System
function showToast(title, message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-exclamation';
    if (type === 'warning') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `
        <i class="fa-solid ${icon} toast-icon"></i>
        <div class="toast-content">
            <div class="toast-title">${escapeHTML(title)}</div>
            <div class="toast-message">${escapeHTML(message)}</div>
        </div>
    `;

    toastContainer.appendChild(toast);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}
