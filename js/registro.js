document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('vehiculo-form');
    const mensajeDiv = document.getElementById('mensaje-respuesta');
    const token = sessionStorage.getItem('access_token');

    // Validación inicial del token
    if (!token) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.';
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000); // Redirige después de 3 segundos
        return;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const vehiculo = {
            placa: formData.get('placa'),
            marca: formData.get('marca'),
            modelo: formData.get('modelo'),
            anio: parseInt(formData.get('anio'), 10),
            odometro_actual: parseInt(formData.get('odometro_actual'), 10),
            disponible: formData.has('disponible')
        };

        const apiUrl = 'http://127.0.0.1:8000/api/vehiculos/';

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Asegúrate de enviar el token
                },
                body: JSON.stringify(vehiculo)
            });

            if (response.ok) {
                const data = await response.json();
                mensajeDiv.className = 'exito';
                mensajeDiv.textContent = `Vehículo registrado con éxito. ID: ${data.id}`;
                form.reset();
            } else {
                const errorData = await response.json();
                
                // Manejo específico del error de token no válido
                if (errorData.code === 'token_not_valid') {
                    mensajeDiv.className = 'error';
                    mensajeDiv.textContent = 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.';
                    sessionStorage.clear(); // Limpiamos la sesión para mayor seguridad
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 3000); // Redirige después de 3 segundos
                } else {
                    mensajeDiv.className = 'error';
                    mensajeDiv.textContent = `Error al registrar el vehículo: ${JSON.stringify(errorData)}`;
                }
            }
        } catch (error) {
            mensajeDiv.className = 'error';
            mensajeDiv.textContent = 'Hubo un error al conectar con el servidor. Inténtalo de nuevo.';
            console.error('Error:', error);
        }
    });
});