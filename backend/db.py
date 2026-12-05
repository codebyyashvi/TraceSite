import os
import certifi
from pymongo import MongoClient
from pymongo.collection import Collection

_client: MongoClient | None = None


def get_client() -> MongoClient:
    """Return a singleton MongoClient configured from MONGO_URI."""
    global _client
    if _client is None:
        mongo_uri = os.getenv("MONGO_URI")
        if not mongo_uri:
            raise RuntimeError("MONGO_URI is not defined in backend/.env")
        _client = MongoClient(
            mongo_uri,
            tlsCAFile=certifi.where(),
            serverSelectionTimeoutMS=5000,
        )
    return _client


def get_database():
    """Return the configured MongoDB database."""
    db_name = os.getenv("MONGO_DB_NAME", "tracesite")
    return get_client()[db_name]


def get_users_collection() -> Collection:
    """Return the users collection."""
    return get_database()["users"]


def init_db() -> None:
    """Verify MongoDB connectivity and ensure user indexes exist."""
    client = get_client()
    client.admin.command("ping")
    users = get_users_collection()
    indexes = users.index_information()
    google_idx = indexes.get("googleId_1")
    if google_idx and not google_idx.get("sparse"):
        users.drop_index("googleId_1")
    users.create_index("googleId", unique=True, sparse=True)
    users.create_index("email", unique=True)
