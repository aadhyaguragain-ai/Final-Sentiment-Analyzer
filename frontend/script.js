const API_URL = 'http://localhost:8000/api';
let currentAnalysis = null;

// ✅ Check if user is logged in
checkAuth();

async function checkAuth() {
    try {
        const response = await fetch(`${API_URL}/check-auth/`, {
            credentials: 'include',
            mode: 'cors'
        });

        if (!response.ok) throw new Error('Auth check failed');

        const data = await response.json();

        if (data.authenticated) {
            const usernameEl = document.getElementById('username');
            const userInfoEl = document.getElementById('userInfo');
            const viewSavedEl = document.getElementById('viewSavedBtn');

            if (usernameEl) usernameEl.textContent = data.username || 'User';
            if (userInfoEl) userInfoEl.style.display = 'block';
            if (viewSavedEl) viewSavedEl.style.display = 'block';
        }
    } catch (error) {
        console.error('Auth check failed:', error);
    }
}

// ✅ Cache all HTML elements
const textinput = document.getElementById('inputtext');
const resultbox = document.getElementById('resultbox');
const analyzebutton = document.getElementById('analyzebutton');
const savebutton = document.getElementById('savebutton');

// Make sure buttons exist before attaching listeners
if (analyzebutton) {
    analyzebutton.addEventListener('click', async function () {
        const usertext = textinput.value.trim();

        if (!usertext) {
            resultbox.value = 'Enter some text first please :)';
            return;
        }

        resultbox.value = 'Analyzing...';

        try {
            const response = await fetch(`${API_URL}/analyze/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: usertext }),
            });

            if (!response.ok) throw new Error('Analysis failed');

            const data = await response.json();

            const sentiment = data.sentiment || 'UNKNOWN';
            const confidence = (data.confidence * 100 || 0).toFixed(1);
            const scores = data.scores || { positive: 0, neutral: 0, negative: 0 };

            currentAnalysis = {
                text: usertext,
                sentiment,
                confidence: data.confidence,
                scores,
            };

            const emoji = sentiment === 'POSITIVE' ? '😊'
                        : sentiment === 'NEGATIVE' ? '😞'
                        : '😐';

            resultbox.value = `${emoji} Sentiment: ${sentiment}
Confidence: ${confidence}%

Positive: ${(scores.positive * 100).toFixed(1)}%
Neutral: ${(scores.neutral * 100).toFixed(1)}%
Negative: ${(scores.negative * 100).toFixed(1)}%`;

            if (savebutton) savebutton.style.display = 'block';
        } catch (error) {
            console.error('Error:', error);
            resultbox.value = 'Error! Please try again :(';
        }
    });
}

if (savebutton) {
    savebutton.addEventListener('click', async function () {
        if (!currentAnalysis) {
            showMessage('Please analyze text first!', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/save/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                mode: 'cors',
                body: JSON.stringify(currentAnalysis),
            });

            if (response.ok) {
                await response.json();
                showMessage('✓ Saved successfully!', 'success');
            } else if (response.status === 401) {
                showMessage('Please login first!', 'error');
                setTimeout(() => (window.location.href = 'auth.html'), 1500);
            } else {
                const data = await response.json().catch(() => ({}));
                showMessage('✗ ' + (data.error || 'Failed to save'), 'error');
            }
        } catch (error) {
            console.error('Save error:', error);
            showMessage('✗ Connection failed. Check if logged in!', 'error');
            setTimeout(() => (window.location.href = 'auth.html'), 2000);
        }
    });
}

// ✅ Logout function
async function logout() {
    try {
        await fetch(`${API_URL}/logout/`, {
            method: 'POST',
            credentials: 'include',
            mode: 'cors',
        });

        const userInfoEl = document.getElementById('userInfo');
        const viewSavedEl = document.getElementById('viewSavedBtn');

        if (userInfoEl) userInfoEl.style.display = 'none';
        if (viewSavedEl) viewSavedEl.style.display = 'none';
        if (savebutton) savebutton.style.display = 'none';

        showMessage('✓ Logged out', 'success');
    } catch (error) {
        console.error('Logout error:', error);
        showMessage('✗ Logout failed', 'error');
    }
}

// ✅ Show message helper
function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    if (!messageEl) {
        console.warn('Message element not found');
        return;
    }

    messageEl.textContent = text;
    messageEl.style.display = 'block';
    messageEl.style.backgroundColor = type === 'success' ? '#d4edda' : '#f8d7da';
    messageEl.style.color = type === 'success' ? '#155724' : '#721c24';
    messageEl.style.padding = '12px';
    messageEl.style.borderRadius = '8px';
    messageEl.style.marginBottom = '20px';
    messageEl.style.textAlign = 'center';
    messageEl.style.fontWeight = '600';

    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 3000);
}
