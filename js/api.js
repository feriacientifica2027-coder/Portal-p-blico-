
"use strict";

/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * ARCHIVO: js/api.js
 * VERSIÓN: 2.0.0
 *
 * API CENTRAL DEL FRONTEND
 *
 * RESPONSABILIDADES:
 * 1. Comunicación con Google Apps Script.
 * 2. Envío de acciones y parámetros.
 * 3. Interpretación de respuestas JSON.
 * 4. Manejo centralizado de errores.
 * 5. Administración de sesiones locales.
 * 6. Verificación de sesiones.
 * 7. Cierre de sesiones.
 *
 * IMPORTANTE:
 * - Conserva el endpoint existente.
 * - Conserva el CLIENT_ID existente.
 * - Conserva las claves de almacenamiento existentes.
 * - No concede permisos desde el frontend.
 * - La autorización real corresponde al backend.
 *
 * ZONA HORARIA INSTITUCIONAL:
 * America/Panama
 ***************************************************************/


/* ============================================================
   1. CONFIGURACIÓN CENTRAL
============================================================ */

const FERIA_API_CONFIG = Object.freeze({

    TIMEOUT: 60000,

    VERSION: "2.0.0",

    TIMEZONE: "America/Panama",

    SUCCESS_FIELD: "correcto",

    MESSAGE_FIELD: "mensaje",

    DATA_FIELD: "datos"

});


/* ============================================================
   2. OBJETO PRINCIPAL
============================================================ */

window.FERIA_API = Object.freeze({

    URL:
        "https://script.google.com/macros/s/AKfycbwY62hzFX1HKWGpFfxFEuu_Dpfn82L_pv-T_PiYiUyE3HF1x5zyMLxyjjtHInu4rFG3/exec",

    CLIENT_ID:
        "194740838209-43r48lqdu94vakfn6c0dt353qp2503s1.apps.googleusercontent.com",

    VERSION: FERIA_API_CONFIG.VERSION,

    TIMEZONE: FERIA_API_CONFIG.TIMEZONE,


    /* ========================================================
       3. ALMACENAMIENTO DE SESIONES
    ======================================================== */

    STORAGE: Object.freeze({

        ADMIN_TOKEN: "FERIA_ADMIN_SESSION",

        ADMIN_USER: "FERIA_ADMIN_USER",

        EVALUATOR_TOKEN: "FERIA_EVALUATOR_SESSION",

        EVALUATOR_USER: "FERIA_EVALUATOR_USER"

    }),


    /* ========================================================
       4. VALIDAR TIPO DE SESIÓN
    ======================================================== */

    validarTipoSesion(tipo) {

        if (tipo !== "admin" && tipo !== "evaluator") {

            throw new Error(
                "El tipo de sesión especificado no es válido."
            );

        }

        return tipo;

    },


    /* ========================================================
       5. OBTENER CLAVES DE ALMACENAMIENTO
    ======================================================== */

    obtenerClavesSesion(tipo) {

        this.validarTipoSesion(tipo);

        if (tipo === "admin") {

            return {

                token: this.STORAGE.ADMIN_TOKEN,

                usuario: this.STORAGE.ADMIN_USER

            };

        }

        return {

            token: this.STORAGE.EVALUATOR_TOKEN,

            usuario: this.STORAGE.EVALUATOR_USER

        };

    },


    /* ========================================================
       6. COMPROBAR DISPONIBILIDAD DEL NAVEGADOR
    ======================================================== */

    obtenerAlmacenamiento() {

        try {

            if (!window.sessionStorage) {

                throw new Error(
                    "El almacenamiento de sesión no está disponible."
                );

            }

            return window.sessionStorage;

        } catch (error) {

            throw new Error(
                "No fue posible acceder al almacenamiento de sesión."
            );

        }

    },


    /* ========================================================
       7. COMUNICACIÓN CENTRAL CON APPS SCRIPT
    ======================================================== */

    async ejecutar(accion, parametros = {}) {

        /* Validar acción */

        if (
            typeof accion !== "string" ||
            accion.trim() === ""
        ) {

            throw new Error(
                "No se especificó una acción válida del servidor."
            );

        }


        /* Validar parámetros */

        if (
            parametros === null ||
            typeof parametros !== "object" ||
            Array.isArray(parametros)
        ) {

            throw new Error(
                "Los parámetros enviados al servidor no son válidos."
            );

        }


        /* Preparar solicitud */

        const cuerpo = {

            ...parametros,

            accion: accion.trim()

        };


        /* Preparar controlador de tiempo */

        let controlador = null;

        let temporizador = null;

        if ("AbortController" in window) {

            controlador = new AbortController();

            temporizador = window.setTimeout(
                () => controlador.abort(),
                FERIA_API_CONFIG.TIMEOUT
            );

        }


        try {

            const opciones = {

                method: "POST",

                headers: {

                    "Content-Type":
                        "text/plain;charset=utf-8"

                },

                body: JSON.stringify(cuerpo),

                credentials: "omit",

                cache: "no-store",

                redirect: "follow"

            };


            if (controlador) {

                opciones.signal = controlador.signal;

            }


            /* Ejecutar solicitud */

            const respuesta = await fetch(
                this.URL,
                opciones
            );


            /* Validar estado HTTP */

            if (!respuesta.ok) {

                throw new Error(
                    "Error de comunicación con el servidor. " +
                    "Código HTTP: " +
                    respuesta.status
                );

            }


            /* Leer respuesta */

            const texto = await respuesta.text();

            if (!texto || texto.trim() === "") {

                throw new Error(
                    "El servidor devolvió una respuesta vacía."
                );

            }


            /* Interpretar JSON */

            let resultado;

            try {

                resultado = JSON.parse(texto);

            } catch (error) {

                throw new Error(
                    "El servidor no devolvió una respuesta JSON válida."
                );

            }


            /* Validar estructura */

            if (
                resultado === null ||
                typeof resultado !== "object" ||
                Array.isArray(resultado)
            ) {

                throw new Error(
                    "La respuesta del servidor tiene un formato incorrecto."
                );

            }


            /* Validar resultado de operación */

            if (
                resultado[FERIA_API_CONFIG.SUCCESS_FIELD] !== true
            ) {

                const mensaje =
                    resultado[FERIA_API_CONFIG.MESSAGE_FIELD] ||
                    "La operación no pudo completarse.";

                throw new Error(String(mensaje));

            }


            return resultado;


        } catch (error) {

            /* Tiempo de espera agotado */

            if (
                error &&
                error.name === "AbortError"
            ) {

                throw new Error(
                    "La solicitud tardó demasiado. " +
                    "Comprueba tu conexión e inténtalo nuevamente."
                );

            }


            /* Error de comunicación */

            if (
                error instanceof TypeError
            ) {

                throw new Error(
                    "No fue posible comunicarse con el servidor. " +
                    "Comprueba tu conexión a internet o la disponibilidad " +
                    "del servicio."
                );

            }


            /* Mantener errores comprensibles */

            throw error;


        } finally {

            if (temporizador !== null) {

                window.clearTimeout(temporizador);

            }

        }

    },


    /* ========================================================
       8. OBTENER DATOS DE UNA RESPUESTA
    ======================================================== */

    obtenerDatos(resultado) {

        if (
            !resultado ||
            typeof resultado !== "object"
        ) {

            return {};

        }


        if (
            resultado.datos !== undefined &&
            resultado.datos !== null
        ) {

            return resultado.datos;

        }


        return {};

    },


    /* ========================================================
       9. OBTENER MENSAJE DE UNA RESPUESTA
    ======================================================== */

    obtenerMensaje(resultado, mensajeAlternativo = "") {

        if (
            resultado &&
            typeof resultado.mensaje === "string" &&
            resultado.mensaje.trim() !== ""
        ) {

            return resultado.mensaje;

        }


        return mensajeAlternativo;

    },


    /* ========================================================
       10. GUARDAR SESIÓN LOCAL
    ======================================================== */

    guardarSesion(tipo, token, usuario = {}) {

        this.validarTipoSesion(tipo);


        if (
            typeof token !== "string" ||
            token.trim() === ""
        ) {

            throw new Error(
                "No se puede guardar una sesión sin un token válido."
            );

        }


        if (
            usuario === null ||
            typeof usuario !== "object" ||
            Array.isArray(usuario)
        ) {

            throw new Error(
                "Los datos del usuario no tienen un formato válido."
            );

        }


        const claves = this.obtenerClavesSesion(tipo);

        const almacenamiento = this.obtenerAlmacenamiento();


        try {

            almacenamiento.setItem(
                claves.token,
                token.trim()
            );


            almacenamiento.setItem(
                claves.usuario,
                JSON.stringify(usuario)
            );


        } catch (error) {

            almacenamiento.removeItem(claves.token);

            almacenamiento.removeItem(claves.usuario);

            throw new Error(
                "No fue posible guardar la sesión en este navegador."
            );

        }


        return true;

    },


    /* ========================================================
       11. OBTENER TOKEN DE SESIÓN
    ======================================================== */

    obtenerToken(tipo) {

        this.validarTipoSesion(tipo);

        const claves = this.obtenerClavesSesion(tipo);

        const almacenamiento = this.obtenerAlmacenamiento();


        try {

            return (
                almacenamiento.getItem(claves.token) || ""
            );

        } catch (error) {

            return "";

        }

    },


    /* ========================================================
       12. OBTENER USUARIO DE SESIÓN
    ======================================================== */

    obtenerUsuario(tipo) {

        this.validarTipoSesion(tipo);

        const claves = this.obtenerClavesSesion(tipo);

        const almacenamiento = this.obtenerAlmacenamiento();


        try {

            const contenido = almacenamiento.getItem(
                claves.usuario
            );


            if (!contenido) {

                return {};

            }


            const usuario = JSON.parse(contenido);


            if (
                usuario === null ||
                typeof usuario !== "object" ||
                Array.isArray(usuario)
            ) {

                return {};

            }


            return usuario;


        } catch (error) {

            return {};

        }

    },


    /* ========================================================
       13. COMPROBAR SI EXISTE SESIÓN LOCAL
    ======================================================== */

    tieneSesion(tipo) {

        try {

            return this.obtenerToken(tipo) !== "";

        } catch (error) {

            return false;

        }

    },


    /* ========================================================
       14. CERRAR SESIÓN LOCAL
    ======================================================== */

    cerrarSesionLocal(tipo) {

        this.validarTipoSesion(tipo);

        const claves = this.obtenerClavesSesion(tipo);

        const almacenamiento = this.obtenerAlmacenamiento();


        almacenamiento.removeItem(claves.token);

        almacenamiento.removeItem(claves.usuario);


        return true;

    },


    /* ========================================================
       15. CERRAR TODAS LAS SESIONES LOCALES
    ======================================================== */

    cerrarTodasLasSesionesLocales() {

        this.cerrarSesionLocal("admin");

        this.cerrarSesionLocal("evaluator");

        return true;

    },


    /* ========================================================
       16. VERIFICAR SESIÓN EN EL SERVIDOR
    ======================================================== */

    async verificarSesion(tipo) {

        this.validarTipoSesion(tipo);


        const token = this.obtenerToken(tipo);


        if (!token) {

            return false;

        }


        try {

            await this.ejecutar(
                "verificarSesion",
                {

                    tokenSesion: token

                }
            );


            return true;


        } catch (error) {

            this.cerrarSesionLocal(tipo);

            return false;

        }

    },


    /* ========================================================
       17. OBTENER PERFIL DE SESIÓN
    ======================================================== */

    async obtenerSesionVerificada(tipo) {

        this.validarTipoSesion(tipo);


        const token = this.obtenerToken(tipo);


        if (!token) {

            return {

                autenticado: false,

                usuario: {},

                tipo

            };

        }


        const valido = await this.verificarSesion(tipo);


        if (!valido) {

            return {

                autenticado: false,

                usuario: {},

                tipo

            };

        }


        return {

            autenticado: true,

            usuario: this.obtenerUsuario(tipo),

            tipo

        };

    },


    /* ========================================================
       18. EXIGIR SESIÓN ADMINISTRATIVA
    ======================================================== */

    async exigirSesionAdmin() {

        const sesion = await this.obtenerSesionVerificada(
            "admin"
        );


        if (!sesion.autenticado) {

            throw new Error(
                "Tu sesión administrativa no está activa. " +
                "Debes iniciar sesión nuevamente."
            );

        }


        return sesion;

    },


    /* ========================================================
       19. EXIGIR SESIÓN DE EVALUADOR
    ======================================================== */

    async exigirSesionEvaluador() {

        const sesion = await this.obtenerSesionVerificada(
            "evaluator"
        );


        if (!sesion.autenticado) {

            throw new Error(
                "Tu sesión de evaluador no está activa. " +
                "Debes iniciar sesión nuevamente."
            );

        }


        return sesion;

    },


    /* ========================================================
       20. FORMATEAR ERRORES
    ======================================================== */

    obtenerError(error, mensajeAlternativo = "Ocurrió un error.") {

        if (
            error &&
            typeof error.message === "string" &&
            error.message.trim() !== ""
        ) {

            return error.message;

        }


        if (
            typeof error === "string" &&
            error.trim() !== ""
        ) {

            return error;

        }


        return mensajeAlternativo;

    },


    /* ========================================================
       21. COMPROBAR DISPONIBILIDAD DEL SERVIDOR
    ======================================================== */

    async comprobarConexion() {

        try {

            const resultado = await this.ejecutar(
                "verificarConexion",
                {}
            );


            return {

                disponible: true,

                respuesta: resultado

            };


        } catch (error) {

            return {

                disponible: false,

                mensaje: this.obtenerError(error)

            };

        }

    }

});


/***************************************************************
 * FIN DE FERIA_API
 *
 * IMPORTANTE PARA EL DESARROLLO DEL BACKEND:
 *
 * El backend deberá implementar y validar:
 *
 * - verificarSesion
 * - verificarConexion
 * - Las acciones públicas de consulta e inscripción.
 * - Las acciones administrativas.
 * - Las acciones de evaluación.
 * - Las operaciones de documentos.
 *
 * Cada acción protegida debe validar el token y los permisos
 * directamente en Google Apps Script.
 *
 * El almacenamiento local del navegador NO representa
 * autorización ni sustituye la validación del servidor.
 ***************************************************************/
