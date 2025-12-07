from models import create_user

if __name__ == "__main__":
    username = input("Enter username: ")
    password = input("Enter password: ")
    email = input("Enter email: ")
    role = input("Enter role (student/librarian): ")

    user = create_user(username, password, email, role)
    print("User created successfully!")
    print("ID:", user['id'], "Username:", user['username'])
