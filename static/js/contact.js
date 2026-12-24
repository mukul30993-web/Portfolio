document.addEventListener("DOMContentLoaded", () => {
    initContactForm();
    initCopyButtons();
});

function initContactForm() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("contact-feedback");
    const submitBtn = document.getElementById("contact-submit");

    if (!form || !feedback || !submitBtn) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(form);
        const payload = {
            name: (formData.get("name") || "").toString().trim(),
            email: (formData.get("email") || "").toString().trim(),
            message: (formData.get("message") || "").toString().trim(),
        };

        feedback.className = "form-feedback";
        feedback.textContent = "Sending message...";
        submitBtn.disabled = true;

        try {
            const response = await fetch(form.getAttribute("action") || "/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                feedback.classList.add("is-success");
                feedback.textContent = result.message || "Message sent successfully!";
                form.reset();
            } else {
                feedback.classList.add("is-error");
                feedback.textContent = result.error || "Please check your details and try again.";
            }
        } catch (_error) {
            feedback.classList.add("is-error");
            feedback.textContent = "Network error while sending message. Please try again.";
        } finally {
            submitBtn.disabled = false;
        }
    });
}

function initCopyButtons() {
    document.querySelectorAll(".copy-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const value = btn.dataset.copy;
            if (!value || !navigator.clipboard) return;
            try {
                await navigator.clipboard.writeText(value);
                const original = btn.textContent;
                btn.textContent = "Copied!";
                setTimeout(() => {
                    btn.textContent = original;
                }, 1500);
            } catch (_err) {
                // Ignore clipboard denial
            }
        });
    });
}
