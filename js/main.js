"use strict";

/***************************************************************
 * FERIA CIENTÍFICA 2027
 * ARCHIVO: js/main.js
 * NAVEGACIÓN Y FUNCIONES DEL PORTAL PÚBLICO
 ***************************************************************/

document.addEventListener("DOMContentLoaded", () => {

    /* ========================================================
       1. MENÚ DE NAVEGACIÓN
    ======================================================== */

    const menuToggle = document.getElementById("menuToggle");
    const mainNavigation = document.getElementById("mainNavigation");

    if (menuToggle && mainNavigation) {

        const closeMenu = () => {
            mainNavigation.classList.remove("open");
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Abrir menú");
        };

        const toggleMenu = () => {
            const abierto = mainNavigation.classList.toggle("open");

            menuToggle.classList.toggle("active", abierto);
            menuToggle.setAttribute("aria-expanded", String(abierto));
            menuToggle.setAttribute(
                "aria-label",
                abierto ? "Cerrar menú" : "Abrir menú"
            );
        };

        menuToggle.addEventListener("click", toggleMenu);

        mainNavigation.querySelectorAll("a").forEach(enlace => {
            enlace.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", evento => {
            if (evento.key === "Escape") {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 900) {
                closeMenu();
            }
        });

        document.addEventListener("click", evento => {
            const dentroMenu = mainNavigation.contains(evento.target);
            const botonMenu = menuToggle.contains(evento.target);

            if (!dentroMenu && !botonMenu) {
                closeMenu();
            }
        });
    }

    /* ========================================================
       2. RESALTAR SECCIÓN ACTUAL
    ======================================================== */

    const secciones = document.querySelectorAll("main section[id]");

    const enlacesNavegacion = document.querySelectorAll(
        '.main-navigation a[href^="#"]'
    );

    if ("IntersectionObserver" in window && secciones.length) {

        const observador = new IntersectionObserver(entradas => {

            entradas.forEach(entrada => {

                if (!entrada.isIntersecting) return;

                enlacesNavegacion.forEach(enlace => {
                    enlace.classList.toggle(
                        "active",
                        enlace.getAttribute("href") ===
                        "#" + entrada.target.id
                    );
                });

            });

        }, {
            rootMargin: "-30% 0px -60% 0px"
        });

        secciones.forEach(seccion => observador.observe(seccion));
    }

    /* ========================================================
       3. INSCRIPCIÓN DE PROYECTOS
    ======================================================== */

    const formulario = document.getElementById("registrationForm");

    if (formulario) {

        formulario.addEventListener("submit", async evento => {

            evento.preventDefault();

            if (!formulario.reportValidity()) return;

            const estado = formulario.querySelector("[data-form-status]");
            const boton = formulario.querySelector(
                'button[type="submit"]'
            );

            const mostrarEstado = (mensaje, tipo) => {

                if (!estado) return;

                estado.hidden = false;
                estado.textContent = mensaje;
                estado.setAttribute("role", "status");

                estado.style.background = tipo === "error"
                    ? "#fdeaea"
                    : tipo === "success"
                        ? "#e8f5ec"
                        : "#fff4dc";

                estado.style.color = tipo === "error"
                    ? "#8a2020"
                    : tipo === "success"
                        ? "#205c35"
                        : "#704f20";
            };

            if (!window.FERIA_API) {
                mostrarEstado(
                    "No se cargó el módulo de conexión. Recarga la página.",
                    "error"
                );
                return;
            }

            const datos = {
                projectTitle: formulario.projectTitle.value.trim(),
                scientificArea: formulario.scientificArea.value,
                academicLevel: formulario.academicLevel.value,
                teamName: formulario.teamName.value.trim(),
                studentCount: Number(formulario.studentCount.value),
                projectSummary: formulario.projectSummary.value.trim(),
                projectObjective: formulario.projectObjective.value.trim(),

                leaderName: "",
                leaderId: "",
                leaderEmail: ""
            };

            try {

                if (boton) {
                    boton.disabled = true;
                    boton.dataset.originalText = boton.textContent;
                    boton.textContent = "Enviando inscripción...";
                }

                mostrarEstado(
                    "Enviando los datos al sistema institucional...",
                    "info"
                );

                const resultado = await FERIA_API.ejecutar(
                    "enviarInscripcion",
                    { datos }
                );

                const respuesta = FERIA_API.obtenerDatos(resultado);

                mostrarEstado(
                    "Inscripción recibida correctamente. Código del proyecto: " +
                    (respuesta.codigo || "Pendiente"),
                    "success"
                );

                formulario.reset();

            } catch (error) {

                mostrarEstado(
                    error.message || "No se pudo enviar la inscripción.",
                    "error"
                );

            } finally {

                if (boton) {
                    boton.disabled = false;
                    boton.textContent = "Continuar inscripción →";
                }
            }

        });
    }

});
