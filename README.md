<<<<<<< HEAD
# Mukul — 2D Developer Portfolio

A clean, 2D architectural & vector-styled developer portfolio built with **Flask**, **MySQL**, **HTML5/CSS3**, and **Vanilla JavaScript**.

## Features

- **2D Professional UI**: Blueprint dot-grid background, flat geometric vector cards, interactive 2D hero canvas, and crisp typography.
- **Dynamic Projects Showcase**: Filter projects by category or keyword (`/projects` and `/api/projects`), backed by MySQL.
- **About, Skills & Achievements**: Dedicated `/about` page and homepage sections displaying proficiency bars and earned credentials.
- **Interactive Contact Form**: Async form submission (`/contact`) with client/server validation persisted in `contact_messages`.
- **Admin Dashboard**: Protected `/admin` portal (`/admin/login`) to add or remove projects, skills, achievements, and contact messages.

## Setup

1. Create the MySQL database using `database/schema.sql`.
2. Configure `.env` with `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and optionally `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SECRET_KEY`.
3. Install dependencies and start the app:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe app.py
```

Default admin credentials if not overridden in `.env`: `admin` / `admin123`.
=======
# Portfolio
A personal developer portfolio showcasing my projects, technical skills, and web development journey. Built using HTML, CSS, JavaScript, and Python, with a focus on clean UI, responsive design, and backend development.
>>>>>>> origin/main
