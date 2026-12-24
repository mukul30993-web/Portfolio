import os
from functools import wraps
from flask import (
    Blueprint,
    current_app,
    flash,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.utils import secure_filename
from database import execute_query, fetch_all

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "svg"}


def admin_required(view_func):
    """Redirect unauthenticated users to the admin login page."""

    @wraps(view_func)
    def wrapped(*args, **kwargs):
        if not session.get("admin_logged_in"):
            return redirect(url_for("admin.login"))
        return view_func(*args, **kwargs)

    return wrapped


def save_uploaded_image(file_storage, subfolder=""):
    """Save an uploaded image inside static/images and return its relative static path."""
    if not file_storage or not file_storage.filename:
        return None
    filename = secure_filename(file_storage.filename)
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        return None

    target_dir = os.path.join(current_app.config["UPLOAD_FOLDER"], subfolder)
    os.makedirs(target_dir, exist_ok=True)
    file_storage.save(os.path.join(target_dir, filename))
    rel_parts = ["images", subfolder, filename] if subfolder else ["images", filename]
    return "/".join(rel_parts)


@admin_bp.route("/login", methods=["GET", "POST"])
def login():
    if session.get("admin_logged_in"):
        return redirect(url_for("admin.dashboard"))

    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        password = request.form.get("password") or ""

        if (
            username == current_app.config["ADMIN_USERNAME"]
            and password == current_app.config["ADMIN_PASSWORD"]
        ):
            session["admin_logged_in"] = True
            session["admin_user"] = username
            flash("Welcome back to the Admin Dashboard.", "success")
            return redirect(url_for("admin.dashboard"))

        flash("Invalid username or password.", "error")

    return render_template("admin/login.html")


@admin_bp.route("/logout", methods=["POST", "GET"])
def logout():
    session.clear()
    flash("You have been logged out.", "success")
    return redirect(url_for("admin.login"))


@admin_bp.route("/")
@admin_required
def dashboard():
    projects = []
    skills = []
    achievements = []
    messages = []
    db_error = None

    try:
        projects = fetch_all("SELECT * FROM projects ORDER BY id DESC")
        skills = fetch_all("SELECT * FROM skills ORDER BY proficiency DESC, id ASC")
        achievements = fetch_all(
            "SELECT * FROM achievements ORDER BY date_earned DESC, id DESC"
        )
        messages = fetch_all("SELECT * FROM contact_messages ORDER BY id DESC")
    except Exception as error:
        print("ADMIN DASHBOARD ERROR:", error)
        db_error = "Could not load database records."

    return render_template(
        "admin/dashboard.html",
        projects=projects,
        skills=skills,
        achievements=achievements,
        messages=messages,
        db_error=db_error,
    )


def _parse_project_form():
    """Extract and validate project fields from the submitted form."""
    title = (request.form.get("title") or "").strip()
    description = (request.form.get("description") or "").strip()
    technologies = (request.form.get("technologies") or "").strip()
    category = (request.form.get("category") or "Web Development").strip()
    github_url = (request.form.get("github_url") or "").strip()
    demo_url = (request.form.get("demo_url") or "").strip()
    image_path = (request.form.get("image_path") or "").strip()

    uploaded = save_uploaded_image(request.files.get("image_file"))
    if uploaded:
        image_path = uploaded

    return title, description, technologies, image_path, github_url, demo_url, category


def _parse_skill_form():
    """Extract and validate skill fields from the submitted form."""
    name = (request.form.get("name") or "").strip()
    category = (request.form.get("category") or "Backend").strip()
    try:
        proficiency = max(1, min(100, int(request.form.get("proficiency") or 80)))
    except ValueError:
        proficiency = 80
    return name, category, proficiency


def _parse_achievement_form():
    """Extract and validate achievement fields from the submitted form."""
    title = (request.form.get("title") or "").strip()
    description = (request.form.get("description") or "").strip()
    date_earned = (request.form.get("date_earned") or "").strip() or None
    cert_path = (request.form.get("certificate_image") or "").strip()

    uploaded = save_uploaded_image(
        request.files.get("certificate_file"), subfolder="certificates"
    )
    if uploaded:
        cert_path = uploaded

    return title, description, cert_path, date_earned


@admin_bp.route("/projects/add", methods=["POST"])
@admin_required
def add_project():
    title, description, technologies, image_path, github_url, demo_url, category = (
        _parse_project_form()
    )

    if not title:
        flash("Project title is required.", "error")
        return redirect(url_for("admin.dashboard"))

    try:
        execute_query(
            """
            INSERT INTO projects
                (title, description, technologies, image, github_url, demo_url, category)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (title, description, technologies, image_path, github_url, demo_url, category),
        )
        flash(f'Project "{title}" added successfully.', "success")
    except Exception as error:
        print("ADD PROJECT ERROR:", error)
        flash("Could not add project.", "error")

    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/projects/edit/<int:project_id>", methods=["POST"])
@admin_required
def edit_project(project_id):
    title, description, technologies, image_path, github_url, demo_url, category = (
        _parse_project_form()
    )

    if not title:
        flash("Project title is required.", "error")
        return redirect(url_for("admin.dashboard"))

    try:
        execute_query(
            """
            UPDATE projects
            SET title = %s,
                description = %s,
                technologies = %s,
                image = %s,
                github_url = %s,
                demo_url = %s,
                category = %s
            WHERE id = %s
            """,
            (
                title,
                description,
                technologies,
                image_path,
                github_url,
                demo_url,
                category,
                project_id,
            ),
        )
        flash(f'Project "{title}" updated.', "success")
    except Exception as error:
        print("EDIT PROJECT ERROR:", error)
        flash("Could not update project.", "error")

    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/projects/delete/<int:project_id>", methods=["POST"])
@admin_required
def delete_project(project_id):
    try:
        execute_query("DELETE FROM projects WHERE id = %s", (project_id,))
        flash("Project removed.", "success")
    except Exception as error:
        print("DELETE PROJECT ERROR:", error)
        flash("Could not delete project.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/skills/add", methods=["POST"])
@admin_required
def add_skill():
    name, category, proficiency = _parse_skill_form()

    if not name:
        flash("Skill name is required.", "error")
        return redirect(url_for("admin.dashboard"))

    try:
        execute_query(
            "INSERT INTO skills (name, category, proficiency) VALUES (%s, %s, %s)",
            (name, category, proficiency),
        )
        flash(f'Skill "{name}" added.', "success")
    except Exception as error:
        print("ADD SKILL ERROR:", error)
        flash("Could not add skill.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/skills/edit/<int:skill_id>", methods=["POST"])
@admin_required
def edit_skill(skill_id):
    name, category, proficiency = _parse_skill_form()

    if not name:
        flash("Skill name is required.", "error")
        return redirect(url_for("admin.dashboard"))

    try:
        execute_query(
            "UPDATE skills SET name = %s, category = %s, proficiency = %s WHERE id = %s",
            (name, category, proficiency, skill_id),
        )
        flash(f'Skill "{name}" updated.', "success")
    except Exception as error:
        print("EDIT SKILL ERROR:", error)
        flash("Could not update skill.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/skills/delete/<int:skill_id>", methods=["POST"])
@admin_required
def delete_skill(skill_id):
    try:
        execute_query("DELETE FROM skills WHERE id = %s", (skill_id,))
        flash("Skill removed.", "success")
    except Exception as error:
        print("DELETE SKILL ERROR:", error)
        flash("Could not delete skill.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/achievements/add", methods=["POST"])
@admin_required
def add_achievement():
    title, description, cert_path, date_earned = _parse_achievement_form()

    if not title:
        flash("Achievement title is required.", "error")
        return redirect(url_for("admin.dashboard"))

    try:
        execute_query(
            """
            INSERT INTO achievements (title, description, certificate_image, date_earned)
            VALUES (%s, %s, %s, %s)
            """,
            (title, description, cert_path, date_earned),
        )
        flash(f'Achievement "{title}" added.', "success")
    except Exception as error:
        print("ADD ACHIEVEMENT ERROR:", error)
        flash("Could not add achievement.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/achievements/edit/<int:achievement_id>", methods=["POST"])
@admin_required
def edit_achievement(achievement_id):
    title, description, cert_path, date_earned = _parse_achievement_form()

    if not title:
        flash("Achievement title is required.", "error")
        return redirect(url_for("admin.dashboard"))

    try:
        execute_query(
            """
            UPDATE achievements
            SET title = %s,
                description = %s,
                certificate_image = %s,
                date_earned = %s
            WHERE id = %s
            """,
            (title, description, cert_path, date_earned, achievement_id),
        )
        flash(f'Achievement "{title}" updated.', "success")
    except Exception as error:
        print("EDIT ACHIEVEMENT ERROR:", error)
        flash("Could not update achievement.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/achievements/delete/<int:achievement_id>", methods=["POST"])
@admin_required
def delete_achievement(achievement_id):
    try:
        execute_query("DELETE FROM achievements WHERE id = %s", (achievement_id,))
        flash("Achievement removed.", "success")
    except Exception as error:
        print("DELETE ACHIEVEMENT ERROR:", error)
        flash("Could not delete achievement.", "error")
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/messages/delete/<int:message_id>", methods=["POST"])
@admin_required
def delete_message(message_id):
    try:
        execute_query("DELETE FROM contact_messages WHERE id = %s", (message_id,))
        flash("Message deleted.", "success")
    except Exception as error:
        print("DELETE MESSAGE ERROR:", error)
        flash("Could not delete message.", "error")
    return redirect(url_for("admin.dashboard"))
