
/************************************************************
 * FERIA CIENTÍFICA 2027
 * ARCHIVO: frontend/js/main.js
 ************************************************************/

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = document.getElementById("menuToggle");
    const mainNavigation = document.getElementById("mainNavigation");

    // Menú adaptable a dispositivos móviles
    if (menuToggle && mainNavigation) {

        const closeMenu = () => {
            mainNavigation.classList.remove("open");
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Abrir menú");
        };

        const toggleMenu = () => {
            const isOpen = mainNavigation.classList.toggle("open");

            menuToggle.classList.toggle("active", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Cerrar menú" : "Abrir menú"
            );
        };

        menuToggle.addEventListener("click", toggleMenu);

        // Cerrar al seleccionar un enlace
        mainNavigation.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        // Cerrar con Escape
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        // Cerrar si se cambia a una pantalla grande
        window.addEventListener("resize", () => {
            if (window.innerWidth > 900) {
                closeMenu();
            }
        });

        // Cerrar al hacer clic fuera del menú
        document.addEventListener("click", event => {
            const clickedInsideMenu = mainNavigation.contains(event.target);
            const clickedToggle = menuToggle.contains(event.target);

            if (!clickedInsideMenu && !clickedToggle) {
                closeMenu();
            }
        });
    }

    // Resaltar el enlace de la sección actual
    const sections = document.querySelectorAll("main section[id]");
    const navigationLinks = document.querySelectorAll(
        '.main-navigation a[href^="#"]'
    );

    if ("IntersectionObserver" in window && sections.length > 0) {

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                navigationLinks.forEach(link => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === `#${entry.target.id}`
                    );
                });

            });

        }, {
            rootMargin: "-30% 0px -60% 0px"
        });

        sections.forEach(section => observer.observe(section));
    }

    // Formularios que todavía esperan conexión con el backend
    document.querySelectorAll("[data-pending-backend]").forEach(form => {

        form.addEventListener("submit", event => {

            event.preventDefault();

            if (!form.reportValidity()) return;

            const status = form.querySelector("[data-form-status]");

            if (status) {
                status.textContent =
                    "La plataforma todavía no está conectada al servidor. " +
                    "Tus datos no han sido enviados ni guardados.";
                status.hidden = false;
                status.setAttribute("role", "status");
            }

        });

    });

});
