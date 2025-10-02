const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const crypto = require("crypto");
const cors = require("cors");

dotenv.config();
const app = express();

// ✅ فعال کردن CORS برای همه‌ی درخواست‌ها
app.use(cors());

// ✅ فعال کردن JSON parser
app.use(bodyParser.json());


// 1. Load env variables
const CUSTOM_SECRET_KEY = process.env.CUSTOM_SECRET_KEY;
const SALT_HEX = process.env.SALT_HEX || "0123456789abcdef0123456789abcdef";

if (!CUSTOM_SECRET_KEY) {
    throw new Error("CUSTOM_SECRET_KEY not found in .env file");
}

// 2. Key Derivation Function (PBKDF2 -> AES-256 key)
function deriveKey(password, saltHex) {
    const salt = Buffer.from(saltHex, "hex");
    return crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256"); // 32 bytes key
}

const AES_KEY = deriveKey(CUSTOM_SECRET_KEY, SALT_HEX);

// 3. Encrypt function
function encryptAES(plaintext, key) {
    const iv = crypto.randomBytes(16); // 16 bytes IV
    const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
    let encrypted = cipher.update(plaintext, "utf8", "base64");
    encrypted += cipher.final("base64");
    // Combine IV + Ciphertext, both as raw binary, then encode Base64
    const fullToken = Buffer.concat([iv, Buffer.from(encrypted, "base64")]);
    return fullToken.toString("base64");
}

// 4. Decrypt function
function decryptAES(tokenB64, key) {
    try {
        const fullToken = Buffer.from(tokenB64, "base64");
        const iv = fullToken.slice(0, 16);
        const ciphertext = fullToken.slice(16);

        const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
        let decrypted = decipher.update(ciphertext, undefined, "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
    } catch (err) {
        throw new Error("Decryption Failed: Invalid key or corrupted token.");
    }
}

// 5. API Endpoints
app.post("/api/encrypt", (req, res) => {
    try {
        const encrypted = encryptAES(req.body.text, AES_KEY);
        res.json({ result: encrypted });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/decrypt", (req, res) => {
    try {
        const decrypted = decryptAES(req.body.text, AES_KEY);
        res.json({ result: decrypted });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 6. Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Secure Cipher API running on http://localhost:${PORT}`);
});
