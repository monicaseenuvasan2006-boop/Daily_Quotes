"""Daily Quotes website - Flask version.

  GET /                      the page
  GET /api/quote             a random quote
      ?category=motivation   (all, motivation, success, life, wisdom)
      &exclude=5             do not return the quote with this id
"""

import os
import random

from flask import Flask, jsonify, render_template, request

app = Flask(__name__, static_url_path="")  # serve static files from the site root

QUOTES = [
    # motivation
    (1, "motivation", "The only way to do great work is to love what you do.", "Steve Jobs"),
    (2, "motivation", "It always seems impossible until it's done.", "Nelson Mandela"),
    (3, "motivation", "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.", "A. P. J. Abdul Kalam"),
    (4, "motivation", "You miss 100% of the shots you don't take.", "Wayne Gretzky"),
    (5, "motivation", "Small steps every day add up to big results.", "Unknown"),
    (6, "motivation", "Don't watch the clock; do what it does. Keep going.", "Sam Levenson"),
    (7, "motivation", "The best time to start was yesterday. The next best time is now.", "Unknown"),
    # success
    (8, "success", "Success is not final, failure is not fatal: it is the courage to continue that counts.", "Winston Churchill"),
    (9, "success", "Success usually comes to those who are too busy to be looking for it.", "Henry David Thoreau"),
    (10, "success", "Don't be afraid to give up the good to go for the great.", "John D. Rockefeller"),
    (11, "success", "I find that the harder I work, the more luck I seem to have.", "Thomas Jefferson"),
    (12, "success", "Opportunities don't happen. You create them.", "Chris Grosser"),
    (13, "success", "Mistakes are proof that you are trying.", "Unknown"),
    # life
    (14, "life", "Life is what happens when you're busy making other plans.", "John Lennon"),
    (15, "life", "In the middle of every difficulty lies opportunity.", "Albert Einstein"),
    (16, "life", "Happiness is not something ready made. It comes from your own actions.", "Dalai Lama"),
    (17, "life", "The purpose of our lives is to be happy.", "Dalai Lama"),
    (18, "life", "Life is really simple, but we insist on making it complicated.", "Confucius"),
    (19, "life", "Turn your wounds into wisdom.", "Oprah Winfrey"),
    # wisdom
    (20, "wisdom", "The only true wisdom is in knowing you know nothing.", "Socrates"),
    (21, "wisdom", "Knowing yourself is the beginning of all wisdom.", "Aristotle"),
    (22, "wisdom", "A journey of a thousand miles begins with a single step.", "Lao Tzu"),
    (23, "wisdom", "Be the change that you wish to see in the world.", "Mahatma Gandhi"),
    (24, "wisdom", "Education is the most powerful weapon which you can use to change the world.", "Nelson Mandela"),
    (25, "wisdom", "The mind is everything. What you think you become.", "Buddha"),
]


def as_dict(q):
    return {"id": q[0], "category": q[1], "text": q[2], "author": q[3]}


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/quote")
def quote():
    category = request.args.get("category", "all").lower()
    exclude = request.args.get("exclude", type=int)

    pool = [q for q in QUOTES if category == "all" or q[1] == category]
    if not pool:
        return jsonify({"error": "unknown category"}), 400

    choices = [q for q in pool if q[0] != exclude] or pool
    return jsonify(as_dict(random.choice(choices)))


@app.route("/health")
def health():
    return "ok"


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
