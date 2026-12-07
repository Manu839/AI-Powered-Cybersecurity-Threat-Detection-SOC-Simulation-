
from pymongo import AsyncMongoClient, ASCENDING, DESCENDING

from backend.app.config import settings


# ==========================================
# MONGODB CONNECTION
# ==========================================

client = AsyncMongoClient(settings.MONGODB_URL)

database = client[settings.DATABASE_NAME]


# ==========================================
# DATABASE COLLECTIONS
# ==========================================

security_events_collection = database["security_events"]

alerts_collection = database["alerts"]

predictions_collection = database["predictions"]


# ==========================================
# CONNECT TO MONGODB
# ==========================================

async def connect_to_mongodb():

    try:
        # Verify MongoDB connection
        await client.admin.command("ping")

        print("MongoDB connected successfully!")

        # Security Events Indexes
        await security_events_collection.create_index(
            [("timestamp", DESCENDING)],
            name="idx_events_timestamp_desc"
        )

        await security_events_collection.create_index(
            [("event_type", ASCENDING)],
            name="idx_events_event_type"
        )

        # Alerts Index
        await alerts_collection.create_index(
            [("timestamp", DESCENDING)],
            name="idx_alerts_timestamp_desc"
        )

        # ML Predictions Index
        # IMPORTANT: Reuse the existing MongoDB index name
        await predictions_collection.create_index(
            [("timestamp", DESCENDING)],
            name="idx_predictions_ts"
        )

        print("MongoDB indexes verified successfully!")

    except Exception as error:
        print(f"MongoDB connection failed: {error}")
        raise


# ==========================================
# CLOSE MONGODB CONNECTION
# ==========================================

async def close_mongodb_connection():

    await client.close()

    print("MongoDB connection closed.")
