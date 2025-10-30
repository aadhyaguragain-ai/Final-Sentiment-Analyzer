const API_URL = 'http://localhost:8000/api';

// Load saved analyses on page load
loadSavedAnalyses();

async function loadSavedAnalyses() {
    const savedList = document.getElementById('savedList');
    savedList.innerHTML = '<p style="text-align:center; color:#64748b;">Loading...</p>';
    
    try {
        const response = await fetch(API_URL + '/saved/', {
            credentials: 'include'
        });
        
        if (response.status === 401) {
            savedList.innerHTML = '<p style="text-align:center; color:#721c24;">Please login first</p>';
            setTimeout(() => window.location.href = 'auth.html', 1500);
            return;
        }
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            savedList.innerHTML = data.results.map(item => `
                <div class="saved-item">
                    <strong>${item.text.substring(0, 100)}${item.text.length > 100 ? '...' : ''}</strong>
                    <p>Sentiment: ${item.sentiment} (${(item.confidence * 100).toFixed(1)}%)</p>
                    <p style="font-size: 14px; color: #64748b;">
                        Pos: ${(item.scores.positive * 100).toFixed(1)}% | 
                        Neu: ${(item.scores.neutral * 100).toFixed(1)}% | 
                        Neg: ${(item.scores.negative * 100).toFixed(1)}%
                    </p>
                    <small style="color: #94a3b8;">${item.date}</small>
                </div>
            `).join('');
        } else {
            savedList.innerHTML = '<p style="text-align:center; color:#64748b;">No saved analyses yet</p>';
        }
    } catch (error) {
        savedList.innerHTML = '<p style="text-align:center; color:#721c24;">Failed to load saved analyses</p>';
    }
}