/* CanaHost 2.0 — Navigation, FAQ Accordion & Formspree Handler */
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    // 1. Mobile Navigation Drawer
    const burger = document.getElementById("burgerBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (burger && drawer) {
      burger.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");
        burger.setAttribute("aria-expanded", String(isOpen));
      });
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("open");
          burger.setAttribute("aria-expanded", "false");
        });
      });
    }

    // 2. Accessible FAQ Accordion
    document.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });

    // 3. Bedroom Selector Pills (Preserving V1 f-beds hidden input mapping)
    document.querySelectorAll(".bed-group").forEach((group) => {
      const form = group.closest("form");
      const hiddenInput = form ? form.querySelector('input[name="bedrooms"]') : null;
      group.querySelectorAll(".bed-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          group.querySelectorAll(".bed-btn").forEach((b) => {
            b.classList.remove("active");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-pressed", "true");
          if (hiddenInput) hiddenInput.value = btn.getAttribute("data-val") || "";
        });
      });
    });

    // 4. Formspree Submission Handler (Preserves https://formspree.io/f/mykvykjy & V1 field names)
    document.querySelectorAll("form.canahost-form").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const t = window.CanaHostI18n ? window.CanaHostI18n.t : (k) => k;
        const statusEl = form.querySelector(".form-status");
        const submitBtn = form.querySelector('button[type="submit"]');

        const name = (form.querySelector('[name="name"]')?.value || "").trim();
        const phone = (form.querySelector('[name="phone"]')?.value || "").trim();
        const address = (form.querySelector('[name="address"]')?.value || "").trim();
        const propType = (form.querySelector('[name="property_type"]')?.value || "").trim();
        const bedrooms = (form.querySelector('[name="bedrooms"]')?.value || "").trim();

        if (!name || !phone || !address || !propType || !bedrooms) {
          if (statusEl) {
            statusEl.className = "form-status error";
            statusEl.textContent = t("form.err_required");
          }
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = t("form.submitting");
        }
        if (statusEl) {
          statusEl.className = "form-status";
          statusEl.textContent = "";
        }

        try {
          const formData = new FormData(form);
          formData.set("language", window.CanaHostI18n ? window.CanaHostI18n.getLang() : "en");
          const resp = await fetch(form.getAttribute("action"), {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" }
          });
          if (resp.ok) {
            if (statusEl) {
              statusEl.className = "form-status success";
              statusEl.innerHTML = `<strong>${t("form.success_title")}</strong><br>${t("form.success_body")}`;
            }
            form.reset();
            form.querySelectorAll(".bed-btn").forEach((b) => {
              b.classList.remove("active");
              b.setAttribute("aria-pressed", "false");
            });
            const bedsInput = form.querySelector('[name="bedrooms"]');
            if (bedsInput) bedsInput.value = "";
          } else {
            throw new Error("Non-OK Formspree response");
          }
        } catch (_) {
          if (statusEl) {
            statusEl.className = "form-status error";
            statusEl.textContent = t("form.err_network");
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = t("form.submit");
          }
        }
      });
    });
  });
})();
