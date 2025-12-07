from flask import Blueprint, request, jsonify
from auth import get_user_from_cookie
from models import get_all_books, add_book, get_book, update_book, delete_book
from datetime import datetime, timedelta

books_bp = Blueprint("books", __name__)

@books_bp.route('', methods=['GET'])
def get_books():
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    books = get_all_books()
    return jsonify(books)

@books_bp.route('', methods=['POST'])
def create_book():
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.json
    book = add_book(data)
    return jsonify(book), 201

@books_bp.route('/<int:book_id>/borrow', methods=['POST'])
def borrow_book(book_id):
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.json
    book = get_book(book_id)
    if not book:
        return jsonify({'error': 'Book not found'}), 404
    if not book['available']:
        return jsonify({'error': 'Book not available'}), 400
    
    fields = {
        'available': False,
        'borrowed_by': data['student_name'],
        'student_id': data.get('student_id', ''),
        'student_email': data.get('student_email', ''),
        'student_phone': data.get('student_phone', ''),
        'due_date': (datetime.now() + timedelta(days=data.get('days', 14))).strftime('%Y-%m-%d'),
        'borrow_date': datetime.now().strftime('%Y-%m-%d')
    }
    updated_book = update_book(book_id, fields)
    return jsonify(updated_book)

@books_bp.route('/<int:book_id>/return', methods=['POST'])
def return_book(book_id):
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    fields = {
        'available': True,
        'borrowed_by': None,
        'student_id': None,
        'student_email': None,
        'student_phone': None,
        'due_date': None,
        'borrow_date': None
    }
    updated_book = update_book(book_id, fields)
    return jsonify(updated_book)

@books_bp.route('/<int:book_id>', methods=['DELETE'])
def delete_book_route(book_id):
    user = get_user_from_cookie()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    delete_book(book_id)
    return '', 204
