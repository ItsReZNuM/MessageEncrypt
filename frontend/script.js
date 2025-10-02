// Constants and DOM Elements
const API_BASE_URL = 'http://127.0.0.1:3000/api'; // Ensure this matches the FastAPI server address | Use port 8000 For FastAPI
const messageInput = document.getElementById('messageInput');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const statusMessage = document.getElementById('statusMessage');

/** Displays an animated status message for a short time. */
function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.color = isError ? 'red' : 'var(--secondary-color)';
    statusMessage.classList.add('animate-status');
    setTimeout(() => {
        statusMessage.classList.remove('animate-status');
    }, 3000);
}

/** Calls the API endpoint for encryption or decryption. */
async function callApi(endpoint, textToProcess) {
    showStatus(`Processing via FastAPI (${endpoint})...`);

    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: textToProcess }),
        });

        const data = await response.json();

        if (!response.ok) {
            // Handle API errors (e.g., Decryption Failed: Invalid key or corrupted token.)
            throw new Error(data.detail || `API Error: ${response.status}`);
        }

        return data.result;

    } catch (error) {
        console.error(error);
        showStatus(`API Call Failed: ${error.message}`, true);
        throw error;
    }
}

// --- Encryption/Decryption Logic (API interaction) ---

async function handleEncrypt() {
    const message = messageInput.value.trim();

    if (!message) {
        return showStatus('ERROR: Please enter a message to encrypt.', true);
    }

    try {
        const encryptedToken = await callApi('encrypt', message);

        messageInput.value = encryptedToken;
        showStatus('Encryption Complete! Token updated. (Key protected by Custom Key in Backend)', false);

    } catch (error) {
        // Error already handled in callApi
    }
}

async function handleDecrypt() {
    const token = messageInput.value.trim();

    if (!token) {
        return showStatus('ERROR: Please paste an encrypted token to decrypt.', true);
    }

    try {
        const plaintext = await callApi('decrypt', token);

        messageInput.value = plaintext;
        showStatus('Decryption Successful! Original message restored.', false);

    } catch (error) {
        // Error already handled in callApi
    }
}

// --- Event Listeners ---
encryptBtn.addEventListener('click', handleEncrypt);
decryptBtn.addEventListener('click', handleDecrypt);

// Initial status
document.addEventListener('DOMContentLoaded', () => {
    showStatus('Welcome! The modular application is ready. Start FastAPI first.', false);
});