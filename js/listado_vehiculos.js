document.addEventListener('DOMContentLoaded', async () => {
    const vehiculosTableBody = document.querySelector('#vehiculos-table tbody');
    const mensajeDiv = document.getElementById('mensaje-respuesta');
    const token = sessionStorage.getItem('access_token');
    const apiUrl = 'http://127.0.0.1:8000/api/vehiculos/';

    // Validación inicial del token
    if (!token) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.';
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
        return;
    }

    try {
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Envía el token en la cabecera
            }
        });

        if (response.ok) {
            const vehiculos = await response.json();
            mensajeDiv.textContent = ''; // Limpia el mensaje de "Cargando..."

            if (vehiculos.length === 0) {
                mensajeDiv.textContent = 'No hay vehículos registrados.';
            } else {
                vehiculos.forEach(vehiculo => {
                    const row = vehiculosTableBody.insertRow();
                    row.style.cursor = 'pointer'; // Cambia el cursor para indicar que es clickable
                    
                    // Agregamos el evento de clic para redirigir a la página de detalles
                    row.addEventListener('click', () => {
                        window.location.href = `detalle_vehiculo.html?id=${vehiculo.id}`;
                    });
                    
                    row.innerHTML = `
                        <td>${vehiculo.placa}</td>
                        <td>${vehiculo.marca}</td>
                        <td>${vehiculo.modelo}</td>
                        <td>${vehiculo.anio}</td>
                        <td>${vehiculo.odometro_actual}</td>
                        <td>${vehiculo.disponible ? 'Sí' : 'No'}</td>
                    `;
                });
            }
        } else {
            const errorData = await response.json();

            if (errorData.code === 'token_not_valid') {
                mensajeDiv.className = 'error';
                mensajeDiv.textContent = 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.';
                sessionStorage.clear();
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 3000);
            } else {
                mensajeDiv.className = 'error';
                mensajeDiv.textContent = `Error al cargar los vehículos: ${JSON.stringify(errorData)}`;
            }
        }
    } catch (error) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'Hubo un error al conectar con el servidor.';
        console.error('Error:', error);
    }
});