"use strict";

/***************************************************************
 * FERIA CIENTÍFICA 2027
 * API CENTRAL DEL FRONTEND
 * Backend: Apps Script 4.0.0
 ***************************************************************/

window.FERIA_API = Object.freeze({

    URL: "https://script.google.com/macros/s/AKfycbwY62hzFX1HKWGpFfxFEuu_Dpfn82L_pv-T_PiYiUyE3HF1x5zyMLxyjjtHInu4rFG3/exec",

    CLIENT_ID: "194740838209-43r48lqdu94vakfn6c0dt353qp2503s1.apps.googleusercontent.com",

    STORAGE: {
        ADMIN_TOKEN: "FERIA_ADMIN_SESSION",
        ADMIN_USER: "FERIA_ADMIN_USER",
        EVALUATOR_TOKEN: "FERIA_EVALUATOR_SESSION",
        EVALUATOR_USER: "FERIA_EVALUATOR_USER"
    },

    async ejecutar(accion, parametros = {}) {

        if (!accion) {
            throw new Error("No se especificó la acción del servidor.");
        }

        const respuesta = await fetch(this.URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                accion,
                ...parametros
            })
        });

        if (!respuesta.ok) {
            throw new Error(
                "Error de comunicación con el servidor: HTTP " +
                respuesta.status
            );
        }

        let resultado;

        try {
            resultado = await respuesta.json();
        } catch (error) {
            throw new Error(
                "El servidor no devolvió una respuesta JSON válida."
            );
        }

        if (!resultado || resultado.correcto !== true) {
            throw new Error(
                resultado?.mensaje || "La operación no pudo completarse."
            );
        }

        return resultado;
    },

    obtenerDatos(resultado) {
        return resultado && resultado.datos
            ? resultado.datos
            : {};
    },

    guardarSesion(tipo, token, usuario) {

        const esAdmin = tipo === "admin";

        const tokenKey = esAdmin
            ? this.STORAGE.ADMIN_TOKEN
            : this.STORAGE.EVALUATOR_TOKEN;

        const userKey = esAdmin
            ? this.STORAGE.ADMIN_USER
            : this.STORAGE.EVALUATOR_USER;

        sessionStorage.setItem(tokenKey, token);
        sessionStorage.setItem(
            userKey,
            JSON.stringify(usuario || {})
        );
    },

    obtenerToken(tipo) {

        const key = tipo === "admin"
            ? this.STORAGE.ADMIN_TOKEN
            : this.STORAGE.EVALUATOR_TOKEN;

        return sessionStorage.getItem(key) || "";
    },

    obtenerUsuario(tipo) {

        const key = tipo === "admin"
            ? this.STORAGE.ADMIN_USER
            : this.STORAGE.EVALUATOR_USER;

        try {
            return JSON.parse(sessionStorage.getItem(key) || "{}");
        } catch (error) {
            return {};
        }
    },

    cerrarSesionLocal(tipo) {

        const esAdmin = tipo === "admin";

        const tokenKey = esAdmin
            ? this.STORAGE.ADMIN_TOKEN
            : this.STORAGE.EVALUATOR_TOKEN;

        const userKey = esAdmin
            ? this.STORAGE.ADMIN_USER
            : this.STORAGE.EVALUATOR_USER;

        sessionStorage.removeItem(tokenKey);
        sessionStorage.removeItem(userKey);
    },

    async verificarSesion(tipo) {

        const token = this.obtenerToken(tipo);

        if (!token) {
            return false;
        }

        try {
            await this.ejecutar("verificarSesion", {
                tokenSesion: token
            });

            return true;

        } catch (error) {
            this.cerrarSesionLocal(tipo);
            return false;
        }
    }

});
