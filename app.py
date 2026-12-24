from flask import Flask, render_template
from config import Config
from routes import register_blueprints


def create_app():
    """Application factory for the 2D Portfolio Flask application."""
    app = Flask(__name__)
    app.config.from_object(Config)

    @app.context_processor
    def inject_site_config():
        return {
            "site_owner": app.config["SITE_OWNER"],
            "site_title": app.config["SITE_TITLE"],
            "site_role": app.config["SITE_ROLE"],
            "site_location": app.config["SITE_LOCATION"],
            "site_email": app.config["SITE_EMAIL"],
            "site_phone": app.config["SITE_PHONE"],
            "github_url": app.config["GITHUB_URL"],
            "linkedin_url": app.config["LINKEDIN_URL"],
            "instagram_url": app.config["INSTAGRAM_URL"],
        }

    register_blueprints(app)

    @app.errorhandler(404)
    def page_not_found(_error):
        return (
            render_template(
                "404.html",
            ),
            404,
        )

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=False)
