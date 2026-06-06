import webview
import threading
from app import app
import sys

def start_flask():
    """Start Flask in background"""
    app.run(debug=False, port=5000, use_reloader=False, threaded=True)

if __name__ == '__main__':
    # Start Flask in a separate thread
    flask_thread = threading.Thread(target=start_flask, daemon=True)
    flask_thread.start()

    # Create and show the web view
    webview.create_window(
        title='Account Manager - Zarządzanie Kontami',
        url='http://localhost:5000',
        width=1200,
        height=800,
        min_size=(800, 600),
        background_color='#0f172a'
    )

    webview.start()
