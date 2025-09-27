# 🔐 Secure Web Cipher

A modern full‑stack project combining a **FastAPI backend** and a **modular frontend** to provide **AES‑256 encryption & decryption** with a **custom secret key**. Built for developers who need secure and simple message encryption. 🚀

---

## ✨ Features

- ⚡ **FastAPI Backend** for secure AES‑256 encryption/decryption  
- 🌐 **Frontend UI** with clean design (HTML, CSS, JS)  
- 🔑 Uses a **custom secret key** from `.env`  
- 🎨 Styled with **JetBrains Mono & Dana fonts**  
- 🛡️ CORS enabled for modular use  
- 🧪 Easy testing with `/encrypt` & `/decrypt` endpoints  

---

## 📂 Project Structure

```
├── .gitignore
├── backend/
│   ├── .env.example   # Example environment file (add your CUSTOM_SECRET_KEY here)
│   └── main.py        # FastAPI backend with AES logic
├── frontend/
│   ├── index.html     # UI entry point
│   ├── script.js      # Frontend logic (API calls)
│   └── style.css      # Styling for the app
└── requirements.txt   # Backend dependencies
```

---

## ⚙️ Setup & Installation

### 1️⃣ Clone the repository
```bash
git clone https://github.com/ItsReZNuM/MessageEncrypt
cd MessageEncrypt
```

### 2️⃣ Backend Setup (FastAPI)
```bash
cd backend
cp .env.example .env   # Add your CUSTOM_SECRET_KEY in .env

# Install dependencies
pip install -r ../requirements.txt

# Run FastAPI server
uvicorn main:app --reload
```

### 3️⃣ Frontend Setup
Simply open `frontend/index.html` in your browser 🌐  

Make sure the backend server (`http://127.0.0.1:8000`) is running.

---

## 🔑 Example Usage

### Encrypt
- Type your message → click **ENCRYPT 🔒**
- Backend returns an **AES encrypted token**

### Decrypt
- Paste your encrypted token → click **DECRYPT 🔓**
- Original message is restored 🎉

---

## 📦 Requirements

See [`requirements.txt`](requirements.txt) for full list:
- `fastapi`
- `uvicorn`
- `python-dotenv`
- `pycryptodome`
- `pydantic`

---

## 🚀 Future Improvements
- 🌍 Deploy on cloud (Heroku, Render, etc.)  
- 🧑‍🤝‍🧑 Multi-user session handling  
- 🔒 Advanced key management with rotation  

---

## 🤝 Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss.  

---

