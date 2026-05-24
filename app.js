// State
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let userName = localStorage.getItem('userName') || 'My Home';
let userPlan = localStorage.getItem('userPlan') || 'Pro Plan';
let userPlanExpiry = localStorage.getItem('userPlanExpiry') || null;
let customCategories = JSON.parse(localStorage.getItem('customCategories')) || [];
let userLogo = localStorage.getItem('userLogo') || '';
let userFrame = localStorage.getItem('userFrame') || 'none';
let monthlyBudget = parseFloat(localStorage.getItem('monthlyBudget')) || 0;
let isOperatorMode = localStorage.getItem('isOperatorMode') === 'true';

const predefinedCategories = ['Groceries', 'Utilities', 'Rent/Mortgage', 'Fees', 'Entertainment', 'Other'];
const categoryClassMap = {
    'Groceries': 'cat-groceries',
    'Utilities': 'cat-utilities',
    'Rent/Mortgage': 'cat-rent',
    'Fees': 'cat-fees',
    'Entertainment': 'cat-entertainment',
    'Other': 'cat-other'
};

// DOM Elements
const form = document.getElementById('expense-form');
const nameInput = document.getElementById('expense-name');
const amountInput = document.getElementById('expense-amount');
const dateInput = document.getElementById('expense-date');
const statusInput = document.getElementById('expense-status');
const categoryInput = document.getElementById('expense-category');
const totalAmountDisplay = document.getElementById('total-amount');
const expenseList = document.getElementById('expense-list');
const filterCategory = document.getElementById('filter-category');
const brandLogo = document.querySelector('.logo');

// Custom Select Elements
const customSelect = document.getElementById('custom-category-select');
const customOptions = document.getElementById('custom-category-options');
const selectedValue = customSelect ? customSelect.querySelector('.selected-value') : null;
const btnAddCustomCategory = document.getElementById('btn-add-custom-category');

// Nav Elements
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

// Report Elements
const reportTableBody = document.getElementById('report-table-body');
const reportTotal = document.getElementById('report-total');
const printBtn = document.getElementById('print-pdf-btn');
const exportJpgBtn = document.getElementById('export-jpg-btn');
const reportMonthlySummary = document.getElementById('report-monthly-summary');
const monthlySummaryGrid = document.getElementById('monthly-summary-grid');
const reportCategoryBreakdown = document.getElementById('report-category-breakdown');
const categoryBreakdownGrid = document.getElementById('category-breakdown-grid');
const clearReportBtn = document.getElementById('clear-report-btn');

// Settings Elements
const clearDataBtn = document.getElementById('clear-data-btn');
const sidebarAvatar = document.getElementById('sidebar-avatar-initial');
const sidebarName = document.getElementById('sidebar-user-name');
const sidebarRole = document.getElementById('sidebar-user-role');
const settingNameInput = document.getElementById('setting-user-name');
const settingLogoInput = document.getElementById('setting-logo-url');
const settingLogoFrame = document.getElementById('setting-logo-frame');
const settingBudgetInput = document.getElementById('setting-budget-amount');
const saveNameBtn = document.getElementById('save-name-btn');
const resetProfileBtn = document.getElementById('reset-profile-btn');
const operatorModeBtn = document.getElementById('operator-mode-btn');
const planCards = document.querySelectorAll('.plan-card');
const supportSection = document.getElementById('support-section');
const supportBtn = document.getElementById('support-btn');

// Payment Modal Elements
const paymentModal = document.getElementById('payment-modal');
const paymentPlanTitle = document.getElementById('payment-plan-title');
const paymentPlanPrice = document.getElementById('payment-plan-price');
const paymentSelectionUi = document.getElementById('payment-selection-ui');
const paymentWaitingUi = document.getElementById('payment-waiting-ui');
const paymentAppSelect = document.getElementById('payment-app-select');
const paymentTargetDisplay = document.getElementById('payment-target-display');
const paymentAppNameDisplay = document.getElementById('payment-app-name-display');
const proceedPaymentBtn = document.getElementById('proceed-payment-btn');
const cancelPaymentBtn = document.getElementById('cancel-payment-btn');

// Screenshot verification elements
const paymentVerificationUi = document.getElementById('payment-verification-ui');
const screenshotUpload = document.getElementById('screenshot-upload');
const screenshotPreview = document.getElementById('screenshot-preview');
const uploadPlaceholder = document.getElementById('upload-placeholder');
const submitScreenshotBtn = document.getElementById('submit-screenshot-btn');
const verificationStatus = document.getElementById('verification-status');
let pendingPlanSelection = null;
const planPrices = {
    'Free Plan': 0,
    'Pro Plan': 100,
    'Super Plan': 200,
    'Deluxe Plan': 300
};

// Initialize App
function init() {
    // Check Subscription Expiry
    if (userPlan !== 'Free Plan' && userPlanExpiry) {
        const now = Date.now();
        if (now > parseInt(userPlanExpiry)) {
            alert(`Your ${userPlan} subscription has expired after 30 days. You have been downgraded to the Free Plan.`);
            userPlan = 'Free Plan';
            userPlanExpiry = null;
            localStorage.setItem('userPlan', userPlan);
            localStorage.removeItem('userPlanExpiry');
        }
    }

    dateInput.valueAsDate = new Date();
    renderCustomCategories();
    renderExpenses();
    updateTotal();
    initSettings();
    applyFeatureToggles();
    
    if (document.getElementById('reports-view').classList.contains('active')) {
        renderReport();
    }
}

function applyFeatureToggles() {
    const isPro = userPlan.includes('Pro');
    const isSuper = userPlan.includes('Super');
    const isDeluxe = userPlan.includes('Deluxe');

    const hasMonthlySummary = isPro || isSuper || isDeluxe;
    const hasAdvancedReports = isSuper || isDeluxe;
    const hasCustomCategories = isSuper || isDeluxe;
    const hasSupport = isPro || isSuper || isDeluxe;

    if (btnAddCustomCategory) btnAddCustomCategory.style.display = hasCustomCategories ? 'flex' : 'none';
    if (reportMonthlySummary) reportMonthlySummary.style.display = hasMonthlySummary ? 'block' : 'none';
    if (reportCategoryBreakdown) reportCategoryBreakdown.style.display = hasAdvancedReports ? 'block' : 'none';
    if (exportJpgBtn) exportJpgBtn.style.display = isDeluxe ? 'flex' : 'none';
    
    if (supportSection) {
        supportSection.style.display = hasSupport ? 'block' : 'none';
        if (isDeluxe) {
            supportBtn.innerText = '⭐ Priority First-Class Support';
            supportBtn.style.backgroundColor = 'hsl(45, 100%, 50%)';
            supportBtn.style.color = '#000';
            supportBtn.onclick = () => window.location.href = "mailto:sohankumargola@gmail.com?subject=Priority%20Support";
        } else {
            supportBtn.innerText = '✉️ Email Support';
            supportBtn.style.backgroundColor = 'var(--accent-primary)';
            supportBtn.style.color = 'white';
            supportBtn.onclick = () => window.location.href = "mailto:sohankumargola@gmail.com?subject=Standard%20Support";
        }
    }
}

// Generate unique ID
function generateID() {
    return Math.floor(Math.random() * 100000000).toString();
}

// Custom Categories Logic
function renderCustomCategories() {
    const existingCustoms = customOptions.querySelectorAll('.custom-option.user-added');
    existingCustoms.forEach(el => el.remove());

    if (filterCategory) {
        Array.from(filterCategory.options).forEach(opt => {
            if (opt.value !== 'All' && !predefinedCategories.includes(opt.value)) {
                opt.remove();
            }
        });
    }

    const hasCustomCategories = userPlan.includes('Super') || userPlan.includes('Deluxe');
    if (!hasCustomCategories) return;

    customCategories.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'custom-option user-added';
        div.setAttribute('data-value', cat.name);
        div.innerHTML = `<span class="color-dot" style="background-color: ${cat.color}"></span> <span style="flex-grow:1;">${cat.name}</span>`;
        
        // Add Delete Button if plan allows custom categories
        if (hasCustomCategories) {
            const delBtn = document.createElement('span');
            delBtn.innerHTML = '&times;';
            delBtn.style.color = 'var(--danger)';
            delBtn.style.fontWeight = 'bold';
            delBtn.style.padding = '0 0.5rem';
            delBtn.style.marginLeft = 'auto';
            delBtn.title = "Delete custom category";
            delBtn.onclick = (e) => {
                e.stopPropagation();
                if(confirm(`Delete custom category '${cat.name}'?`)) {
                    customCategories = customCategories.filter(c => c.name !== cat.name);
                    localStorage.setItem('customCategories', JSON.stringify(customCategories));
                    
                    // Reassign deleted category to 'Other'
                    expenses.forEach(ex => { if(ex.category === cat.name) ex.category = 'Other'; });
                    saveToLocalStorage();
                    
                    if (categoryInput.value === cat.name) {
                        categoryInput.value = '';
                        if (selectedValue) selectedValue.innerHTML = 'Select Category';
                    }
                    
                    renderCustomCategories();
                    renderExpenses();
                }
            };
            div.appendChild(delBtn);
        }

        div.addEventListener('click', () => selectCategoryOption(div, cat.name));
        customOptions.insertBefore(div, btnAddCustomCategory);

        if (filterCategory) {
            const opt = document.createElement('option');
            opt.value = cat.name;
            opt.innerText = cat.name;
            filterCategory.appendChild(opt);
        }
    });
}

function selectCategoryOption(element, value) {
    categoryInput.value = value;
    const colorDot = element.querySelector('.color-dot');
    const colorStyle = colorDot.style.backgroundColor ? `style="background-color: ${colorDot.style.backgroundColor}"` : '';
    const colorClass = colorDot.className.includes('cat-') ? colorDot.className : 'color-dot';
    
    selectedValue.innerHTML = `<span class="${colorClass}" ${colorStyle}></span> ${value}`;
    
    customSelect.classList.remove('open');
    customOptions.classList.remove('open');
}

if (customSelect && customOptions) {
    customSelect.addEventListener('click', () => {
        customSelect.classList.toggle('open');
        customOptions.classList.toggle('open');
    });

    document.querySelectorAll('.custom-option:not(.user-added)').forEach(option => {
        option.addEventListener('click', function() {
            selectCategoryOption(this, this.getAttribute('data-value'));
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select-wrapper')) {
            customSelect.classList.remove('open');
            customOptions.classList.remove('open');
        }
    });
}

if (btnAddCustomCategory) {
    btnAddCustomCategory.addEventListener('click', () => {
        const catName = prompt('Enter new category name:');
        if (catName && catName.trim() !== '') {
            const name = catName.trim();
            if (predefinedCategories.includes(name) || customCategories.some(c => c.name === name)) {
                alert('Category already exists!');
                return;
            }
            const hue = Math.floor(Math.random() * 360);
            const color = `hsl(${hue}, 80%, 65%)`;
            
            customCategories.push({ name: name, color: color });
            localStorage.setItem('customCategories', JSON.stringify(customCategories));
            renderCustomCategories();
            
            const newOption = Array.from(customOptions.querySelectorAll('.custom-option.user-added')).find(el => el.getAttribute('data-value') === name);
            if(newOption) selectCategoryOption(newOption, name);
        }
    });
}

// Tab Switching Logic
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = item.getAttribute('data-target');
        if(!targetId) return;
        
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');

        views.forEach(view => view.classList.remove('active'));
        document.getElementById(targetId).classList.add('active');
        
        if (targetId === 'reports-view') {
            renderReport();
        }
    });
});

if (printBtn) {
    printBtn.addEventListener('click', () => {
        window.print();
    });
}

if (exportJpgBtn) {
    exportJpgBtn.addEventListener('click', () => {
        const reportElement = document.getElementById('reports-view');
        const headerButtons = document.querySelector('.reports-header div');
        
        // Hide buttons temporarily so they aren't in the picture
        if (headerButtons) headerButtons.style.display = 'none';
        
        html2canvas(reportElement, {
            backgroundColor: '#111827', // using the dark background theme color
            scale: 2 // High resolution
        }).then(canvas => {
            // Restore buttons
            if (headerButtons) headerButtons.style.display = 'flex';
            
            const imgData = canvas.toDataURL('image/jpeg', 0.9);
            const link = document.createElement('a');
            link.download = 'Expense_Report.jpg';
            link.href = imgData;
            link.click();
        });
    });
}

if (clearDataBtn) {
    clearDataBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all expenses? This cannot be undone.')) {
            expenses = [];
            customCategories = [];
            localStorage.removeItem('customCategories');
            saveToLocalStorage();
            renderCustomCategories();
            renderExpenses();
            updateTotal();
            alert('All expense data has been deleted.');
        }
    });
}

if (clearReportBtn) {
    clearReportBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear your entire report? This will delete all your expenses.')) {
            expenses = [];
            saveToLocalStorage();
            renderExpenses();
            updateTotal();
            alert('Report has been deleted.');
        }
    });
}

// Add Expense
function addExpense(e) {
    e.preventDefault();

    if (nameInput.value.trim() === '' || amountInput.value.trim() === '' || categoryInput.value === '') {
        alert('Please fill in all fields and select a category.');
        return;
    }

    const expense = {
        id: generateID(),
        name: nameInput.value,
        amount: Math.round(+amountInput.value),
        date: dateInput.value,
        status: statusInput.value,
        category: categoryInput.value
    };

    expenses.push(expense);
    saveToLocalStorage();
    
    nameInput.value = '';
    amountInput.value = '';
    dateInput.valueAsDate = new Date(); 
    statusInput.value = 'Completed';
    categoryInput.value = '';
    if (selectedValue) selectedValue.innerHTML = 'Select Category';

    renderExpenses();
    updateTotal();
}

function removeExpense(id) {
    expenses = expenses.filter(expense => expense.id !== id);
    saveToLocalStorage();
    renderExpenses();
    updateTotal();
}

function toggleStatus(id) {
    const expense = expenses.find(e => e.id === id);
    if (expense) {
        expense.status = expense.status === 'Pending' ? 'Completed' : 'Pending';
        saveToLocalStorage();
        renderExpenses();
    }
}

if (filterCategory) {
    filterCategory.addEventListener('change', renderExpenses);
}

// Helper to get category style info
function getCategoryStyle(catName) {
    if (predefinedCategories.includes(catName)) {
        return { class: categoryClassMap[catName] || 'cat-other', style: '' };
    }
    const custom = customCategories.find(c => c.name === catName);
    if (custom) {
        return { class: 'color-dot', style: `background-color: ${custom.color}; color: #000;` };
    }
    return { class: 'cat-other', style: '' };
}

function renderExpenses() {
    expenseList.innerHTML = '';
    
    const filterValue = filterCategory ? filterCategory.value : 'All';
    const filteredExpenses = filterValue === 'All' 
        ? expenses 
        : expenses.filter(expense => expense.category === filterValue);

    const sortedExpenses = [...filteredExpenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedExpenses.length === 0) {
        expenseList.innerHTML = `<div class="empty-state">No expenses found. Add some above!</div>`;
        return;
    }

    sortedExpenses.forEach(expense => {
        const item = document.createElement('div');
        item.classList.add('expense-item');
        
        const dateObj = new Date(expense.date);
        const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        
        const currentStatus = expense.status || 'Completed';
        const statusBadgeClass = currentStatus === 'Completed' ? 'status-completed' : 'status-pending';

        let displayCategory = expense.category || 'Other';
        const hasCustomCategories = userPlan.includes('Super') || userPlan.includes('Deluxe');
        if (!hasCustomCategories && !predefinedCategories.includes(displayCategory)) {
            displayCategory = 'Other';
        }
        const catStyleInfo = getCategoryStyle(displayCategory);

        item.innerHTML = `
            <div class="expense-info">
                <span class="expense-name">${expense.name}</span>
                <div class="expense-meta">
                    <span class="status-badge ${statusBadgeClass}">${currentStatus}</span>
                    <span class="expense-category-badge ${catStyleInfo.class}" style="${catStyleInfo.style}">${displayCategory}</span>
                    <span class="expense-date-display">${formattedDate}</span>
                </div>
            </div>
            <div class="expense-amount-actions">
                <span class="expense-amount">₹${Math.round(expense.amount).toLocaleString('en-IN')}</span>
                <button class="btn-toggle-status" onclick="toggleStatus('${expense.id}')" title="Toggle Status">Toggle</button>
                <button class="btn-delete" onclick="removeExpense('${expense.id}')" title="Delete Expense">&times;</button>
            </div>
        `;
        
        expenseList.appendChild(item);
    });
}

function renderReport() {
    reportTableBody.innerHTML = '';
    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (sortedExpenses.length === 0) {
        reportTableBody.innerHTML = `<tr><td colspan="5" class="empty-state" style="text-align:center;">No expenses to report.</td></tr>`;
        reportTotal.innerText = '₹0';
        monthlySummaryGrid.innerHTML = '<p class="text-muted">No data.</p>';
        categoryBreakdownGrid.innerHTML = '<p class="text-muted">No data.</p>';
        return;
    }

    let total = 0;
    const monthlyData = {};
    const categoryData = {};

    sortedExpenses.forEach(expense => {
        const tr = document.createElement('tr');
        const dateObj = new Date(expense.date);
        const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        const currentStatus = expense.status || 'Completed';
        const badgeClass = currentStatus === 'Completed' ? 'status-completed' : 'status-pending';
        let displayCategory = expense.category || 'Other';
        const hasCustomCategories = userPlan.includes('Super') || userPlan.includes('Deluxe');
        if (!hasCustomCategories && !predefinedCategories.includes(displayCategory)) {
            displayCategory = 'Other';
        }

        tr.innerHTML = `
            <td>${formattedDate}</td>
            <td>${expense.name}</td>
            <td>${displayCategory}</td>
            <td><span class="status-badge ${badgeClass}">${currentStatus}</span></td>
            <td class="text-right">₹${Math.round(expense.amount).toLocaleString('en-IN')}</td>
            <td class="text-right">
                <button class="btn-delete" style="font-size:1.5rem; color:var(--danger); background:transparent; border:none; cursor:pointer; padding:0 0.5rem;" onclick="removeExpense('${expense.id}')" title="Delete Expense">&times;</button>
            </td>
        `;
        reportTableBody.appendChild(tr);
        total += expense.amount;

        const monthYear = dateObj.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        monthlyData[monthYear] = (monthlyData[monthYear] || 0) + expense.amount;
        categoryData[displayCategory] = (categoryData[displayCategory] || 0) + expense.amount;
    });
    
    reportTotal.innerText = `₹${Math.round(total).toLocaleString('en-IN')}`;

    monthlySummaryGrid.innerHTML = '';
    Object.keys(monthlyData).forEach(month => {
        const card = document.createElement('div');
        card.className = 'report-summary-card';
        card.innerHTML = `<span class="title">${month}</span><span class="amount">₹${Math.round(monthlyData[month]).toLocaleString('en-IN')}</span>`;
        monthlySummaryGrid.appendChild(card);
    });

    categoryBreakdownGrid.innerHTML = '';
    Object.keys(categoryData).forEach(cat => {
        const card = document.createElement('div');
        card.className = 'report-summary-card';
        card.innerHTML = `<span class="title">${cat}</span><span class="amount">₹${Math.round(categoryData[cat]).toLocaleString('en-IN')}</span>`;
        categoryBreakdownGrid.appendChild(card);
    });
}

function updateTotal() {
    const total = expenses.reduce((acc, item) => (acc += item.amount), 0);
    const roundedTotal = Math.round(total);
    const currentTotalText = totalAmountDisplay.innerText.replace(/,/g, '');
    const currentTotal = parseFloat(currentTotalText) || 0;
    
    animateValue(totalAmountDisplay, currentTotal, roundedTotal, 500);

    const budgetContainer = document.getElementById('budget-container');
    if (budgetContainer) {
        if (monthlyBudget > 0) {
            budgetContainer.style.display = 'block';
            document.getElementById('budget-amount-display').innerText = monthlyBudget.toLocaleString('en-IN');
            
            const percentage = Math.min((total / monthlyBudget) * 100, 100);
            const isOverBudget = total > monthlyBudget;
            const percentageUsed = Math.round((total / monthlyBudget) * 100);
            
            document.getElementById('budget-status').innerText = `${percentageUsed}% used`;
            document.getElementById('budget-status').style.color = isOverBudget ? 'var(--danger)' : 'var(--text-secondary)';
            
            const progressBar = document.getElementById('budget-progress');
            progressBar.style.width = `${percentage}%`;
            progressBar.style.backgroundColor = isOverBudget ? 'var(--danger)' : 'var(--accent-primary)';
            
            const remaining = monthlyBudget - total;
            const remainingDisplay = document.getElementById('budget-remaining-display');
            if (remainingDisplay) {
                if (remaining >= 0) {
                    remainingDisplay.innerText = `Remaining: ₹${Math.round(remaining).toLocaleString('en-IN')}`;
                    remainingDisplay.style.color = '#34d399'; // green
                } else {
                    remainingDisplay.innerText = `Over budget by: ₹${Math.round(Math.abs(remaining)).toLocaleString('en-IN')}`;
                    remainingDisplay.style.color = 'var(--danger)'; // red
                }
            }
        } else {
            budgetContainer.style.display = 'none';
        }
    }
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.round(progress * (end - start) + start);
        obj.innerHTML = current.toLocaleString('en-IN');
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = end.toLocaleString('en-IN');
        }
    };
    window.requestAnimationFrame(step);
}

function saveToLocalStorage() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    if (document.getElementById('reports-view').classList.contains('active')) {
        renderReport();
    }
}

// Settings Action Listeners
function initSettings() {
    if (sidebarName) sidebarName.innerText = userName;
    if (sidebarRole) sidebarRole.innerText = userPlan;
    if (settingNameInput) settingNameInput.value = userName;
    if (settingLogoFrame) settingLogoFrame.value = userFrame;
    if (settingBudgetInput) settingBudgetInput.value = monthlyBudget > 0 ? monthlyBudget : '';
    
    if (operatorModeBtn) {
        const isOperatorSaved = userName.trim().toLowerCase() === 'sohankumargola@gmail.com';
        
        if (isOperatorSaved) {
            operatorModeBtn.parentElement.style.display = 'block';
        } else {
            operatorModeBtn.parentElement.style.display = 'none';
            // Auto-disable if they change their name away from operator
            if (isOperatorMode) {
                isOperatorMode = false;
                localStorage.setItem('isOperatorMode', 'false');
            }
        }

        if (isOperatorMode) {
            operatorModeBtn.innerHTML = '<span class="icon">❌</span> Disable Operator Mode';
            operatorModeBtn.style.backgroundColor = '#ffd700';
            operatorModeBtn.style.color = '#000';
            operatorModeBtn.disabled = false;
        } else {
            operatorModeBtn.innerHTML = '<span class="icon">👑</span> Enable Operator Mode';
            operatorModeBtn.style.backgroundColor = '#1a1a1a';
            operatorModeBtn.style.color = '#ffd700';
            operatorModeBtn.disabled = false;
        }
    }
    
    if (brandLogo) {
        brandLogo.innerHTML = '₹';
        brandLogo.style.background = 'var(--accent-primary)';
        brandLogo.style.boxShadow = '0 4px 15px rgba(139, 92, 246, 0.4)';
    }

    if (sidebarAvatar) {
        if (userFrame === 'ring') {
            sidebarAvatar.style.border = '3px solid var(--accent-primary)';
            sidebarAvatar.style.boxShadow = 'none';
        } else if (userFrame === 'glow') {
            sidebarAvatar.style.border = 'none';
            sidebarAvatar.style.boxShadow = '0 0 15px var(--accent-primary)';
        } else if (userFrame === 'border') {
            sidebarAvatar.style.border = '2px solid rgba(255, 255, 255, 0.5)';
            sidebarAvatar.style.boxShadow = 'none';
        } else {
            sidebarAvatar.style.border = 'none';
            sidebarAvatar.style.boxShadow = 'none';
        }

        if (userLogo) {
            sidebarAvatar.innerHTML = `<img src="${userLogo}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;" alt="Avatar">`;
            sidebarAvatar.style.background = 'transparent';
            if (settingLogoInput && !userLogo.startsWith('data:')) {
                settingLogoInput.value = userLogo;
            } else if (settingLogoInput) {
                settingLogoInput.value = '';
                settingLogoInput.placeholder = 'Imported local file (change to replace)';
            }
        } else {
            sidebarAvatar.innerHTML = userName.charAt(0).toUpperCase();
            sidebarAvatar.style.background = 'rgba(255, 255, 255, 0.1)';
            if (settingLogoInput) {
                settingLogoInput.value = '';
                settingLogoInput.placeholder = 'Enter Image URL';
            }
        }
    }
    
    planCards.forEach(card => {
        const btn = card.querySelector('.btn-plan-select');
        if (card.getAttribute('data-plan') === userPlan) {
            card.classList.add('active');
            if(btn) btn.innerText = 'Current Plan';
        } else {
            card.classList.remove('active');
            const planName = card.getAttribute('data-plan').replace(' Plan', '');
            if(btn) btn.innerText = 'Select ' + planName;
        }
    });
}

if (saveNameBtn) {
    saveNameBtn.addEventListener('click', () => {
        const newName = settingNameInput.value.trim();
        if (newName) {
            userName = newName;
            localStorage.setItem('userName', userName);
        }
        
        const fileInput = document.getElementById('setting-logo-file');
        if (fileInput && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const reader = new FileReader();
            reader.onload = function(e) {
                userLogo = e.target.result;
                localStorage.setItem('userLogo', userLogo);
                if (settingLogoFrame) {
                    userFrame = settingLogoFrame.value;
                    localStorage.setItem('userFrame', userFrame);
                }
                if (settingBudgetInput) {
                    monthlyBudget = parseFloat(settingBudgetInput.value) || 0;
                    localStorage.setItem('monthlyBudget', monthlyBudget);
                }
                
                initSettings();
                updateTotal();
                alert('Profile saved with imported image!');
            };
            reader.readAsDataURL(file);
        } else {
            const newUrl = settingLogoInput ? settingLogoInput.value.trim() : '';
            if (newUrl || (!newUrl && !userLogo.startsWith('data:'))) {
                userLogo = newUrl;
                localStorage.setItem('userLogo', userLogo);
            }
            if (settingLogoFrame) {
                userFrame = settingLogoFrame.value;
                localStorage.setItem('userFrame', userFrame);
            }
            if (settingBudgetInput) {
                monthlyBudget = parseFloat(settingBudgetInput.value) || 0;
                localStorage.setItem('monthlyBudget', monthlyBudget);
            }
            
            initSettings();
            updateTotal();
            alert('Profile saved!');
        }
    });
}

if (operatorModeBtn) {
    operatorModeBtn.addEventListener('click', () => {
        const currentName = settingNameInput ? settingNameInput.value.trim().toLowerCase() : userName.trim().toLowerCase();
        
        if (currentName === 'sohankumargola@gmail.com') {
            if (settingNameInput) {
                userName = settingNameInput.value.trim();
                localStorage.setItem('userName', userName);
            }
            
            if (isOperatorMode) {
                // Disable it
                isOperatorMode = false;
                localStorage.setItem('isOperatorMode', 'false');
                alert('Operator Mode Disabled. You must now pay for plans.');
            } else {
                // Enable it
                isOperatorMode = true;
                localStorage.setItem('isOperatorMode', 'true');
                alert('👑 Operator Mode Enabled! You can now select any plan for free.');
            }
            initSettings();
        } else {
            alert('Access Denied: You must type the authorized operator email into the Display Name field first.');
        }
    });
}

if (settingNameInput && operatorModeBtn) {
    settingNameInput.addEventListener('input', () => {
        const val = settingNameInput.value.trim().toLowerCase();
        if (val === 'sohankumargola@gmail.com') {
            operatorModeBtn.parentElement.style.display = 'block';
        } else {
            operatorModeBtn.parentElement.style.display = 'none';
        }
    });
}

if (resetProfileBtn) {
    resetProfileBtn.addEventListener('click', () => {
        if (confirm('Reset profile name and avatar to defaults?')) {
            userName = 'My Home';
            userLogo = '';
            userFrame = 'none';
            localStorage.removeItem('userName');
            localStorage.removeItem('userLogo');
            localStorage.removeItem('userFrame');
            initSettings();
            alert('Profile reset to defaults.');
        }
    });
}

planCards.forEach(card => {
    const btn = card.querySelector('.btn-plan-select');
    if(btn) {
        btn.addEventListener('click', () => {
            const selectedPlan = card.getAttribute('data-plan');
            if (selectedPlan === userPlan) return;
            
            if (selectedPlan === 'Free Plan') {
                if (confirm('Are you sure you want to downgrade to the Free Plan? You will lose access to premium features.')) {
                    grantPlan(selectedPlan);
                }
            } else {
                if (isOperatorMode) {
                    userPlanExpiry = null;
                    localStorage.removeItem('userPlanExpiry');
                    grantPlan(selectedPlan);
                    alert(`👑 Operator Mode Active: ${selectedPlan} granted for free!`);
                    return;
                }
                
                pendingPlanSelection = selectedPlan;
                if (paymentPlanTitle) paymentPlanTitle.innerText = `Upgrade to ${selectedPlan}`;
                if (paymentPlanPrice) paymentPlanPrice.innerText = `₹${planPrices[selectedPlan]}`;
                
                // Show selection UI, hide waiting UI
                if (paymentSelectionUi) paymentSelectionUi.style.display = 'block';
                if (paymentWaitingUi) paymentWaitingUi.style.display = 'none';
                if (paymentVerificationUi) paymentVerificationUi.style.display = 'none';
                
                if (paymentModal) paymentModal.style.display = 'flex';
            }
        });
    }
});

if (cancelPaymentBtn) {
    cancelPaymentBtn.addEventListener('click', () => {
        if (paymentModal) paymentModal.style.display = 'none';
        pendingPlanSelection = null;
    });
}

if (paymentAppSelect && paymentTargetDisplay) {
    paymentAppSelect.addEventListener('change', () => {
        paymentTargetDisplay.innerText = '9999373563';
    });
}

if (proceedPaymentBtn) {
    proceedPaymentBtn.addEventListener('click', () => {
        if (!pendingPlanSelection) return;
        
        const appChoice = paymentAppSelect.value;
        const amount = planPrices[pendingPlanSelection];
        let targetId = "9999373563@paytm";
        let appName = "";
        
        if (appChoice === 'whatsapp') {
            targetId = "9999373563";
            appName = "WhatsApp";
        }
        
        let deepLink = "";
        
        if (appChoice === 'paytm') {
            deepLink = `paytmmp://pay?pa=${targetId}&pn=HomeExpense&am=${amount}&cu=INR`;
            appName = "Paytm";
        } else if (appChoice === 'gpay') {
            deepLink = `tez://upi/pay?pa=${targetId}&pn=HomeExpense&am=${amount}&cu=INR`;
            appName = "Google Pay";
        } else if (appChoice === 'phonepe') {
            deepLink = `phonepe://pay?pa=${targetId}&pn=HomeExpense&am=${amount}&cu=INR`;
            appName = "PhonePe";
        } else if (appChoice === 'amazon') {
            deepLink = `amazonpay://pay?pa=${targetId}&pn=HomeExpense&am=${amount}&cu=INR`;
            appName = "Amazon Pay";
        } else if (appChoice === 'bhim') {
            deepLink = `bhim://pay?pa=${targetId}&pn=HomeExpense&am=${amount}&cu=INR`;
            appName = "BHIM";
        } else if (appChoice === 'whatsapp') {
            deepLink = `whatsapp://send?phone=91${targetId}&text=open%20pay%20menu`;
            appName = "WhatsApp";
        } else if (appChoice === 'cred') {
            deepLink = `credpay://pay?pa=${targetId}&pn=HomeExpense&am=${amount}&cu=INR`;
            appName = "CRED";
        }
        
        // Open the payment app reliably without opening blank tabs
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = deepLink;
        document.body.appendChild(iframe);
        setTimeout(() => document.body.removeChild(iframe), 2000);
        
        // Simulate waiting for them to come back
        setTimeout(() => {
            // Once they (presumably) come back, show the Verification UI
            if (paymentSelectionUi) paymentSelectionUi.style.display = 'none';
            if (paymentWaitingUi) paymentWaitingUi.style.display = 'none';
            if (paymentVerificationUi) paymentVerificationUi.style.display = 'block';
            
            // Reset verification UI
            if (screenshotPreview) {
                screenshotPreview.style.display = 'none';
                screenshotPreview.src = '';
            }
            if (uploadPlaceholder) uploadPlaceholder.style.display = 'block';
            if (submitScreenshotBtn) submitScreenshotBtn.disabled = true;
            if (verificationStatus) verificationStatus.style.display = 'none';
            if (paymentPlanTitle) paymentPlanTitle.innerText = "Verify Payment";
            if (paymentPlanPrice) paymentPlanPrice.style.display = 'none';
            
        }, 1500); // Give them 1.5s to get redirected out of the browser
    });
}

// Cancel Verification
const cancelVerificationBtn = document.getElementById('cancel-verification-btn');
if (cancelVerificationBtn) {
    cancelVerificationBtn.addEventListener('click', () => {
        if (paymentModal) paymentModal.style.display = 'none';
        pendingPlanSelection = null;
        if (paymentPlanPrice) paymentPlanPrice.style.display = 'block';
    });
}

// Screenshot Upload Logic
let currentScreenshotFile = null;

if (screenshotUpload) {
    screenshotUpload.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            currentScreenshotFile = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                if (screenshotPreview) {
                    screenshotPreview.src = e.target.result;
                    screenshotPreview.style.display = 'block';
                }
                if (uploadPlaceholder) uploadPlaceholder.style.display = 'none';
                if (submitScreenshotBtn) submitScreenshotBtn.disabled = false;
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    });
}

if (submitScreenshotBtn) {
    submitScreenshotBtn.addEventListener('click', async () => {
        if (!currentScreenshotFile) return;
        
        submitScreenshotBtn.style.display = 'none';
        if (cancelVerificationBtn) cancelVerificationBtn.style.display = 'none';
        
        if (verificationStatus) {
            verificationStatus.style.display = 'block';
            verificationStatus.innerHTML = '<span class="icon spin">⏳</span> Scanning image with AI...';
            verificationStatus.style.color = '#fbbf24';
        }
        
        try {
            // Run Tesseract OCR on the image
            const result = await Tesseract.recognize(currentScreenshotFile, 'eng');
            const extractedText = result.data.text.toLowerCase();
            
            console.log("OCR Result:", extractedText);
            
            // Check for required elements
            const requiredAmount = planPrices[pendingPlanSelection].toString();
            const hasPaytm = extractedText.includes("paytm");
            const hasNumber = extractedText.includes("9999373563");
            const hasAmount = extractedText.includes(requiredAmount);
            
            // Check Date (basic check if it contains today's day/month)
            const today = new Date();
            const dayStr = today.getDate().toString();
            const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
            const monthStr = monthNames[today.getMonth()];
            
            // We loosely check if the day or month exists in the text
            const hasDate = extractedText.includes(dayStr) || extractedText.includes(monthStr);
            
            if (hasPaytm && hasNumber && hasAmount && hasDate) {
                // Success
                if (verificationStatus) {
                    verificationStatus.innerHTML = '<span class="icon">✅</span> Valid Paytm Transfer Detected!';
                    verificationStatus.style.color = '#34d399';
                }
                
                setTimeout(() => {
                    grantPlan(pendingPlanSelection);
                    pendingPlanSelection = null;
                    if (paymentModal) paymentModal.style.display = 'none';
                    
                    // Reset UI for next time
                    if (paymentVerificationUi) paymentVerificationUi.style.display = 'none';
                    if (submitScreenshotBtn) submitScreenshotBtn.style.display = 'block';
                    if (cancelVerificationBtn) cancelVerificationBtn.style.display = 'block';
                    if (paymentPlanPrice) paymentPlanPrice.style.display = 'block';
                }, 2000);
            } else {
                // Failure
                if (verificationStatus) {
                    let missing = [];
                    if (!hasPaytm) missing.push("Paytm");
                    if (!hasNumber) missing.push("9999373563");
                    if (!hasAmount) missing.push("₹" + requiredAmount);
                    if (!hasDate) missing.push("Today's Date");
                    
                    verificationStatus.innerHTML = `<span class="icon">❌</span> Invalid Screenshot! Missing: ${missing.join(', ')}`;
                    verificationStatus.style.color = 'var(--danger)';
                }
                
                // Allow them to try again
                setTimeout(() => {
                    submitScreenshotBtn.style.display = 'block';
                    if (cancelVerificationBtn) cancelVerificationBtn.style.display = 'block';
                    verificationStatus.style.display = 'none';
                }, 4000);
            }
        } catch (error) {
            console.error(error);
            if (verificationStatus) {
                verificationStatus.innerHTML = '<span class="icon">❌</span> Error reading image. Please try again.';
                verificationStatus.style.color = 'var(--danger)';
            }
            setTimeout(() => {
                submitScreenshotBtn.style.display = 'block';
                if (cancelVerificationBtn) cancelVerificationBtn.style.display = 'block';
            }, 2000);
        }
    });
}

function grantPlan(planName) {
    userPlan = planName;
    localStorage.setItem('userPlan', userPlan);
    
    if (planName !== 'Free Plan') {
        const expiryTime = Date.now() + (30 * 24 * 60 * 60 * 1000);
        userPlanExpiry = expiryTime.toString();
        localStorage.setItem('userPlanExpiry', userPlanExpiry);
    } else {
        userPlanExpiry = null;
        localStorage.removeItem('userPlanExpiry');
    }
    
    initSettings();
    applyFeatureToggles();
    renderCustomCategories();
    
    if (!predefinedCategories.includes(categoryInput.value) && categoryInput.value !== '') {
        const hasCustom = userPlan.includes('Super') || userPlan.includes('Deluxe');
        if (!hasCustom) {
            categoryInput.value = '';
            if (selectedValue) selectedValue.innerHTML = 'Select Category';
        }
    }

    if (document.getElementById('reports-view').classList.contains('active')) {
        renderReport();
    }
    alert(`Payment successful! Welcome to the ${userPlan}.`);
}

form.addEventListener('submit', addExpense);
window.toggleStatus = toggleStatus;
window.removeExpense = removeExpense;

init();
