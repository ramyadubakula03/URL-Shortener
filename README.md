A scalable and efficient URL Shortener built using Flask that converts long URLs into short, shareable links with fast redirection and basic analytics.

**Features**
🔹 Convert long URLs into short links
🔹 Redirect short URLs to original URLs
🔹 Unique short code generation (Base62/Hashing)
🔹 Click tracking (analytics)
🔹 REST API support
🔹 Fast lookup using optimized database queries.

**Project Structure**
urlshortener/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── __init__.py          ← create empty
│   ├── data/                ← create empty folder
│   ├── core/
│   │   ├── __init__.py      ← create empty
│   │   ├── models.py
│   │   └── shortener.py
│   └── api/
│       ├── __init__.py      ← create empty
│       ├── auth.py
│       └── urls.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── api.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   └── Navbar.jsx
        └── pages/
            ├── Home.jsx
            ├── Dashboard.jsx
            └── Auth.jsx

**Installation & Setup**
1. Clone Repository
git clone https://github.com/your-username/url-shortener.git
cd url-shortener
2. Create Virtual Environment
python -m venv venv
venv\Scripts\activate
3. Install Dependencies
pip install -r requirements.txt
4. Run Application
python app.py

**Demo**
