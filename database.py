import sqlite3
import os
from datetime import datetime
from encryption import EncryptionManager


class DatabaseManager:
    """Manages SQLite database operations for accounts"""
    
    DB_FILE = "data/accounts.db"
    
    def __init__(self):
        self.encryption = EncryptionManager()
        self._init_db()
    
    def _init_db(self):
        """Initialize database with required tables"""
        os.makedirs(os.path.dirname(self.DB_FILE), exist_ok=True)
        
        conn = sqlite3.connect(self.DB_FILE)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                password TEXT NOT NULL,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def add_account(self, name, email, password, notes=""):
        """Add a new account"""
        encrypted_password = self.encryption.encrypt(password)
        
        conn = sqlite3.connect(self.DB_FILE)
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                INSERT INTO accounts (name, email, password, notes)
                VALUES (?, ?, ?, ?)
            ''', (name, email, encrypted_password, notes))
            
            conn.commit()
            account_id = cursor.lastrowid
            return {"success": True, "id": account_id, "message": "Konto dodane pomyślnie"}
        except Exception as e:
            return {"success": False, "message": f"Błąd: {str(e)}"}
        finally:
            conn.close()
    
    def get_accounts(self):
        """Get all accounts"""
        conn = sqlite3.connect(self.DB_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT id, name, email, notes, created_at FROM accounts ORDER BY name')
            accounts = []
            for row in cursor.fetchall():
                accounts.append({
                    "id": row["id"],
                    "name": row["name"],
                    "email": row["email"],
                    "notes": row["notes"],
                    "created_at": row["created_at"]
                })
            return {"success": True, "accounts": accounts}
        except Exception as e:
            return {"success": False, "message": f"Błąd: {str(e)}"}
        finally:
            conn.close()
    
    def get_account(self, account_id):
        """Get a specific account with decrypted password"""
        conn = sqlite3.connect(self.DB_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT * FROM accounts WHERE id = ?', (account_id,))
            row = cursor.fetchone()
            
            if row:
                decrypted_password = self.encryption.decrypt(row["password"])
                return {
                    "success": True,
                    "account": {
                        "id": row["id"],
                        "name": row["name"],
                        "email": row["email"],
                        "password": decrypted_password,
                        "notes": row["notes"],
                        "created_at": row["created_at"]
                    }
                }
            else:
                return {"success": False, "message": "Konto nie znalezione"}
        except Exception as e:
            return {"success": False, "message": f"Błąd: {str(e)}"}
        finally:
            conn.close()
    
    def update_account(self, account_id, name, email, password, notes=""):
        """Update an account"""
        encrypted_password = self.encryption.encrypt(password)
        
        conn = sqlite3.connect(self.DB_FILE)
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                UPDATE accounts 
                SET name = ?, email = ?, password = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ''', (name, email, encrypted_password, notes, account_id))
            
            conn.commit()
            return {"success": True, "message": "Konto zaktualizowane pomyślnie"}
        except Exception as e:
            return {"success": False, "message": f"Błąd: {str(e)}"}
        finally:
            conn.close()
    
    def delete_account(self, account_id):
        """Delete an account"""
        conn = sqlite3.connect(self.DB_FILE)
        cursor = conn.cursor()
        
        try:
            cursor.execute('DELETE FROM accounts WHERE id = ?', (account_id,))
            conn.commit()
            return {"success": True, "message": "Konto usunięte pomyślnie"}
        except Exception as e:
            return {"success": False, "message": f"Błąd: {str(e)}"}
        finally:
            conn.close()
    
    def search_accounts(self, query):
        """Search accounts by name or email"""
        conn = sqlite3.connect(self.DB_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        try:
            search_term = f"%{query}%"
            cursor.execute('''
                SELECT id, name, email, notes, created_at 
                FROM accounts 
                WHERE name LIKE ? OR email LIKE ?
                ORDER BY name
            ''', (search_term, search_term))
            
            accounts = []
            for row in cursor.fetchall():
                accounts.append({
                    "id": row["id"],
                    "name": row["name"],
                    "email": row["email"],
                    "notes": row["notes"],
                    "created_at": row["created_at"]
                })
            return {"success": True, "accounts": accounts}
        except Exception as e:
            return {"success": False, "message": f"Błąd: {str(e)}"}
        finally:
            conn.close()
