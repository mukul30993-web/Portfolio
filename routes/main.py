from flask import Blueprint, render_template
from database import fetch_all

main_bp = Blueprint("main", __name__)

DEFAULT_SKILLS = [
    {"name": "Python", "category": "Languages", "proficiency": 92},
    {"name": "JavaScript", "category": "Languages", "proficiency": 84},
    {"name": "HTML5 & CSS3", "category": "Languages", "proficiency": 90},
    {"name": "SQL", "category": "Languages", "proficiency": 86},
    {"name": "Flask", "category": "Frameworks & DB", "proficiency": 90},
    {"name": "MySQL", "category": "Frameworks & DB", "proficiency": 88},
    {"name": "MongoDB", "category": "Frameworks & DB", "proficiency": 76},
    {"name": "REST APIs", "category": "Core Concepts", "proficiency": 85},
    {"name": "OOP", "category": "Core Concepts", "proficiency": 84},
    {"name": "Git & GitHub", "category": "Core Concepts", "proficiency": 86},
]


def load_portfolio_data():
    """Fetch projects, skills, and achievements from MySQL with safe fallback."""
    projects = []
    skills = []
    achievements = []
    db_connected = True

    try:
        projects = fetch_all("SELECT * FROM projects ORDER BY id DESC")
        skills = fetch_all("SELECT * FROM skills ORDER BY proficiency DESC, id ASC")
        achievements = fetch_all(
            "SELECT * FROM achievements ORDER BY date_earned DESC, id DESC"
        )
    except Exception as error:
        print("DATABASE ERROR:", error)
        db_connected = False

    if not skills:
        skills = DEFAULT_SKILLS

    return {
        "projects": projects,
        "skills": skills,
        "achievements": achievements,
        "db_connected": db_connected,
    }


@main_bp.route("/")
def home():
    data = load_portfolio_data()
    return render_template(
        "index.html",
        projects=data["projects"],
        skills=data["skills"],
        achievements=data["achievements"],
        db_connected=data["db_connected"],
    )


@main_bp.route("/about")
def about():
    data = load_portfolio_data()
    return render_template(
        "about.html",
        skills=data["skills"],
        achievements=data["achievements"],
        project_count=len(data["projects"]),
        db_connected=data["db_connected"],
    )
