# backend/server/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware 
from app.auth import router as auth_router 
from app.db import get_settings, client 

# Initialize settings and environment variables
settings = get_settings() 

app = FastAPI(
    title="Learning Path AI Backend API",
    description="API for personalized learning recommendations.",
    version="1.0.0"
)

# 1. Setup CORS Middleware
origins = [
    "http://localhost:5173",  
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

# 2. Include the Authentication Router
app.include_router(auth_router)

# 3. Database connection lifecycle management
@app.on_event("startup")
async def startup_db_client():
    """Connect to MongoDB on startup."""
    print(f"Connecting to MongoDB database: {settings.database_name}")

@app.on_event("shutdown")
async def shutdown_db_client():
    """Close MongoDB connection on shutdown."""
    client.close()
    print("MongoDB connection closed.")


# Root endpoint for a simple health check
@app.get("/")
def read_root():
    return {"message": "Welcome to the Learning Path API! Server is running."}