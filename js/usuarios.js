document.addEventListener("DOMContentLoaded", () => {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
        alert("Sesión no válida.");
        window.location.href = "index.html";
        return;
    }

    const form = document.getElementById("form-usuario");
    const mensajeDiv = document.getElementById("mensaje-respuesta");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const usuario = {
            email: document.getElementById("email").value.trim(),
            nombre: document.getElementById("nombre").value.trim(),
            role: document.getElementById("role").value,
            password: document.getElementById("password").value
        };

        try {
            const res = await fetch("http://127.0.0.1:8000/api/usuarios/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(usuario)
            });

            if (res.ok) {
                mensajeDiv.className = "exito";
                mensajeDiv.textContent = "Usuario registrado correctamente.";
                form.reset();
            } else {
                const err = await res.json();
                console.log("Error al registrar usuario:", err); // 👈 Agregado


                if (err.code === "token_not_valid") {
                    mensajeDiv.className = "error";
                    mensajeDiv.textContent = "Su sesión ha expirado. Por favor, inicie sesión de nuevo.";
                    sessionStorage.clear();
                    setTimeout(() => window.location.href = "index.html", 3000);
                } else {
                    mensajeDiv.className = "error";
                    mensajeDiv.textContent = `Error: ${JSON.stringify(err)}`;
                }
            }

        } catch (error) {
            mensajeDiv.className = "error";
            mensajeDiv.textContent = "Error: " + error.message;
        }
    });
});