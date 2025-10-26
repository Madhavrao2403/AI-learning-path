# backend/server/app/auth.py

from bson.objectid import ObjectId 
from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from .models import UserIn, UserDB, PasswordResetIn, OnboardingData, Course, LearningPath, CourseCatalogItem,CourseDetails, ProfileUpdate,GoalDB,GoalCreate
from .db import user_collection, database
from .security import get_password_hash, verify_password, create_access_token, decode_access_token 

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)
goal_collection = database["user_goals"]
# Model required for receiving the email in a JSON payload (for forgot password)
class EmailRequest(BaseModel):
    email: str

# Define OAuth2 scheme (used by Depends for protected routes)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login") 

# Dependency function to get the current user ID from the JWT token
async def get_current_user_id(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id = payload.get("user_id")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW2-Authenticate": "Bearer"},
        )
    return user_id


# --- 1. SIGN UP ROUTE ---
@router.post("/signup", response_model=UserDB, status_code=status.HTTP_201_CREATED)
async def register_user(user: UserIn):
    """
    Handles new user registration.
    """
    existing_user = await user_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    hashed_password = get_password_hash(user.password)

    db_user = UserDB(
        email=user.email,
        hashed_password=hashed_password,
        full_name=user.full_name,
        onboarding_complete=False
    )
    
    result = await user_collection.insert_one(db_user.model_dump(by_alias=True, exclude_none=True))
    created_user = await user_collection.find_one({"_id": result.inserted_id})
    
    # CRITICAL FIX: Convert MongoDB ObjectId to str
    if created_user:
        created_user["_id"] = str(created_user["_id"])
    
    return UserDB.model_validate(created_user)


# --- 2. LOGIN ROUTE ---
@router.post("/login")
async def login_user(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Handles user login and returns the latest onboarding status.
    """
    email = form_data.username 
    password = form_data.password

    db_user_data = await user_collection.find_one({"email": email})
    if not db_user_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # CRITICAL FIX: Convert MongoDB ObjectId to str
    if db_user_data:
        db_user_data["_id"] = str(db_user_data["_id"])

    db_user = UserDB.model_validate(db_user_data)

    if not verify_password(password, db_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(
        data={"user_id": str(db_user.id), "email": db_user.email}
    )

    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user_id": str(db_user.id),
        "onboarding_complete": db_user.onboarding_complete
    }


# --- 3. FORGOT PASSWORD REQUEST ROUTE ---
@router.post("/forgot-password")
async def forgot_password_request(email_request: EmailRequest):
    """
    Accepts an email (via JSON payload) to initiate the password reset process.
    """
    email = email_request.email 
    user_exists = await user_collection.find_one({"email": email})
    
    if user_exists:
        print(f"MOCK: Generated reset token for user: {email}")
        
    return {"message": "If a user with that email exists, a password reset link has been sent."}


# --- 4. PASSWORD RESET CONFIRMATION ROUTE ---
@router.post("/reset-password-confirm")
async def reset_password_confirm(reset_data: PasswordResetIn):
    """
    Handles new password submission and updates the user record securely.
    """
    user_data = await user_collection.find_one({"email": reset_data.email})
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found or link is expired/invalid."
        )

    hashed_password = get_password_hash(reset_data.new_password)

    await user_collection.update_one(
        {"email": reset_data.email},
        {"$set": {"hashed_password": hashed_password}}
    )
    return {"message": "Password successfully updated. You can now log in."}


# --- 5. ONBOARDING PROFILE UPDATE ROUTE (PROTECTED) ---
@router.post("/onboarding/complete", status_code=status.HTTP_200_OK)
async def complete_onboarding(
    data: OnboardingData,
    user_id: str = Depends(get_current_user_id) 
):
    """
    Receives all onboarding data and updates the user profile and sets onboarding_complete=True.
    """
    try:
        object_user_id = ObjectId(user_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid User ID format."
        )
    
    update_data = data.model_dump(exclude_none=True)
    update_data["onboarding_complete"] = True

    result = await user_collection.update_one(
        {"_id": object_user_id},
        {"$set": update_data}
    )

    if result.modified_count == 1:
        return {"message": "Onboarding complete. Profile updated successfully."}
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found or already completed."
        )

# --- 6. GET USER PROFILE ROUTE (PROTECTED) ---
@router.get("/profile/me", response_model=UserDB)
async def get_user_profile(user_id: str = Depends(get_current_user_id)):
    """
    Returns the full profile data for the currently logged-in user.
    """
    try:
        object_user_id = ObjectId(user_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid User ID format."
        )

    user_data = await user_collection.find_one({"_id": object_user_id})

    if user_data is None:
        raise HTTPException(status_code=404, detail="User not found.")

    # CRITICAL FIX: Convert MongoDB ObjectId to str
    user_data["_id"] = str(user_data["_id"])

    return UserDB.model_validate(user_data)

# --- GET LEARNING PATHS ROUTE (SMART MOCK) ---
@router.get("/paths", response_model=list[LearningPath])
async def get_user_learning_paths(user_id: str = Depends(get_current_user_id)):
    """
    Returns a personalized list of learning paths based on user profile and goals.
    (This simulates the output of the AI Path Generator.)
    """
    # 1. Fetch user data (This handles the ObjectId conversion implicitly via model_validate)
    user_data_raw = await user_collection.find_one({"_id": ObjectId(user_id)})
    if not user_data_raw:
        raise HTTPException(status_code=404, detail="User not found.")
    
    user_data_raw["_id"] = str(user_data_raw["_id"]) 
    user_model = UserDB.model_validate(user_data_raw)
    
    # Extract personalized data
    primary_domain = user_model.domains_of_interest[0] if user_model.domains_of_interest else "General Tech"
    career_goal = user_model.career_goals if user_model.career_goals else "Skill Development"
    
    # --- DYNAMIC AI SIMULATION LOGIC ---
    
    # 1. Core Career Path (Based on Goal and Domain)
    path_career = LearningPath(
        user_id=user_id,
        path_name=f"Mastery: {career_goal[:35]}...",
        status="Active",
        current_progress_percent=22.5,
        estimated_duration_weeks=36,
        skill_outcomes=[f"Achieve expert level in {primary_domain}", "Complete Capstone Project"],
        course_sequence=[
            Course(course_id="c1", title=f"{primary_domain}: Advanced Architectures", provider="Coursera", estimated_time_hours=25, difficulty=user_model.difficulty_preference or "Advanced"),
            Course(course_id="c2", title=f"Ethics and Compliance in {primary_domain}", provider="LinkedIn", estimated_time_hours=10, difficulty="Intermediate"),
        ]
    )
    
    # 2. Recommended Support Path (Based on Learning Style/Weakness)
    learning_style = user_model.learning_style or "Visual"
    path_support = LearningPath(
        user_id=user_id,
        path_name=f"Support: {learning_style} Learning Optimization",
        status="Recommended",
        current_progress_percent=0.0,
        estimated_duration_weeks=4,
        skill_outcomes=["Improved retention", "Efficient note-taking"],
        course_sequence=[],
    )
    
    return [path_career, path_support]

# --- 8. GET COURSE CATALOG ROUTE (MOCK) ---
@router.get("/courses", response_model=list[CourseCatalogItem])
async def get_course_catalog(user_id: str = Depends(get_current_user_id)):
    """
    Returns a filterable list of courses for the catalog view. (MOCKED)
    """
    # NOTE: The CourseCatalogItem model aliases _id to course_id.
    # We use a dummy ID here to satisfy model requirements.

    mock_courses = [
        CourseCatalogItem(
            # Using _id directly avoids aliasing issues with simple mock data
            _id="ds101", 
            title="Introduction to Python & Data Analysis",
            short_description="Master the fundamentals of Python programming for scientific computing and data manipulation.",
            domain="Data Science",
            provider="edX",
            rating=4.7,
            reviews_count=3450,
            estimated_time_hours=40.5,
            difficulty="Beginner"
        ),
        CourseCatalogItem(
            _id="web202",
            title="Advanced React Hooks and Context",
            short_description="Deep dive into modern React architecture, state management, and custom hooks.",
            domain="Programming",
            provider="Udemy",
            rating=4.9,
            reviews_count=5100,
            estimated_time_hours=30.0,
            difficulty="Advanced"
        ),
        CourseCatalogItem(
            _id="ux303",
            title="UX Design Principles for Mobile",
            short_description="Learn to design accessible, user-centric mobile interfaces following the latest industry standards.",
            domain="Design",
            provider="Coursera",
            rating=4.6,
            reviews_count=1800,
            estimated_time_hours=55.0,
            difficulty="Intermediate"
        ),
    ]
    return mock_courses


# --- 9. GET COURSE DETAILS ROUTE (MOCK) ---
@router.get("/courses/{course_id}", response_model=CourseDetails)
async def get_course_details(course_id: str, user_id: str = Depends(get_current_user_id)):
    """
    Returns the comprehensive details for a single course. (MOCKED)
    """
    # Find the course from the mock data (for simulation)
    course_base = await get_course_catalog(user_id)
    course_base = next((c for c in course_base if c.course_id == course_id), None)

    if not course_base:
        raise HTTPException(status_code=404, detail="Course not found.")

    return CourseDetails(
        **course_base.model_dump(),
        long_description=f"This comprehensive course builds upon the fundamentals of {course_base.domain} and prepares you for real-world application through hands-on projects and portfolio building.",
        instructor_name="Dr. Evelyn Reed",
        instructor_credentials="PhD, Lead Architect at TechCorp",
        curriculum=[
            "Module 1: Setup and Environment (4 hours)",
            "Module 2: Core Concepts (10 hours)",
            "Module 3: Advanced Techniques & Optimization (12 hours)",
            "Module 4: Final Capstone Project (14 hours)",
        ],
        prerequisites=["Basic {course_base.domain} knowledge", "Completed Level 1 Assessment"]
    )

# backend/server/app/auth.py (Add Profile Update Route)

# ... (Existing imports: ensure ProfileUpdate is included) ...

# --- 7. UPDATE USER PROFILE ROUTE (PROTECTED) ---
@router.patch("/profile/me", response_model=UserDB)
async def update_user_profile(
    updates: ProfileUpdate, 
    user_id: str = Depends(get_current_user_id)
):
    """
    Allows the user to update their profile information.
    """
    try:
        object_user_id = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid User ID format.")
    
    # Convert Pydantic model to dict, excluding fields that are None (partial update)
    update_data = updates.model_dump(exclude_none=True)

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields provided for update.")

    # Update the user document
    result = await user_collection.update_one(
        {"_id": object_user_id},
        {"$set": update_data}
    )

    if result.modified_count == 0 and update_data:
        # Check if user exists (if update failed but data was sent, it might be the ID)
        if not await user_collection.find_one({"_id": object_user_id}):
             raise HTTPException(status_code=404, detail="User not found.")
        # If user exists but modified_count is 0, the data was the same, which is fine.

    # Fetch and return the updated document
    updated_user_data = await user_collection.find_one({"_id": object_user_id})
    updated_user_data["_id"] = str(updated_user_data["_id"])
    
    return UserDB.model_validate(updated_user_data)

# --- 8. GET ANALYTICS DATA ROUTE (MOCK) ---
# NOTE: The dependency user_id is required but not used in the mock data, 
# which is fine for simulating a generic success response.
@router.get("/analytics/performance")
async def get_analytics_data(user_id: str = Depends(get_current_user_id)):
    """
    Returns mock data for learning performance, strengths/weaknesses, and time allocation.
    """
    
    # We ensure all Python data structures are correct
    mock_analytics = {
        "learning_velocity": [
            {"week": "Wk 1", "hours": 5}, # CRITICAL FIX: Ensure 'hours' key is quoted
            {"week": "Wk 2", "hours": 8},
            {"week": "Wk 3", "hours": 6},
            {"week": "Wk 4", "hours": 10},
        ],
        "skill_strength": [
            {"skill": "Python", "mastery": 85, "color": "var(--color-accent)"},
            {"skill": "SQL", "mastery": 60, "color": "var(--color-primary)"},
            {"skill": "Design", "mastery": 45, "color": "var(--color-attention)"},
            {"skill": "Soft Skills", "mastery": 75, "color": "#1E88E5"},
        ],
        "time_allocation_percent": {
            "Programming": 40,
            "Data Science": 30,
            "Design": 20,
            "General": 10,
        },
        "strengths": ["High comprehension speed", "Strong problem decomposition"],
        "weaknesses": ["Difficulty with retention over 7 days", "Need more visual learning resources"],
    }
    
    return mock_analytics

@router.get("/progress/data")
async def get_progress_data(user_id: str = Depends(get_current_user_id)):
    """
    Returns mock data for course completion, time spent, and achievements.
    """
    # In a real app, this data would come from a dedicated 'user_progress' collection.
    mock_progress = {
        "overall_completion_percent": 65,
        "total_courses_completed": 7,
        "total_hours_spent": 145,
        "active_courses": [
            {"title": "Advanced Python Syntax", "progress": 40, "score": None},
            {"title": "UI/UX Fundamentals", "progress": 85, "score": 92},
        ],
        "achievements": [
            {"name": "Data Explorer", "date": "2025-09-15", "icon": "bi-trophy-fill"},
            {"name": "100 Hour Streak", "date": "2025-10-01", "icon": "bi-clock-history"},
        ],
        "active_goals": [
            {"name": "Complete SQL Certification", "progress": 50, "target": 100},
            {"name": "Finish React Project", "progress": 80, "target": 100},
        ],
    }
    
    return mock_progress

# backend/server/app/auth.py (Add Goals Route)

# ... (Existing imports remain the same) ...

# --- 10. GET USER GOALS ROUTE (MOCK) ---
@router.get("/goals/active")
async def get_active_goals(user_id: str = Depends(get_current_user_id)):
    """
    Returns mock data for the user's active SMART goals.
    """
    mock_goals = [
        {"id": "g1", "name": "Complete SQL Certification", "criteria": "Pass final exam by Dec 31", "progress": 55, "status": "In Progress", "priority": "High"},
        {"id": "g2", "name": "Learn React Redux Toolkit", "criteria": "Finish 3 core modules by Nov 30", "progress": 80, "status": "Near Completion", "priority": "Medium"},
        {"id": "g3", "name": "Soft Skills: Presentation", "criteria": "Watch 5 presentation courses", "progress": 10, "status": "Not Started", "priority": "Low"},
    ]
    return mock_goals

# --- 11. CREATE NEW GOAL ROUTE (PROTECTED) ---
@router.post("/goals", response_model=GoalDB, status_code=status.HTTP_201_CREATED)
async def create_new_goal(
    goal_data: GoalCreate,
    user_id: str = Depends(get_current_user_id)
):
    """
    Receives new goal data and saves it to the user_goals collection.
    """
    # 1. Create the GoalDB object
    new_goal = GoalDB(
        **goal_data.model_dump(),
        user_id=user_id,
    )
    
    # 2. Save to the user_goals collection
    result = await goal_collection.insert_one(new_goal.model_dump(by_alias=True, exclude_none=True))
    
    # 3. Fetch and return the newly created goal
    created_goal = await goal_collection.find_one({"_id": result.inserted_id})
    
    if created_goal:
        created_goal["_id"] = str(created_goal["_id"])
    
    return GoalDB.model_validate(created_goal)