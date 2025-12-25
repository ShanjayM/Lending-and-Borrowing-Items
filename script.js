const API_BASE_URL = 'http://localhost:3000/api';

// Navigation functions
function navigateToAdmin() {
    window.location.href = 'admin-login.html';
}

function navigateToUser() {
    window.location.href = 'user-login.html';
}

function navigateToHome() {
    window.location.href = 'index.html';
}

function navigateToDashboard() {
    window.location.href = 'user-dashboard.html';
}

function navigateToBrowseItems() {
    window.location.href = 'browse-items.html';
}

function navigateToLendItems() {
    window.location.href = 'lend-items.html';
}

function logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    window.location.href = 'user-login.html';
}

// Toggle price input based on pricing option
function togglePriceInput() {
    const pricingOption = document.querySelector('input[name="pricingOption"]:checked').value;
    const priceGroup = document.getElementById('priceGroup');
    const priceInput = document.getElementById('pricePerDay');
    
    if (pricingOption === 'paid') {
        priceGroup.style.display = 'block';
        priceInput.required = true;
    } else {
        priceGroup.style.display = 'none';
        priceInput.required = false;
        priceInput.value = '';
    }
}

// User Login
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Disable submit button to prevent double submission
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Logging in...';
            }

            try {
                console.log('Attempting login for:', email);
                const response = await fetch(`${API_BASE_URL}/users/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                console.log('Response status:', response.status);
                const data = await response.json();
                console.log('Response data:', data);
                
                if (response.ok && data.userId) {
                    localStorage.setItem('userId', data.userId);
                    localStorage.setItem('userName', data.name);
                    localStorage.setItem('userEmail', data.email);
                    console.log('Login successful, redirecting...');
                    window.location.href = 'user-dashboard.html';
                } else {
                    alert(data.message || 'Login failed. Please check your credentials.');
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Login';
                    }
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('An error occurred. Please check:\n1. Server is running\n2. You are connected to the internet\n3. Try again');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Login';
                }
            }
        });
    }
});

// User Signup
document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const phone = document.getElementById('phone').value.trim();

            // Client-side validation - ensure all fields are filled
            if (!name || !email || !password || !phone) {
                alert('❌ All fields are required!\n\nPlease fill in:\n- Full Name\n- Email\n- Password\n- Phone Number');
                return;
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('❌ Invalid Email\n\nPlease enter a valid email address.');
                return;
            }

            // Validate phone (at least 10 digits)
            const phoneDigits = phone.replace(/\D/g, '');
            if (phoneDigits.length < 10) {
                alert('❌ Invalid Phone Number\n\nPlease enter a valid phone number with at least 10 digits.');
                return;
            }

            // Validate password length
            if (password.length < 6) {
                alert('❌ Password Too Short\n\nPassword must be at least 6 characters long.');
                return;
            }

            // Disable submit button to prevent double submission
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Registering...';
            }

            try {
                console.log('Attempting signup for:', email);
                const response = await fetch(`${API_BASE_URL}/users/signup`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ 
                        name: name.trim(), 
                        email: email.trim(), 
                        password: password, 
                        phone: phone.trim() 
                    })
                });

                console.log('Response status:', response.status);
                const data = await response.json();
                console.log('Response data:', data);
                
                if (response.ok) {
                    // Show success popup - this will definitely show
                    alert('✅ Successfully Registered!\n\nYour registration is complete. Please wait for admin approval. You will be notified once your account is approved.\n\nYou can now login after approval.');
                    
                    // Clear form
                    signupForm.reset();
                    
                    // Redirect to login page after a short delay
                    setTimeout(() => {
                        window.location.href = 'user-login.html';
                    }, 1000);
                } else {
                    // Show error popup
                    alert('❌ Registration Failed\n\n' + (data.message || 'Please check your information and try again.'));
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Sign Up';
                    }
                }
            } catch (error) {
                console.error('Signup error:', error);
                // Show error popup
                alert('❌ Error\n\nAn error occurred during registration. Please check:\n1. Server is running\n2. You are connected to the internet\n3. Try again\n\nError: ' + error.message);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Sign Up';
                }
            }
        });
    }
});

// Load user name in dashboard
document.addEventListener('DOMContentLoaded', function() {
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        const userName = localStorage.getItem('userName');
        const userId = localStorage.getItem('userId');
        
        if (userName && userId) {
            userNameElement.textContent = userName;
        } else {
            console.log('No user session found, redirecting to login');
            window.location.href = 'user-login.html';
        }
    }
});

// Load items in browse page
document.addEventListener('DOMContentLoaded', function() {
    const itemsContainer = document.getElementById('itemsContainer');
    if (itemsContainer) {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            window.location.href = 'user-login.html';
            return;
        }

        loadItems();
    }

    async function loadItems() {
        const itemsContainer = document.getElementById('itemsContainer');
        if (!itemsContainer) return;
        try {
            const response = await fetch(`${API_BASE_URL}/items`);
            const data = await response.json();
            
            const container = document.getElementById('itemsContainer');
            const loadingMessage = document.getElementById('loadingMessage');
            const noItemsMessage = document.getElementById('noItemsMessage');

            loadingMessage.style.display = 'none';

            if (data.items && data.items.length > 0) {
                container.innerHTML = '';
                data.items.forEach(item => {
                    const itemCard = createItemCard(item);
                    container.appendChild(itemCard);
                });
            } else {
                noItemsMessage.style.display = 'block';
            }
        } catch (error) {
            console.error('Error:', error);
            document.getElementById('loadingMessage').textContent = 'Error loading items. Please try again.';
        }
    }

    function createItemCard(item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        const imageUrl = item.image_url || 'https://via.placeholder.com/300x200?text=No+Image';
        const priceDisplay = item.price_per_day === 0 || item.price_per_day === null 
            ? '<span class="item-price free">Free</span>' 
            : `<span class="item-price">$${item.price_per_day}/day</span>`;
        
        // Escape HTML to prevent XSS
        const escapeHtml = (text) => {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };
        
        card.innerHTML = `
            <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(item.product_name || '')}" class="item-image" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
            <div class="item-name">${escapeHtml(item.product_name || '')}</div>
            <span class="item-category">${escapeHtml(item.category || '')}</span>
            <p class="item-description">${escapeHtml(item.description || '')}</p>
            <p class="item-address">📍 ${escapeHtml(item.address || '')}</p>
            ${priceDisplay}
            <button class="request-btn" data-item-id="${item.id || ''}">Request to Lend</button>
        `;
        
        // Add event listener instead of inline onclick
        const requestBtn = card.querySelector('.request-btn');
        if (requestBtn && item.id) {
            requestBtn.addEventListener('click', function() {
                requestItem(item.id);
            });
        }
        
        return card;
    }

    window.requestItem = async function(itemId) {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login first');
            window.location.href = 'user-login.html';
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/items/request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ itemId, userId })
            });

            const data = await response.json();
            
            if (response.ok) {
                alert('Request sent successfully!');
            } else {
                alert(data.message || 'Failed to send request');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    };
});

// Lend Items Form
document.addEventListener('DOMContentLoaded', function() {
    const lendItemForm = document.getElementById('lendItemForm');
    if (lendItemForm) {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            window.location.href = 'user-login.html';
            return;
        }

        lendItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('productName', document.getElementById('productName').value);
        formData.append('address', document.getElementById('address').value);
        formData.append('description', document.getElementById('description').value);
        formData.append('category', document.getElementById('category').value);
        formData.append('itemImage', document.getElementById('itemImage').files[0]);
        
        const pricingOption = document.querySelector('input[name="pricingOption"]:checked').value;
        const pricePerDay = pricingOption === 'free' ? 0 : parseFloat(document.getElementById('pricePerDay').value);
        formData.append('pricePerDay', pricePerDay);
        formData.append('userId', userId);

        try {
            const response = await fetch(`${API_BASE_URL}/items`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            
            if (response.ok) {
                alert('Item added successfully!');
                document.getElementById('lendItemForm').reset();
                togglePriceInput();
                window.location.href = 'browse-items.html';
            } else {
                alert(data.message || 'Failed to add item');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
    }
});

