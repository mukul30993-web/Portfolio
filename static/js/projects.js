document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("projects-grid");
    const emptyState = document.getElementById("projects-empty");
    const filterContainer = document.getElementById("category-filters");
    const searchInput = document.getElementById("project-search");

    if (!grid || !filterContainer || !searchInput) return;

    let activeCategory =
        filterContainer.querySelector(".filter-pill.active")?.dataset.category || "All";
    let debounceTimer = null;

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text || "";
        return div.innerHTML;
    }

    function renderProjects(projects) {
        if (!projects.length) {
            grid.innerHTML = "";
            if (emptyState) emptyState.style.display = "block";
            return;
        }

        if (emptyState) emptyState.style.display = "none";
        grid.innerHTML = projects
            .map((project) => {
                const techPills = (project.technologies || "")
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((t) => `<span>${escapeHtml(t)}</span>`)
                    .join("");

                const imgSrc = project.image ? `/static/${encodeURI(project.image)}` : "";
                const fallbackStyle = imgSrc ? 'style="display:none;"' : "";
                const imageMarkup = imgSrc
                    ? `<img src="${imgSrc}" alt="${escapeHtml(project.title)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`
                    : "";

                const githubBtn = project.github_url
                    ? `<a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                        </svg>
                        <span>GitHub</span>
                    </a>`
                    : "";
                const demoBtn = project.demo_url
                    ? `<a href="${escapeHtml(project.demo_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">
                        <span>Live Demo</span>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </a>`
                    : "";

                return `
                    <article class="card-2d project-card">
                        <div class="project-media">
                            ${imageMarkup}
                            <div class="project-media-fallback" ${fallbackStyle}>
                                <svg width="42" height="42" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <rect x="2" y="3" width="20" height="18" stroke="#ff3b47" stroke-width="1.6"/>
                                    <path d="M2 8H22" stroke="#ff7b1a" stroke-width="1.6"/>
                                    <path d="M7 12L10 14.5L7 17M12 17H16" stroke="#fdf4f2" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                                <span class="mono-tag">${escapeHtml(project.category || "WEB APP")}</span>
                            </div>
                            <span class="project-category-pill">${escapeHtml(project.category || "Development")}</span>
                        </div>
                        <div class="project-body">
                            <h3>${escapeHtml(project.title)}</h3>
                            <p>${escapeHtml(project.description)}</p>
                            ${techPills ? `<div class="tech-tags">${techPills}</div>` : ""}
                        </div>
                        <div class="project-footer">
                            ${githubBtn}
                            ${demoBtn}
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    async function fetchAndRender() {
        const params = new URLSearchParams({
            category: activeCategory,
            q: searchInput.value.trim(),
        });

        try {
            const response = await fetch(`/api/projects?${params.toString()}`);
            const data = await response.json();
            if (data.success) {
                renderProjects(data.projects);
            }
        } catch (error) {
            console.error("Failed to filter projects:", error);
        }
    }

    filterContainer.addEventListener("click", (event) => {
        const pill = event.target.closest(".filter-pill");
        if (!pill) return;

        filterContainer.querySelectorAll(".filter-pill").forEach((btn) => {
            btn.classList.remove("active");
        });
        pill.classList.add("active");
        activeCategory = pill.dataset.category || "All";
        fetchAndRender();
    });

    searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(fetchAndRender, 220);
    });
});
