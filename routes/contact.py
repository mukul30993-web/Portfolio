import re
from flask import Blueprint, flash, jsonify, redirect, render_template, request, url_for
from database import execute_query

contact_bp = Blueprint("contact", __name__)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_contact_payload(name, email, message):
    """Validate contact form fields and return an error message or None."""
    if not name or len(name) < 2:
        return "Please enter your name (at least 2 characters)."
    if not email or not EMAIL_REGEX.match(email):
        return "Please enter a valid email address."
    if not message or len(message) < 10:
        return "Please enter a message of at least 10 characters."
    return None


@contact_bp.route("/contact", methods=["GET", "POST"])
def contact_page():
    if request.method == "GET":
        return render_template("contact.html")

    is_json = request.is_json or request.headers.get("X-Requested-With") == "XMLHttpRequest"
    payload = request.get_json(silent=True) if request.is_json else request.form

    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    message = (payload.get("message") or "").strip()

    error_msg = validate_contact_payload(name, email, message)
    if error_msg:
        if is_json:
            return jsonify({"success": False, "error": error_msg}), 400
        flash(error_msg, "error")
        return redirect(url_for("contact.contact_page"))

    try:
        execute_query(
            "INSERT INTO contact_messages (name, email, message) VALUES (%s, %s, %s)",
            (name, email, message),
        )
    except Exception as error:
        print("CONTACT DB ERROR:", error)
        msg = "Could not save your message right now. Please try again later."
        if is_json:
            return jsonify({"success": False, "error": msg}), 500
        flash(msg, "error")
        return redirect(url_for("contact.contact_page"))

    success_msg = "Thanks for reaching out! Your message has been received."
    if is_json:
        return jsonify({"success": True, "message": success_msg}), 201
    flash(success_msg, "success")
    return redirect(url_for("contact.contact_page"))
