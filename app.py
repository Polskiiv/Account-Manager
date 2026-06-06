from flask import Flask, render_template, request, jsonify
from database import DatabaseManager
import os
import sys

app = Flask(__name__)
db = DatabaseManager()


@app.route('/')
def index():
    """Render the main page"""
    return render_template('index.html')


# API Endpoints
@app.route('/api/accounts', methods=['GET'])
def get_accounts():
    """Get all accounts"""
    return jsonify(db.get_accounts())


@app.route('/api/accounts/<int:account_id>', methods=['GET'])
def get_account(account_id):
    """Get a specific account"""
    return jsonify(db.get_account(account_id))


@app.route('/api/accounts', methods=['POST'])
def add_account():
    """Add a new account"""
    data = request.get_json()
    
    if not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({"success": False, "message": "Uzupełnij wymagane pola"}), 400
    
    result = db.add_account(
        name=data.get('name'),
        email=data.get('email'),
        password=data.get('password'),
        notes=data.get('notes', '')
    )
    
    return jsonify(result), 201 if result['success'] else 400


@app.route('/api/accounts/<int:account_id>', methods=['PUT'])
def update_account(account_id):
    """Update an account"""
    data = request.get_json()
    
    if not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({"success": False, "message": "Uzupełnij wymagane pola"}), 400
    
    result = db.update_account(
        account_id=account_id,
        name=data.get('name'),
        email=data.get('email'),
        password=data.get('password'),
        notes=data.get('notes', '')
    )
    
    return jsonify(result), 200 if result['success'] else 400


@app.route('/api/accounts/<int:account_id>', methods=['DELETE'])
def delete_account(account_id):
    """Delete an account"""
    result = db.delete_account(account_id)
    return jsonify(result), 200 if result['success'] else 400


@app.route('/api/search', methods=['GET'])
def search_accounts():
    """Search accounts"""
    query = request.args.get('q', '')
    
    if not query:
        return jsonify(db.get_accounts())
    
    result = db.search_accounts(query)
    return jsonify(result)


if __name__ == '__main__':
    # Check if running as PyInstaller bundle
    if getattr(sys, 'frozen', False):
        app.template_folder = os.path.join(sys._MEIPASS, 'templates')
        app.static_folder = os.path.join(sys._MEIPASS, 'static')
    
    app.run(debug=False, port=5000)
