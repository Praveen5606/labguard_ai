"""
LabGuard AI - MongoDB connection (PyMongo)
"""
from flask import current_app, g
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure


_client = None
_db = None


def init_db(app):
    """Initialise MongoDB when app is created."""
    global _client, _db
    try:
        _client = MongoClient(app.config["MONGO_URI"], serverSelectionTimeoutMS=5000)
        _client.admin.command("ping")        # fail fast if Mongo is not running
        _db = _client.get_default_database()
        # Indexes
        _db.users.create_index("email", unique=True)
        _db.reports.create_index("user_id")
        print("✓ MongoDB connected:", app.config["MONGO_URI"])
    except ConnectionFailure as exc:
        print(f"✗ MongoDB connection failed: {exc}")
        print("  The server will start but DB operations will fail.")


def get_db():
    """Return the database instance."""
    return _db
