const API_BASE = '/api';

export async function fetchStats() {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
}

export async function fetchPatterns() {
    const res = await fetch(`${API_BASE}/patterns`);
    if (!res.ok) throw new Error('Failed to fetch patterns');
    return res.json();
}

export async function fetchPattern(id) {
    const res = await fetch(`${API_BASE}/patterns/${id}`);
    if (!res.ok) throw new Error('Failed to fetch pattern');
    return res.json();
}

export async function fetchRecommendation(patternId = null) {
    const url = patternId
        ? `${API_BASE}/recommend?pattern_id=${patternId}`
        : `${API_BASE}/recommend`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch recommendation');
    return res.json();
}

export async function triggerSync(recent = false) {
    const res = await fetch(`${API_BASE}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recent })
    });
    if (!res.ok) throw new Error('Sync failed');
    return res.json();
}

export async function markSolved(problemId, data = {}) {
    const res = await fetch(`${API_BASE}/problems/${problemId}/solve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to mark as solved');
    return res.json();
}

export async function updateConfidence(patternId, isConfident) {
    const res = await fetch(`${API_BASE}/patterns/${patternId}/confidence`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_confident: isConfident })
    });
    if (!res.ok) throw new Error('Failed to update confidence');
    return res.json();
}

// AI Mailbox API
export async function requestAI({ slug, userCode, type }) {
    const res = await fetch(`${API_BASE}/ai/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, userCode, type })
    });
    if (!res.ok) throw new Error('Failed to request AI');
    return res.json();
}

export async function pollAI(requestId) {
    const res = await fetch(`${API_BASE}/ai/poll/${requestId}`);
    if (!res.ok) throw new Error('Failed to poll AI');
    return res.json();
}
