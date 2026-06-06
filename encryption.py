from cryptography.fernet import Fernet
import os


class EncryptionManager:
    """Manages encryption and decryption of passwords"""
    
    KEY_FILE = "data/encryption.key"
    
    def __init__(self):
        self.cipher = self._load_or_create_key()
    
    def _load_or_create_key(self):
        """Load encryption key from file or create a new one"""
        if os.path.exists(self.KEY_FILE):
            with open(self.KEY_FILE, 'rb') as f:
                key = f.read()
        else:
            key = Fernet.generate_key()
            os.makedirs(os.path.dirname(self.KEY_FILE), exist_ok=True)
            with open(self.KEY_FILE, 'wb') as f:
                f.write(key)
        
        return Fernet(key)
    
    def encrypt(self, password):
        """Encrypt a password"""
        if isinstance(password, str):
            password = password.encode()
        encrypted = self.cipher.encrypt(password)
        return encrypted.decode()
    
    def decrypt(self, encrypted_password):
        """Decrypt a password"""
        if isinstance(encrypted_password, str):
            encrypted_password = encrypted_password.encode()
        decrypted = self.cipher.decrypt(encrypted_password)
        return decrypted.decode()
