from flask import Blueprint, request, jsonify, make_response
from models import get_user_by_username, update_user_token
from auth import get_user_from_cookie, login_user, verify_password

users_bp = Blueprint("users", __name__)

@users_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Missing credentials'}), 400
    
    user = get_user_by_username(username)
    if not user or not verify_password(password, user['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    return login_user(user)

@users_bp.route('/logout', methods=['POST'])
def logout():
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    update_user_token(user['id'], None)
    response = make_response(jsonify({'message': 'Logged out successfully'}))
    response.delete_cookie('auth_token')
    return response

@users_bp.route('/me', methods=['GET'])
def me():
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    return jsonify({
        'id': user['id'],
        'username': user['username'],
        'email': user['email'],
        'role': user['role']
    })
