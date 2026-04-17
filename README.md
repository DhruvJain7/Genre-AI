# Genre.AI — Music Genre Classifier

## Folder Structure
```
music-genre-app/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── models/          ← drop your .keras + classes.json here
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── index.css
```

---

## Setup

### Step 1 — Add your trained models
After downloading from Kaggle, place these 3 files inside `backend/models/`:
- `model_music_cnn.keras`
- `model_music_crnn.keras`
- `classes.json`

> Without models the backend runs in mock mode (random predictions). The UI still works fully for testing.

---

### Step 2 — Backend

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

pip install -r requirements.txt

uvicorn app:app --reload --port 8000
```

API will be live at: http://localhost:8000  
Swagger docs: http://localhost:8000/docs

---

### Step 3 — Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend will be live at: http://localhost:5173

---

## Requirements
- Python 3.10+
- Node.js 18+
- npm 9+

TensorFlow requires Python 3.10 or 3.11. If you're on Python 3.12+, use a pyenv or conda environment pinned to 3.11.
