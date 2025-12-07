from flask import Flask
from flask_cors import CORS
from routes.users import users_bp
from routes.books import books_bp

app = Flask(__name__)
CORS(app, supports_credentials=True)

app.register_blueprint(users_bp, url_prefix='/api')
app.register_blueprint(books_bp, url_prefix='/api/books')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
