document.addEventListener("DOMContentLoaded", () => {
    const seccionCrear = document.getElementById("seccionCrearDenuncia");
    const seccionSeguimiento = document.getElementById("seccionSeguimiento");
    const formDenuncia = document.getElementById("formDenuncia");
    const mensajeCodigo = document.getElementById("mensajeCodigo");

    // Modales
    const codigoModal = new bootstrap.Modal(document.getElementById("codigoModal"));
    const ticketModal = new bootstrap.Modal(document.getElementById("ticketModal"));
    const codigoTicketElement = document.getElementById("codigoTicket");

    // Mostrar sección Crear
    document.getElementById("btnCrearDenuncia").addEventListener("click", () => {
        seccionCrear.classList.remove("d-none");
        seccionSeguimiento.classList.add("d-none");
        seccionCrear.scrollIntoView({ behavior: "smooth" });
    });

    // Mostrar sección Seguimiento
    document.getElementById("btnSeguimiento").addEventListener("click", () => {
        seccionSeguimiento.classList.remove("d-none");
        seccionCrear.classList.add("d-none");
        seccionSeguimiento.scrollIntoView({ behavior: "smooth" });
    });

    // Enviar código de verificación al backend
    document.getElementById("enviarCodigo").addEventListener("click", async () => {
        const nombre = document.getElementById("nombreCiudadano").value.trim();
        const id = document.getElementById("identificacion").value.trim();
        const correo = document.getElementById("correoElectronico").value.trim();
        const botonEnviar = document.getElementById("enviarCodigo");

        if (!nombre || !id || !correo) {
            alert("Debe completar los campos de Nombre, Identificación y Correo.");
            return;
        }

        // Deshabilitar botón para evitar múltiples envíos
        botonEnviar.disabled = true;
        botonEnviar.textContent = "Enviando...";

        try {
            const response = await fetch("http://127.0.0.1:8080/api/verification/send-code", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: correo })
            });

            if (response.ok) {
                // Mostrar modal de confirmación
                codigoModal.show();
            } else {
                alert("Hubo un error al enviar el código. Por favor, intente de nuevo.");
            }
        } catch (error) {
            console.error("Error de red:", error);
            alert("No se pudo conectar con el servidor. Revise su conexión o contacte al administrador.");
        } finally {
            // Volver a habilitar el botón
            botonEnviar.disabled = false;
            botonEnviar.textContent = "Enviar Código";
        }
    });

    // Verificar el código ingresado por el usuario contra el backend
    document.getElementById("verificarCodigo").addEventListener("click", async () => {
        const correo = document.getElementById("correoElectronico").value.trim();
        const codigo = document.getElementById("codigoVerificacion").value.trim();
        const botonVerificar = document.getElementById("verificarCodigo");

        if (!codigo) {
            alert("Por favor, ingrese el código de verificación.");
            return;
        }

        botonVerificar.disabled = true;
        botonVerificar.textContent = "Verificando...";
        mensajeCodigo.classList.add("d-none");

        try {
            const response = await fetch("http://127.0.0.1:8080/api/verification/verify-code", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: correo, code: codigo })
            });

            if (response.ok) {
                // Si el código es correcto, muestra el formulario de denuncia
                formDenuncia.classList.remove("d-none");
                mensajeCodigo.classList.add("d-none");
                // Opcional: Ocultar el formulario de verificación
                document.getElementById("verificacionForm").classList.add("d-none");
            } else {
                // Si el código es incorrecto, muestra el mensaje de error
                mensajeCodigo.classList.remove("d-none");
            }
        } catch (error) {
            console.error("Error de red:", error);
            alert("No se pudo conectar con el servidor para verificar el código.");
        } finally {
            botonVerificar.disabled = false;
            botonVerificar.textContent = "Verificar";
        }
    });

    // Formatear ID
    const inputId = document.getElementById("identificacion");
    inputId.addEventListener("input", () => {
        let value = inputId.value.replace(/\D/g, "").slice(0, 10);
        let formatted = "";
        if (value.length > 0) formatted += value.substring(0, 2);
        if (value.length >= 3) formatted += "-" + value.substring(2, 6);
        if (value.length >= 7) formatted += "-" + value.substring(6, 10);
        inputId.value = formatted;
    });

    // -- Eliminado listener submit que bloqueaba envío real --
    // Ahora el envío se maneja con la función guardarQueja en otro archivo

    // Login de funcionarios (solo redirección)
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const rol = document.getElementById("rol").value;
            if (rol === "plataformista") {
                window.location.href = "plataformista.html";
            } else if (rol === "departamento") {
                window.location.href = "departamento.html";
            } else if (rol === "admin") {
                window.location.href = "admin.html";
            } else {
                alert("Seleccione un rol válido.");
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        const cancelarBtn = document.querySelector("#denunciaForm button[type='reset']");
        if (cancelarBtn) {
            cancelarBtn.addEventListener("click", () => {
                // Reiniciar todo como si se recargara
                document.getElementById("seccionCrearDenuncia").classList.add("d-none");
                document.getElementById("formDenuncia").classList.add("d-none");
                document.getElementById("verificacionForm").reset();
                document.getElementById("denunciaForm").reset();
                document.getElementById("mensajeCodigo").classList.add("d-none");
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }
    });

});
