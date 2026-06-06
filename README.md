# Account Manager - Account Management Application

A complete desktop application for managing multiple accounts with encrypted password storage.

## 📋 Requirements

* Python 3.8 or higher
* pip (Python package manager)

## 🚀 Installation and Setup

### 1. Clone or Prepare the Project

```bash
cd Account-Manager
```

### 2. Install Dependencies

```bash
# Create a virtual environment (optional but recommended)
python -m venv venv

# Activate the virtual environment

# Windows:
venv\Scripts\activate

# Linux/Mac:
source venv/bin/activate

# Install all dependencies
pip install -r requirements.txt
```

### 3. Run the Application

```bash
python run.py
```

The application will open in a desktop window. The Flask backend will be available at `http://localhost:5000`.

## 🔐 Security

* **Encrypted Passwords**: All passwords are encrypted using the `cryptography` library (Fernet algorithm).
* **Encryption Key**: Automatically generated and stored in `data/encryption.key`.
* **Database**: SQLite database stored locally in `data/accounts.db`.

⚠️ **Important:** Never share the `data/encryption.key` file. It contains the key required to decrypt all stored passwords.

## 📦 Project Structure

```text
Account-Manager/
│
├── app.py                      # Main Flask application
├── database.py                 # SQLite database management
├── encryption.py               # Password encryption/decryption
├── run.py                      # Application launcher using pywebview
├── requirements.txt            # Project dependencies
├── account-manager.spec        # PyInstaller configuration
│
├── templates/
│   └── index.html              # HTML interface
│
├── static/
│   ├── style.css               # CSS styles (dark theme)
│   └── script.js               # JavaScript logic
│
└── data/
    ├── accounts.db             # Database (created automatically)
    └── encryption.key          # Encryption key (created automatically)
```

## 🎯 Features

### Dashboard

* 📱 Modern dark user interface
* 📋 List of all saved accounts
* 🔍 Search accounts by name or email
* ↕️ Sort by name or creation date

### Account Management

* ➕ Add new accounts
* ✏️ Edit existing accounts
* 🗑️ Delete accounts
* 📋 Copy login/email to clipboard
* 🔑 Copy password to clipboard
* 👁️ View password on demand

### Account Form

* Account name
* Email/Login
* Password (hidden by default, can be shown)
* Notes (optional)

## 📡 API Endpoints

```text
GET    /                         - Home page
GET    /api/accounts             - Get all accounts
GET    /api/accounts/<id>        - Get a specific account (including password)
POST   /api/accounts             - Create a new account
PUT    /api/accounts/<id>        - Update an existing account
DELETE /api/accounts/<id>        - Delete an account
GET    /api/search?q=query       - Search accounts
```

## 📦 Building an Executable (.exe)

### Method 1: Simple Build

```bash
pip install PyInstaller

pyinstaller --onefile --windowed --name AccountManager --icon=icon.ico run.py
```

The executable will be generated in the `dist/` folder.

### Method 2: Using the Spec File (Recommended)

```bash
pyinstaller account-manager.spec
```

The executable will be generated in:

```text
dist/AccountManager.exe
```

### Parameter Explanation

* `--onefile` → Package everything into a single executable
* `--windowed` → Hide console window
* `--name AccountManager` → Set application name
* `--icon=icon.ico` → Set application icon (optional)

## 🔧 Additional PyInstaller Options

```bash
# Build with console window (useful for debugging)
pyinstaller --onefile --console run.py

# Build without one-file packaging (faster startup)
pyinstaller --windowed run.py
```

## 🐛 Troubleshooting

### Error: "No module named 'flask'"

```bash
pip install -r requirements.txt
```

### Error: "Port 5000 already in use"

* Change the port number in `run.py`.
* Close any application currently using port 5000.

### Application Does Not Open

* Check the console for error messages.
* Make sure all dependencies are installed.
* Run the application manually:

```bash
python run.py
```

### PyInstaller Build Errors

```bash
pip install --upgrade PyInstaller

pyinstaller --clean account-manager.spec
```

## 💡 Tips

1. **Create regular backups** — `data/accounts.db` contains all stored account data.
2. **Protect the encryption key** — `data/encryption.key` is required to decrypt passwords.
3. **Use strong passwords** whenever possible.
4. **Transfer data safely** by copying the entire `data/` directory to another machine.

## 🎨 Customization

### Change the Application Icon

1. Place an `icon.ico` file in the project root directory.
2. Build using:

```bash
pyinstaller --icon=icon.ico ...
```

### Change Theme Colors

Edit the CSS variables in `static/style.css` under the `:root` section.

### Change Application Name

* In `run.py`, update:

```python
title='Account Manager'
```

* In `account-manager.spec`, update:

```python
name='AccountManager'
```

## 📝 License

This project is intended for personal use.

## 🤝 Support

If you encounter issues:

1. Verify that the `data/` directory exists.
2. Check file and folder permissions.
3. Run the application from the command line to view errors.
4. Ensure that port 5000 is available.

---

**Version:** 1.0

**Last Updated:** 2026
