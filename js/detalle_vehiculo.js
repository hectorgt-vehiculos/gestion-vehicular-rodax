document.addEventListener('DOMContentLoaded', async () => {
    const vehiculoDetalleDiv = document.getElementById('vehiculo-detalle');
    const mensajeDiv = document.getElementById('mensaje-respuesta');
    const token = sessionStorage.getItem('access_token');
    
    const params = new URLSearchParams(window.location.search);
    const vehiculoId = params.get('id');

    if (!vehiculoId) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'ID de vehículo no proporcionado.';
        return;
    }

    if (!token) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.';
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
        return;
    }

    const apiUrl = `http://127.0.0.1:8000/api/vehiculos/${vehiculoId}/`;

    try {
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const vehiculo = await response.json();
            mensajeDiv.style.display = 'none';
            vehiculoDetalleDiv.style.display = 'block';

            document.getElementById('placa-detalle').textContent = vehiculo.placa;
            document.getElementById('marca-detalle').textContent = vehiculo.marca;
            document.getElementById('modelo-detalle').textContent = vehiculo.modelo;
            document.getElementById('anio-detalle').textContent = vehiculo.anio;
            document.getElementById('odometro-detalle').textContent = vehiculo.odometro_actual;
            document.getElementById('disponible-detalle').textContent = vehiculo.disponible ? 'Sí' : 'No';

            const botonEditar = document.getElementById('boton-editar');
            if (botonEditar) {
                botonEditar.href = `editar_vehiculo.html?id=${vehiculoId}`;
            }

            // *** Nuevo código para el botón de eliminar ***
            const botonEliminar = document.getElementById('boton-eliminar');
            if (botonEliminar) {
                botonEliminar.addEventListener('click', async () => {
                    const confirmacion = confirm(`¿Estás seguro de que quieres eliminar el vehículo con placa ${vehiculo.placa}?`);
                    
                    if (confirmacion) {
                        try {
                            const deleteResponse = await fetch(apiUrl, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${token}`
                                }
                            });

                            if (deleteResponse.ok) {
                                alert('Vehículo eliminado con éxito.');
                                window.location.href = 'listado_vehiculos.html';
                            } else {
                                const errorData = await deleteResponse.json();
                                if (errorData.code === 'token_not_valid') {
                                    alert('Su sesión ha expirado. Por favor, inicie sesión de nuevo.');
                                    sessionStorage.clear();
                                    window.location.href = 'index.html';
                                } else {
                                    alert(`Error al eliminar: ${JSON.stringify(errorData)}`);
                                }
                            }
                        } catch (deleteError) {
                            alert('Hubo un error de red al intentar eliminar el vehículo.');
                            console.error('Error:', deleteError);
                        }
                    }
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
                mensajeDiv.textContent = `Error al cargar el vehículo: ${JSON.stringify(errorData)}`;
            }
        }
    } catch (error) {
        mensajeDiv.className = 'error';
        mensajeDiv.textContent = 'Hubo un error al conectar con el servidor.';
        console.error('Error:', error);
    }
});