
async function guardarQueja(event) {
    event.preventDefault();

    const verificacionForm = document.getElementById("verificacionForm");
    const denunciaForm = document.getElementById("denunciaForm");

    // Validar formularios
    if (!verificacionForm.checkValidity()) {
        verificacionForm.classList.add('was-validated');
        return;
    }
    if (!denunciaForm.checkValidity()) {
        denunciaForm.classList.add('was-validated');
        return;
    }

    // --- Datos Ciudadano ---
    const nombreCiudadano = document.getElementById("nombreCiudadano").value.trim();
    const correoElectronico = document.getElementById("correoElectronico").value.trim();
    const identificacion = document.getElementById("identificacion").value.trim();

    if (!nombreCiudadano || !correoElectronico || !identificacion) {
        alert("Todos los campos de ciudadano son obligatorios");
        return;
    }

    const ciudadano = { nombreCiudadano, correoElectronico, identificacion };

    try {
        // Guardar ciudadano
        const respCiudadano = await fetch("http://127.0.0.1:8080/api/ciudadano", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ciudadano)
        });
        if (!respCiudadano.ok) throw new Error("Error guardando ciudadano");
        const ciudadanoGuardado = await respCiudadano.json();

        // --- Datos Denuncia ---
        const direccion = document.getElementById("direccion").value.trim();
        const gis = document.getElementById("gis").value.trim();
        const descripcion = document.getElementById("descripcion").value.trim();
        const anonimato = document.getElementById("anonimato").checked;

        // Categorías
        const categorias = [];
        if (document.getElementById("cat1").checked) categorias.push("Ruido");
        if (document.getElementById("cat2").checked) categorias.push("Contaminación");
        if (document.getElementById("cat3").checked) categorias.push("Animales");

        if (categorias.length === 0) {
            alert("Debe seleccionar al menos una categoría");
            return;
        }

        // Convertir array de categorías a string separado por comas
        const categoriaTexto = categorias.join(", ");

        // Evidencia (solo tomamos el primero como ejemplo)
        const evidenciaInput = document.getElementById("evidencia");
        let evidenciaBase64 = null;
        if (evidenciaInput.files.length > 0) {
            const file = evidenciaInput.files[0];
            evidenciaBase64 = await fileToBase64(file);
        }

        // Fecha y hora actual
        const fechahora = new Date().toISOString();

        const denunciaData = {
            direccion,
            gis,
            descripcion,
            categoria: categoriaTexto,  // <-- Aquí enviamos un string
            anonimato,
            fechahora,
            evidenciaFotografica: evidenciaBase64,
            ciudadano: { idCiudadano: ciudadanoGuardado.idCiudadano }
        };

        // Guardar denuncia
        const respDenuncia = await fetch("http://127.0.0.1:8080/api/denuncia", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(denunciaData)
        });
        if (!respDenuncia.ok) throw new Error("Error guardando denuncia");
        const denunciaGuardada = await respDenuncia.json();

        // --- Datos Ticket ---
        const ticketData = {
            denuncia: { idDenuncia: denunciaGuardada.idDenuncia }
        };

        // Guardar ticket
        const respTicket = await fetch("http://127.0.0.1:8080/api/ticket", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ticketData)
        });
        if (!respTicket.ok) throw new Error("Error guardando ticket");
        const ticketGuardado = await respTicket.json();

        // Mostrar número de rastreo en modal
        document.getElementById("codigoTicket").textContent = ticketGuardado.codigoRastreo;
        const ticketModalElement = document.getElementById("ticketModal");
        const ticketModal = new bootstrap.Modal(ticketModalElement);
        ticketModal.show();

// Esperar a que el usuario cierre el modal para reiniciar la interfaz
        ticketModalElement.addEventListener("hidden.bs.modal", function () {
            // Ocultar secciones
            document.getElementById("seccionCrearDenuncia").classList.add("d-none");
            document.getElementById("formDenuncia").classList.add("d-none");

            // Limpiar formularios
            document.getElementById("verificacionForm").reset();
            document.getElementById("denunciaForm").reset();

            // Ocultar mensaje de código inválido (si está visible)
            const mensajeCodigo = document.getElementById("mensajeCodigo");
            if (mensajeCodigo) mensajeCodigo.classList.add("d-none");

            // Volver al inicio de la página
            window.scrollTo({ top: 0, behavior: "smooth" });
        }, { once: true }); // Ejecuta solo una vez

    } catch (error) {
        console.error(error);
        alert("Ocurrió un error al guardar la denuncia. Revisa la consola.");
    }
}

// Función auxiliar para convertir archivo a Base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]); // Solo Base64
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Asociar evento submit al formulario de denuncia
document.addEventListener("DOMContentLoaded", () => {
    const denunciaForm = document.getElementById("denunciaForm");
    if (denunciaForm) {
        denunciaForm.addEventListener("submit", guardarQueja);
    }
});

async function buscarTicket(event) {
    if (event) event.preventDefault(); // prevenir envío del formulario

    const codigo = document.getElementById("numeroRastreo").value.trim();
    const seccionResultado = document.getElementById("resultadoRastreo");

    if (!codigo) {
        alert("Por favor, ingrese un número de rastreo.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:8080/api/ticket/codigo/${codigo}`);
        if (!response.ok) {
            throw new Error("No se encontró ninguna denuncia con ese número.");
        }

        const data = await response.json();
        const denuncia = data.denuncia;
        const ciudadano = denuncia.ciudadano;



        seccionResultado.classList.remove("d-none");

        document.getElementById("nombreCiudadanoResultado").textContent = ciudadano.nombreCiudadano || "N/A";
        document.getElementById("correoCiudadanoResultado").textContent = ciudadano.correoElectronico || "N/A";
        document.getElementById("idCiudadanoResultado").textContent = ciudadano.identificacion || "N/A";
        document.getElementById("fechaDenunciaResultado").textContent = denuncia.fechahora ? new Date(denuncia.fechahora).toLocaleString() : "N/A";
        document.getElementById("fechaVencimientoResultado").textContent = data.fechaVencimiento || "N/A";
        document.getElementById("direccionDenunciaResultado").textContent = denuncia.direccion || "N/A";
        document.getElementById("descripcionDenunciaResultado").textContent = denuncia.descripcion || "N/A";
        document.getElementById("categoriaDenunciaResultado").textContent = denuncia.categoria || "N/A";
        document.getElementById("estadoDenuncia").textContent = data.estado ? data.estado.tipoEstado : "N/A";
        document.getElementById("departamentoAsignado").textContent = data.departamento ? data.departamento.nombre : "N/A";
        document.getElementById("anotaciones").textContent = data.anotaciones || "-";
        document.getElementById("diasTramite").textContent = data.diasTramite != null ? data.diasTramite : "N/A";

        const archivosAdjuntos = document.getElementById("archivosAdjuntos");
        archivosAdjuntos.innerHTML = "";
        if (denuncia.evidenciaFotografica) {
            const img = document.createElement("img");
            img.src = `data:image/jpeg;base64,${denuncia.evidenciaFotografica}`;
            img.alt = "Evidencia fotográfica";
            img.classList.add("img-fluid", "rounded", "mb-3");
            archivosAdjuntos.appendChild(img);
        } else {
            archivosAdjuntos.textContent = "No se adjuntó evidencia fotográfica.";
        }

    } catch (error) {
        alert(error.message);
        seccionResultado.classList.add("d-none");
    }
}

// Asociar evento submit al formulario
document.addEventListener("DOMContentLoaded", () => {
    const rastreoForm = document.getElementById("rastreoForm");
    if (rastreoForm) {
        rastreoForm.addEventListener("submit", buscarTicket);
    }
});
