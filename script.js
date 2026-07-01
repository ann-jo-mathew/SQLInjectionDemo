// ==========================================
// PRESENTATION LOGIC
// ==========================================
let currentSlideIndex = 1;
const totalSlides = 12;
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const slideCounter = document.getElementById('slideCounter');
const progressBar = document.getElementById('progressBar');
const presentationContainer = document.getElementById('presentation-container');
const demoContainer = document.getElementById('demo-container');

function updatePresentation() {
    // Hide all
    slides.forEach(s => s.classList.remove('active'));
    
    // Show current
    const currentSlide = document.querySelector(`.slide[data-slide="${currentSlideIndex}"]`);
    if(currentSlide) currentSlide.classList.add('active');

    // Update Counter & Bar
    slideCounter.textContent = `${currentSlideIndex} / ${totalSlides}`;
    progressBar.style.width = `${(currentSlideIndex / totalSlides) * 100}%`;

    // Button states
    prevBtn.style.opacity = currentSlideIndex === 1 ? '0.5' : '1';
    prevBtn.style.pointerEvents = currentSlideIndex === 1 ? 'none' : 'auto';
    nextBtn.style.opacity = currentSlideIndex === totalSlides ? '0.5' : '1';
    nextBtn.style.pointerEvents = currentSlideIndex === totalSlides ? 'none' : 'auto';
}

prevBtn.addEventListener('click', () => {
    if (currentSlideIndex > 1) {
        currentSlideIndex--;
        updatePresentation();
    }
});

nextBtn.addEventListener('click', () => {
    if (currentSlideIndex < totalSlides) {
        currentSlideIndex++;
        updatePresentation();
    }
});

// Keyboard Navigation for Presentation
document.addEventListener('keydown', (e) => {
    if (presentationContainer.style.display !== 'none') {
        if (e.key === 'ArrowRight' || e.key === ' ') {
            nextBtn.click();
        } else if (e.key === 'ArrowLeft') {
            prevBtn.click();
        }
    }
});

// Initialize PPT
updatePresentation();

// ==========================================
// DEMO INTEGRATION LOGIC
// ==========================================
const startDemoBtn = document.getElementById('startDemoBtn');
const returnToPPTBtn = document.getElementById('returnToPPTBtn');

startDemoBtn.addEventListener('click', () => {
    presentationContainer.style.display = 'none';
    demoContainer.style.display = 'block';
    // Reset Demo state just in case
    resetDemo();
});

returnToPPTBtn.addEventListener('click', () => {
    // Close Modal
    overlay.classList.remove('active');
    
    // Hide Demo, Show PPT
    demoContainer.style.display = 'none';
    presentationContainer.style.display = 'flex';
    
    // Jump to Slide 8 (The Impact)
    currentSlideIndex = 8;
    updatePresentation();
});


// ==========================================
// SQLi DEMO ENGINE LOGIC
// ==========================================
const form = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const sqlQueryDisplay = document.getElementById('sqlQuery');
const securityToggle = document.getElementById('securityToggle');
const toggleLabel = document.getElementById('toggleLabel');
const overlay = document.getElementById('overlay');
const closeModalBtn = document.getElementById('closeModal');
const modal = document.getElementById('modalBox');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const animationContainer = document.getElementById('animationContainer');
const payloadHint = document.getElementById('payloadHint');

// Dashboard Elements
const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const productSelect = document.getElementById('productSelect');
const newPriceInput = document.getElementById('newPrice');
const updatePriceBtn = document.getElementById('updatePriceBtn');
const dashboardSqlQuery = document.getElementById('dashboardSqlQuery');

let isSecure = false;
const sqliPayload = "' OR '1'='1";

// Database State Mock
const db = {
    prod1: { name: 'MacBook Pro M3 Max', originalPrice: 290000.00, currentPrice: 290000.00 },
    prod2: { name: 'iPhone 15 Pro Titanium', originalPrice: 140000.00, currentPrice: 140000.00 },
    prod3: { name: 'Apple Watch Ultra 2', originalPrice: 89000.00, currentPrice: 89000.00 }
};

// 1. Login Logic
payloadHint.addEventListener('click', () => {
    usernameInput.value = sqliPayload;
    updateLoginQueryDisplay();
});

securityToggle.addEventListener('change', (e) => {
    isSecure = e.target.checked;
    toggleLabel.textContent = isSecure ? "Secure Mode (Input Validation On)" : "Vulnerable Mode (No Validation)";
    toggleLabel.className = isSecure ? "secure" : "";
    updateLoginQueryDisplay();
});

form.addEventListener('input', updateLoginQueryDisplay);

function updateLoginQueryDisplay() {
    let userVal = usernameInput.value;
    let passVal = passwordInput.value;
    
    if (isSecure) {
        userVal = userVal.replace(/'/g, "''"); 
        passVal = passVal.replace(/'/g, "''");
    }

    const isExploitAttempt = !isSecure && (userVal.includes(sqliPayload) || passVal.includes(sqliPayload));
    
    if (isExploitAttempt) {
        sqlQueryDisplay.innerHTML = `SELECT * FROM users WHERE username = '<span style="color: #fca5a5; font-weight: bold;">${escapeHtml(userVal)}</span>' AND password = '<span style="color: #fbbf24; font-weight: bold;">${escapeHtml(passVal)}</span>'`;
    } else {
        sqlQueryDisplay.innerHTML = `SELECT * FROM users WHERE username = '<span style="color: #fbbf24; font-weight: bold;">${escapeHtml(userVal)}</span>' AND password = '<span style="color: #fbbf24; font-weight: bold;">${escapeHtml(passVal)}</span>'`;
    }
}

function escapeHtml(unsafe) {
    return unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const userVal = usernameInput.value;
    const passVal = passwordInput.value;

    returnToPPTBtn.style.display = 'none'; // Ensure hide

    if (isSecure) {
        if (userVal === "admin" && passVal === "admin123") {
            showModal('Login Successful', 'Welcome back, admin.', 'secure-success', '✅');
            transitionToDashboard();
        } else {
            showModal('Access Denied', 'Invalid credentials. (SQLi payloads are treated strictly as literal text and neutralized).', 'blocked', '🛡️');
        }
    } else {
        if (userVal.includes(sqliPayload) || passVal.includes(sqliPayload)) {
            showModal('SYSTEM COMPROMISED!', 'Authentication bypassed using SQL Injection!', 'success', '⚠️');
            transitionToDashboard();
        } else if (userVal === "admin" && passVal === "admin123") {
            showModal('Login Successful', 'Welcome back, admin.', 'secure-success', '✅');
            transitionToDashboard();
        } else {
            showModal('Access Denied', 'Invalid credentials.', 'blocked', '❌');
        }
    }
});

function transitionToDashboard() {
    setTimeout(() => {
        overlay.classList.remove('active');
        loginView.style.display = 'none';
        dashboardView.style.display = 'flex';
    }, 2000);
}

// 2. Dashboard Logic
updatePriceBtn.addEventListener('click', () => {
    const targetProd = productSelect.value;
    const newPrice = parseFloat(newPriceInput.value);
    
    if (isNaN(newPrice)) return;
    
    // Update State
    db[targetProd].currentPrice = newPrice;
    
    // Simulate DB Query
    dashboardSqlQuery.innerHTML = `UPDATE products SET price = <span style="color: #fca5a5; font-weight: bold;">${newPrice.toFixed(2)}</span> WHERE product_name = '${db[targetProd].name}'`;
    
    // UI Update
    const priceEl = document.getElementById(`price-${targetProd}`);
    priceEl.classList.add('tampered');
    
    setTimeout(() => {
        priceEl.textContent = `₹${newPrice.toFixed(2)}`;
        setTimeout(() => priceEl.classList.remove('tampered'), 500);
    }, 200);
});

// Bind all Buy Buttons
document.querySelectorAll('.btn-buy').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const prodId = e.target.getAttribute('data-id');
        const item = db[prodId];
        const loss = item.originalPrice - item.currentPrice;
        
        if (item.currentPrice < item.originalPrice) {
            showModal('Tampered Purchase Complete!', `You bought the ${item.name} for only ₹${item.currentPrice.toFixed(2)}.<br><br><strong>Financial Impact:</strong> The company lost ₹${loss.toFixed(2)} due to data tampering.`, 'success', '💸');
            // Show PPT Return button after successful exploit purchase
            returnToPPTBtn.style.display = 'block';
        } else {
            showModal('Purchase Complete!', `You bought the ${item.name} for ₹${item.currentPrice.toFixed(2)}.`, 'secure-success', '🛒');
            returnToPPTBtn.style.display = 'none';
        }
    });
});

function showModal(title, message, typeClass, icon) {
    modalTitle.textContent = title;
    modalMessage.innerHTML = message;
    modal.className = 'modal ' + typeClass; 
    animationContainer.textContent = icon;
    overlay.classList.add('active');
}

closeModalBtn.addEventListener('click', () => overlay.classList.remove('active'));

function resetDemo() {
    loginView.style.display = 'flex';
    dashboardView.style.display = 'none';
    form.reset();
    isSecure = false;
    securityToggle.checked = false;
    toggleLabel.textContent = "Vulnerable Mode (No Validation)";
    toggleLabel.className = "";
    
    // Reset DB and UI Prices
    Object.keys(db).forEach(key => {
        db[key].currentPrice = db[key].originalPrice;
        document.getElementById(`price-${key}`).textContent = `₹${db[key].originalPrice.toFixed(2)}`;
    });
    
    dashboardSqlQuery.innerHTML = `-- Awaiting action --`;
    updateLoginQueryDisplay();
}

// Init
updateLoginQueryDisplay();
