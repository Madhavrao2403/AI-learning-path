# backend/server/app/models.py

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# --- I. AUTHENTICATION AND USER MODELS ---

# Used for incoming requests (Sign Up/Login)
class UserIn(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None # Name is now optional on input

# Model for submitting the new password (used in the reset flow)
class PasswordResetIn(BaseModel):
    email: str
    new_password: str

# Used for data stored in MongoDB (The definitive user profile)
class UserDB(BaseModel):
    # Field alias maps MongoDB's '_id' to Python's 'id' field
    id: Optional[str] = Field(alias="_id", default=None) 
    email: str
    hashed_password: str
    full_name: Optional[str] = None
    
    # --- ONBOARDING DATA FIELDS (CRITICAL FIX) ---
    # These fields are required for the mock path generation and are updated during onboarding.
    education_level: Optional[str] = None
    current_skill_assessment: Optional[str] = None
    career_goals: Optional[str] = None
    learning_style: Optional[str] = "unknown"
    domains_of_interest: List[str] = [] # Initialize as empty list
    topic_preferences: List[str] = []
    difficulty_preference: Optional[str] = None
    # -------------------------------------------
    
    # Flag to track onboarding status
    onboarding_complete: Optional[bool] = False 

    class Config:
        allow_population_by_field_name = True 
        arbitrary_types_allowed = True
        json_encoders = {str: str}


# --- II. ONBOARDING DATA INPUT MODEL ---

# Model used specifically to receive data from the final onboarding submission
class OnboardingData(BaseModel):
    # Step 2: Profile Setup
    education_level: str
    current_skill_assessment: str
    career_goals: str
    
    # Step 3: Learning Style Assessment
    learning_style: str
    
    # Step 4: Interest Selection
    domains_of_interest: List[str]
    topic_preferences: List[str]
    difficulty_preference: str


# --- III. LEARNING PATH MODELS (for /paths mock) ---

# Model for a single course or module entry
class Course(BaseModel):
    course_id: str
    title: str
    provider: str
    estimated_time_hours: float
    difficulty: str
    prerequisites: List[str] = []
    
# Model for the entire generated learning path
class LearningPath(BaseModel):
    id: Optional[str] = Field(alias="_id", default=None)
    user_id: str
    path_name: str
    status: str = 'Active' 
    current_progress_percent: float = 0.0
    estimated_duration_weeks: int
    skill_outcomes: List[str]
    course_sequence: List[Course] 
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {str: str}

# NEW: Model for the Catalog View (Enhanced Course Data)
class CourseCatalogItem(BaseModel):
    course_id: str = Field(alias="_id") # Use _id for catalog lookup
    title: str
    short_description: str
    domain: str
    provider: str
    rating: float
    reviews_count: int
    estimated_time_hours: float
    difficulty: str
    
# NEW: Model for the Detailed Course View
class CourseDetails(CourseCatalogItem):
    long_description: str
    instructor_name: str
    instructor_credentials: str
    curriculum: List[str]
    prerequisites: List[str]

# NEW: Model for partial profile updates via the settings page
class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    education_level: Optional[str] = None
    current_skill_assessment: Optional[str] = None
    career_goals: Optional[str] = None
    learning_style: Optional[str] = None
    domains_of_interest: Optional[List[str]] = None
    difficulty_preference: Optional[str] = None
    # Note: Password/Email are excluded here and require separate endpoints
    
# NEW: Model for submitting a new goal from the Goals page
class GoalCreate(BaseModel):
    name: str
    criteria: str
    target_date: str # Storing as a string for simplicity (e.g., YYYY-MM-DD)
    priority: str
    
# NEW: Model for the database representation (includes tracking fields)
class GoalDB(GoalCreate):
    id: Optional[str] = Field(alias="_id", default=None)
    user_id: str
    progress: float = 0.0
    status: str = 'Not Started'
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat())
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {str: str}

# NOTE: Ensure you add datetime import at the top:
# from datetime import datetime