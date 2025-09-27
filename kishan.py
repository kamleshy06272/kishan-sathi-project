from flask import Flask, request, jsonify, session, redirect, url_for, send_from_directory
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
import pickle
import numpy as np
import os
import requests

app = Flask(__name__, static_url_path='', static_folder='.')
CORS(app)
app.secret_key = 'your_very_secret_key_123' 

DATABASE = 'database.db'

# === Database Functions ===
def get_db():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    return db

def init_db():
    with app.app_context():
        db = get_db()
        db.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        );
        """)
        db.commit()

# === AI Model Load Karein ===
try:
    model = pickle.load(open('crop_model.pkl', 'rb'))
except FileNotFoundError:
    print("WARNING: 'crop_model.pkl' not found. Crop recommendation will not work.")
    model = None

# === Mukhya Routes ===
@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/<path:filename>')
def serve_static_files(filename):
    return send_from_directory('.', filename)

# ========================================================================
# === NEWS API ROUTE (YAHAAN BADLAV KIYA GAYA HAI) ===
# ========================================================================
@app.route('/api/news')
def get_news():
    print("\n--- News API request received ---")
    try:
        # Krishi Jagran ki jagah Gaon Connection ki nayi RSS feed ka URL
        rss_feed_url = 'https://www.gaonconnection.com/tag/agriculture/feed'
        
        converter_url = f'https://api.rss2json.com/v1/api.json?rss_url={rss_feed_url}'
        
        print(f"Connecting to: {converter_url}")
        
        response = requests.get(converter_url, timeout=10)
        
        print(f"Response Status Code: {response.status_code}")
        
        response.raise_for_status()
        
        data = response.json()
        print("Successfully fetched and converted data to JSON.")
        
        return jsonify(data)
        
    except requests.exceptions.Timeout:
        print("ERROR: Connection timed out.")
        return jsonify({'error': 'Connection timed out'}), 500
    except requests.exceptions.RequestException as e:
        print(f"ERROR: A request exception occurred: {e}")
        return jsonify({'error': str(e)}), 500
# ========================================================================

# Baaki API routes (Signup, Login, etc.) mein koi badlav nahi
@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    email = data['email']
    password = data['password']
    db = get_db()
    if db.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone() is not None:
        return jsonify({'message': 'यह ईमेल पहले से पंजीकृत है।'}), 409
    hashed_password = generate_password_hash(password)
    db.execute('INSERT INTO users (email, password) VALUES (?, ?)', (email, hashed_password))
    db.commit()
    return jsonify({'message': 'अकाउंट सफलतापूर्वक बन गया! अब आप लॉगिन कर सकते हैं।'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data['email']
    password = data['password']
    db = get_db()
    user = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    if user is None or not check_password_hash(user['password'], password):
        return jsonify({'message': 'गलत ईमेल या पासवर्ड!'}), 401
    session.clear()
    session['user_id'] = user['id']
    return jsonify({'message': 'लॉगिन सफल हुआ!'}), 200

@app.route('/api/logout')
def logout():
    session.clear()
    return redirect('/')

@app.route('/api/recommend', methods=['POST'])
def recommend():
    if 'user_id' not in session:
        return jsonify({'error': 'Unauthorized'}), 401
    if model is None:
        return jsonify({'error': 'AI Model load nahi hua hai.'}), 500
    data = request.get_json()
    input_data = np.array([[
        data['N'], data['P'], data['K'], data['temperature'],
        data['humidity'], data['ph'], data['rainfall']
    ]])
    prediction = model.predict(input_data)
    return jsonify({'recommendation': prediction[0]})

# Main function
if __name__ == '__main__':
    if not os.path.exists(DATABASE):
        init_db()
        print("Database aur Table ban gaye hain.")
        
    app.run(port=5000, debug=True)