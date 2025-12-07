from models import get_user_by_token, update_user_token, verify_password
import secrets
from flask import request, jsonify, make_response

def get_user_from_cookie():
    token = request.cookies.get('auth_token')
    if not token:
        return None
    return get_user_by_token(token)

def login_user(user):
    token = secrets.token_urlsafe(32)
    update_user_token(user['id'], token)
    
    response = make_response(jsonify({
        'message': 'Login successful',
        'user': {
            'id': user['id'],
            'username': user['username'],
            'email': user['email'],
            'role': user['role']
        }
    }))
    response.set_cookie('auth_token', token, httponly=True, secure=False, samesite='Lax', max_age=86400)
    return response
