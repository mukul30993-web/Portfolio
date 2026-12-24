from routes.main import main_bp
from routes.projects import projects_bp
from routes.contact import contact_bp
from routes.admin import admin_bp


def register_blueprints(app):
    """Register all application blueprints."""
    app.register_blueprint(main_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(contact_bp)
    app.register_blueprint(admin_bp)
