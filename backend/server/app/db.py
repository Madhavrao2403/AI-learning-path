# backend/server/app/db.py

from motor.motor_asyncio import AsyncIOMotorClient
from pydantic_settings import BaseSettings
from functools import lru_cache

# 1. Configuration Settings (loads from .env file)
class Settings(BaseSettings):
    mongo_url: str 
    database_name: str 
    secret_key: str
    algorithm: str
    access_token_expire_minutes: int

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        
# Function to get settings, using cache to read the file only once
@lru_cache()
def get_settings():
    return Settings()

# 2. Database Connection Objects
settings = get_settings()
client = AsyncIOMotorClient(settings.mongo_url)
database = client[settings.database_name]

# Collection reference for users
user_collection = database["users"]