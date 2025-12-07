from db import get_connection
import hashlib
import secrets

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password, hashed):
    return hash_password(password) == hashed

def get_user_by_username(username):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username=%s", (username,))
    user = cur.fetchone()
    cur.close()
    conn.close()
    return user

def create_user(username, password, email, role):
    hashed = hash_password(password)
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO users (username, password, email, role, token)
        VALUES (%s, %s, %s, %s, NULL)
        RETURNING *
    """, (username, hashed, email, role))
    user = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return user


def get_user_by_token(token):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE token=%s", (token,))
    user = cur.fetchone()
    cur.close()
    conn.close()
    return user

def update_user_token(user_id, token):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("UPDATE users SET token=%s WHERE id=%s", (token, user_id))
    conn.commit()
    cur.close()
    conn.close()


def get_all_books():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM books ORDER BY id")
    books = cur.fetchall()
    cur.close()
    conn.close()
    return books

def add_book(data):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO books (title, author, available)
        VALUES (%s, %s, %s)
        RETURNING *
    """, (data['title'], data['author'], True))
    book = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return book

def get_book(book_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM books WHERE id=%s", (book_id,))
    book = cur.fetchone()
    cur.close()
    conn.close()
    return book

def update_book(book_id, fields):
    conn = get_connection()
    cur = conn.cursor()
    set_clause = ", ".join([f"{k}=%s" for k in fields.keys()])
    values = list(fields.values()) + [book_id]
    cur.execute(f"UPDATE books SET {set_clause} WHERE id=%s RETURNING *", values)
    book = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return book

def delete_book(book_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM books WHERE id=%s", (book_id,))
    conn.commit()
    cur.close()
    conn.close()
