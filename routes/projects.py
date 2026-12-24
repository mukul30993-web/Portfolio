from flask import Blueprint, jsonify, render_template, request
from database import fetch_all

projects_bp = Blueprint("projects", __name__)


def query_projects(category=None, search_term=None):
    """Query projects with optional category and keyword filters."""
    sql = "SELECT * FROM projects WHERE 1=1"
    params = []

    if category and category.lower() != "all":
        sql += " AND LOWER(category) = LOWER(%s)"
        params.append(category)

    if search_term:
        like_term = f"%{search_term}%"
        sql += " AND (title LIKE %s OR description LIKE %s OR technologies LIKE %s)"
        params.extend([like_term, like_term, like_term])

    sql += " ORDER BY id DESC"
    return fetch_all(sql, tuple(params))


@projects_bp.route("/projects")
def projects_page():
    selected_category = request.args.get("category", "All").strip()
    search_term = request.args.get("q", "").strip()
    projects = []
    categories = ["All"]

    try:
        all_projects = fetch_all("SELECT * FROM projects ORDER BY id DESC")
        seen = {"all"}
        for item in all_projects:
            cat = (item.get("category") or "").strip()
            if cat and cat.lower() not in seen:
                categories.append(cat)
                seen.add(cat.lower())
        projects = query_projects(selected_category, search_term)
    except Exception as error:
        print("PROJECTS QUERY ERROR:", error)

    return render_template(
        "projects.html",
        projects=projects,
        categories=categories,
        selected_category=selected_category,
        search_term=search_term,
    )


@projects_bp.route("/api/projects")
def projects_api():
    selected_category = request.args.get("category", "All").strip()
    search_term = request.args.get("q", "").strip()
    try:
        projects = query_projects(selected_category, search_term)
        for item in projects:
            if item.get("created_at"):
                item["created_at"] = item["created_at"].isoformat()
        return jsonify({"success": True, "projects": projects})
    except Exception as error:
        print("PROJECTS API ERROR:", error)
        return jsonify({"success": False, "error": "Could not load projects."}), 500
