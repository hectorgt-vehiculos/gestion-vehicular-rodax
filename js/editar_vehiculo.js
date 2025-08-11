document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('vehiculo-form');
    const mensajeDiv = document.getElementById('mensaje-respuesta');
    const token = sessionStorage.getItem('access_token');
    
    const params = new URLSearchParams(window.location.search);
    const vehiculoId = params.get('id');

    if (!vehiculoId) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'ID de vehículo no proporcionado.';
        return;
    }

    // Validación inicial del token
    if (!token) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.';
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
        return;
    }

    const apiUrl = `http://127.0.0.1:8000/api/vehiculos/${vehiculoId}/`;

    // Función para obtener y pre-llenar los datos del vehículo
    async function cargarVehiculo() {
        try {
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const vehiculo = await response.json();
                document.getElementById('placa').value = vehiculo.placa;
                document.getElementById('marca').value = vehiculo.marca;
                document.getElementById('modelo').value = vehiculo.modelo;
                document.getElementById('anio').value = vehiculo.anio;
                document.getElementById('odometro_actual').value = vehiculo.odometro_actual;
                document.getElementById('disponible').checked = vehiculo.disponible;
                
                form.style.display = 'block';
                mensajeDiv.style.display = 'none';
            } else {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    // Manejo del error de token
                    mensajeDiv.className = 'error';
                    mensajeDiv.textContent = 'Su sesión ha expirado. Redirigiendo...';
                    sessionStorage.clear();
                    setTimeout(() => window.location.href = 'index.html', 3000);
                } else {
                    mensajeDiv.className = 'error';
                    mensajeDiv.textContent = `Error al cargar datos: ${JSON.stringify(errorData)}`;
                }
            }
        } catch (error) {
            mensajeDiv.className = 'error';
            mensajeDiv.textContent = 'Error de red al cargar el vehículo.';
            console.error('Error:', error);
        }
    }

    cargarVehiculo();

    // Evento para enviar el formulario de edición
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const vehiculoActualizado = {
            placa: document.getElementById('placa').value,
            marca: document.getElementById('marca').value,
            modelo: document.getElementById('modelo').value,
            anio: parseInt(document.getElementById('anio').value, 10),
            odometro_actual: parseInt(document.getElementById('odometro_actual').value, 10),
            disponible: document.getElementById('disponible').checked
        };
        
        try {
            const response = await fetch(apiUrl, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(vehiculoActualizado)
            });

            if (response.ok) {
                mensajeDiv.style.display = 'block';
                mensajeDiv.className = 'exito';
                mensajeDiv.textContent = 'Vehículo actualizado con éxito.';
                setTimeout(() => window.location.href = `detalle_vehiculo.html?id=${vehiculoId}`, 2000);
            } else {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    // Manejo del error de token
                    mensajeDiv.style.display = 'block';
                    mensajeDiv.className = 'error';
                    mensajeDiv.textContent = 'Su sesión ha expirado. Redirigiendo...';
                    sessionStorage.clear();
                    setTimeout(() => window.location.href = 'index.html', 3000);
                } else {
                    mensajeDiv.style.display = 'block';
                    mensajeDiv.className = 'error';
                    mensajeDiv.textContent = `Error al actualizar: ${JSON.stringify(errorData)}`;
                }
            }
        } catch (error) {
            mensajeDiv.style.display = 'block';
            mensajeDiv.className = 'error';
            mensajeDiv.textContent = 'Error de red al actualizar el vehículo.';
            console.error('Error:', error);
        }
    });
});