const API_URL = 'http://localhost:8000/api';
let isLogin = true;

const form = document.getElementById('authForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const message = document.getElementById('authMessage');

// Function to setup toggle link
function setupToggleLink() {
    const toggleLink = document.getElementById('toggleLink');
    toggleLink.addEventListener('click', handleToggle);
}

// Toggle handler
function handleToggle(e) {
    e.preventDefault();
    isLogin = !isLogin;
    
    const toggleText = document.getElementById('toggleText');
    
    if (isLogin) {
        formTitle.textContent = 'Login';
        submitBtn.textContent = 'Log In';
        toggleText.innerHTML = 'Don\'t have an account? <a href="#" class="toggle-link" id="toggleLink">Register</a>';
    } else {
        formTitle.textContent = 'Register';
        submitBtn.textContent = 'Sign Up';
        toggleText.innerHTML = 'Already have an account? <a href="#" class="toggle-link" id="toggleLink">Login</a>';
    }
    
    setupToggleLink(); // Re-attach listener
    message.style.display = 'none';
}

// Initialize
setupToggleLink();

// Handle form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    console.log('Trying to', isLogin ? 'login' : 'register');
    console.log('Email:', email);
    
    const endpoint = isLogin ? '/login/' : '/register/';
    
    try {
        console.log('Fetching:', API_URL + endpoint);
        
        const response = await fetch(API_URL + endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });
        
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (response.ok) {
            showMessage('✓ ' + data.message, 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showMessage('✗ ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Full error:', error);
        showMessage('✗ Connection error! Check console', 'error');
    }
});

function showMessage(text, type) {
    message.textContent = text;
    message.style.display = 'block';
    message.style.backgroundColor = type === 'success' ? '#d4edda' : '#f8d7da';
    message.style.color = type === 'success' ? '#155724' : '#721c24';
    message.style.padding = '12px';
    message.style.borderRadius = '8px';
    message.style.marginBottom = '20px';
    message.style.textAlign = 'center';
}