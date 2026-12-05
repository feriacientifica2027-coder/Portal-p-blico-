
"use strict";

/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * ARCHIVO: js/main.js
 * VERSIÓN: 2.0.0
 *
 * FUNCIONES:
 * 1. Menú de navegación responsive.
 * 2. Cierre automático del menú.
 * 3. Navegación por teclado.
 * 4. Resaltado de secciones activas.
 *
 * IMPORTANTE:
 * La inscripción se gestiona exclusivamente desde
 * inscripcion.html para evitar envíos duplicados.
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

            menuToggle.setAttribute(
                "aria-expanded",
                String(abierto)
            );

            menuToggle.setAttribute(
                "aria-label",
                abierto ? "Cerrar menú" : "Abrir menú"
            );
        };

        menuToggle.addEventListener("click", toggleMenu);

        /* Cerrar al seleccionar un enlace */

        mainNavigation.querySelectorAll("a").forEach(enlace => {

            enlace.addEventListener("click", closeMenu);

        });

        /* Cerrar con Escape */

        document.addEventListener("keydown", evento => {

            if (evento.key === "Escape") {
                closeMenu();
            }

        });

        /* Cerrar al cambiar a pantalla grande */

        window.addEventListener("resize", () => {

            if (window.innerWidth > 900) {
                closeMenu();
            }

        });

        /* Cerrar al pulsar fuera del menú */

        document.addEventListener("click", evento => {

            const dentroMenu =
                mainNavigation.contains(evento.target);

            const botonMenu =
                menuToggle.contains(evento.target);

            if (!dentroMenu && !botonMenu) {
                closeMenu();
            }

        });

    }


    /* ========================================================
       2. RESALTAR SECCIÓN ACTUAL
    ======================================================== */

    const secciones = document.querySelectorAll(
        "main section[id]"
    );

    const enlacesNavegacion = document.querySelectorAll(
        '.main-navigation a[href^="#"]'
    );

    if (
        "IntersectionObserver" in window &&
        secciones.length > 0 &&
        enlacesNavegacion.length > 0
    ) {

        const observador = new IntersectionObserver(
            entradas => {

                entradas.forEach(entrada => {

                    if (!entrada.isIntersecting) {
                        return;
                    }

                    enlacesNavegacion.forEach(enlace => {

                        const coincide =
                            enlace.getAttribute("href") ===
                            "#" + entrada.target.id;

                        enlace.classList.toggle(
                            "active",
                            coincide
                        );

                    });

                });

            },
            {
                rootMargin: "-30% 0px -60% 0px"
            }
        );

        secciones.forEach(seccion => {

            observador.observe(seccion);

        });

    }


    /* ========================================================
       3. SEGURIDAD DE NAVEGACIÓN
    ======================================================== */

    /*
     * Este archivo no autentica usuarios.
     * No concede permisos administrativos.
     * No valida sesiones.
     *
     * La autenticación y autorización corresponden
     * a js/api.js y al backend de Google Apps Script.
     */


    /* ========================================================
       4. INSCRIPCIONES
    ======================================================== */

    /*
     * No agregar aquí un segundo listener para
     * registrationForm.
     *
     * inscripcion.html ya contiene:
     * - Validación de los campos.
     * - Lectura del QR de la cédula.
     * - Registro del líder.
     * - Registro de integrantes.
     * - Carga fragmentada del anteproyecto PDF.
     * - Declaración obligatoria.
     * - Envío al backend.
     *
     * Mantener un único controlador evita duplicaciones.
     */


    /* ========================================================
       5. FINALIZACIÓN
    ======================================================== */

    document.documentElement.classList.add(
        "js-loaded"
    );

});
