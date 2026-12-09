# Daily Quotes (Python + Flask)

A pretty, interactive quotes website.

- Random quotes with a new scenic background picture each time
- Category buttons: Motivation, Success, Life, Wisdom
- Save your favourite quotes (stored in your browser)
- Copy, share, and an auto-change mode (new quote every 8 seconds)
- Press the Space key for a new quote
- Works on phones and laptops

## Run locally

```bash
pip install -r requirements.txt
python app.py
```

Open http://localhost:5000

## Deploy for free on Render

1. Push this folder to a GitHub repository.
2. On https://render.com choose **New > Web Service** and connect the repo.
3. Set:
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `gunicorn app:app`
4. Click **Create Web Service**. After a minute you get a public link.

Railway and PythonAnywhere also work (a `Procfile` is included).

## How it works

```
app.py                Flask server and the quote API
templates/index.html  The page
static/style.css      Look and animations
static/app.js         Buttons, saved quotes, background changes
static/img/           The five background pictures (SVG)
```

API: `GET /api/quote?category=wisdom&exclude=5`

## Ideas to extend

- Add more quotes, or load them from a file or database
- Add your own pictures in `static/img/` and list them in `app.js`
- Add a "quote of the day" that is the same for everyone each day
