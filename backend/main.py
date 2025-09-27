from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import base64
from Crypto.Cipher import AES
from Crypto.Protocol.KDF import PBKDF2
from Crypto.Random import get_random_bytes
from Crypto.Util.Padding import pad, unpad
from binascii import hexlify, unhexlify
from pathlib import Path

# 1. Load Environment Variables
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path) 
CUSTOM_KEY_STRING = os.getenv("CUSTOM_SECRET_KEY")
SALT_HEX = os.getenv("SALT_HEX", "0123456789abcdef0123456789abcdef") # Use default if not found

if not CUSTOM_KEY_STRING:
    # این خطا اکنون فقط در صورتی رخ می دهد که فایل لود شده باشد اما کلید خالی باشد
    raise ValueError("CUSTOM_SECRET_KEY not found in .env file (File was not loaded, or key is missing).")

# 2. Key Derivation Function (PBKDF2)
# این تابع کلید دلخواه شما (مثلا ALI123) را به یک کلید 32 بایتی AES قوی تبدیل می کند.
def derive_key(password: str, salt_hex: str = SALT_HEX) -> bytes:
    salt = unhexlify(salt_hex)
    # 100,000 تکرار برای امنیت بیشتر
    return PBKDF2(password, salt, dkLen=32, count=100000) 

AES_KEY = derive_key(CUSTOM_KEY_STRING)

# 3. FastAPI Setup
app = FastAPI(title="Secure Cipher API (Custom Key)", version="2.0")

# 4. CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Should be restricted in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 5. Data Models
class CipherRequest(BaseModel):
    text: str

class CipherResponse(BaseModel):
    result: str

# 6. Encryption/Decryption Core Functions
def encrypt_aes(plaintext: str, key: bytes) -> str:
    """Encrypts plaintext using AES-256-CBC and returns a Base64 string (IV + Ciphertext)."""
    data_bytes = plaintext.encode('utf-8')
    iv = get_random_bytes(AES.block_size) # 16 bytes for Initialization Vector (IV)
    
    cipher = AES.new(key, AES.MODE_CBC, iv)
    padded_data = pad(data_bytes, AES.block_size)
    ciphertext = cipher.encrypt(padded_data)
    
    # Combine IV and Ciphertext, then Base64 encode the result for safe transmission
    full_token = iv + ciphertext
    return base64.b64encode(full_token).decode('utf-8')

def decrypt_aes(token_b64: str, key: bytes) -> str:
    """Decrypts Base64 token (IV + Ciphertext) using AES-256-CBC."""
    try:
        full_token = base64.b64decode(token_b64)
        iv = full_token[:AES.block_size]     # Extract IV (first 16 bytes)
        ciphertext = full_token[AES.block_size:] # The rest is the ciphertext
        
        cipher = AES.new(key, AES.MODE_CBC, iv)
        padded_data = cipher.decrypt(ciphertext)
        plaintext = unpad(padded_data, AES.block_size)
        
        return plaintext.decode('utf-8')
    except (ValueError, KeyError, TypeError, IndexError) as e:
        # Catch errors related to invalid padding, key, or token
        raise HTTPException(status_code=400, detail="Decryption Failed: Invalid key or corrupted token.")


# 7. API Endpoints

@app.post("/api/encrypt", response_model=CipherResponse)
async def encrypt_route(request: CipherRequest):
    """Encrypts the received plaintext."""
    try:
        encrypted_token = encrypt_aes(request.text, AES_KEY)
        return {"result": encrypted_token}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Encryption failed: {e}")

@app.post("/api/decrypt", response_model=CipherResponse)
async def decrypt_route(request: CipherRequest):
    """Decrypts the received token."""
    return {"result": decrypt_aes(request.text, AES_KEY)}