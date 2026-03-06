"""
LabGuard AI - Application Entry Point
Run: python run.py
"""
from app import create_app

app = create_app()

if __name__ == "__main__":
    print("=" * 55)
    print("  LabGuard AI – Backend")
    print("  http://127.0.0.1:5000")
    print("=" * 55)
    app.run(debug=True, host="127.0.0.1", port=5000)
