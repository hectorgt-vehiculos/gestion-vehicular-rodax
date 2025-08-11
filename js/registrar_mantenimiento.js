document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const mantenimientoForm = document.getElementById('mantenimiento-form');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const vehiculoSelect = document.getElementById('vehiculo');
    const tallerSelect = document.getElementById('taller');

    // Endpoints de la API
    const API_URL_MANTENIMIENTOS = 'http://127.0.0.1:8000/api/mantenimientos/';
    const API_URL_VEHICULOS = 'http://127.0.0.1:8000/api/vehiculos/';
    const API_URL_TALLERES = 'http://127.0.0.1:8000/api/talleres/';

    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    /**
     * Carga los datos de vehículos y talleres para llenar los select.
     */
    async function cargarDatosFormulario() {
        const authToken = sessionStorage.getItem('access_token');

        if (!authToken) {
            mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
            setTimeout(() => window.location.href = 'index.html', 3000);
            return;
        }

        try {
            const [vehiculosResponse, talleresResponse] = await Promise.all([
                fetch(API_URL_VEHICULOS, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_TALLERES, { headers: { 'Authorization': `Bearer ${authToken}` } })
            ]);

            if (!vehiculosResponse.ok || !talleresResponse.ok) {
                const errorData = await (vehiculosResponse.json() || talleresResponse.json());
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error('Error al cargar datos del formulario.');
            }

            const vehiculos = await vehiculosResponse.json();
            const talleres = await talleresResponse.json();

            // Llenamos el select de vehículos
            vehiculos.forEach(vehiculo => {
                const option = document.createElement('option');
                option.value = vehiculo.id;
                option.textContent = `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placa})`;
                vehiculoSelect.appendChild(option);
            });

            // Llenamos el select de talleres
            talleres.forEach(taller => {
                const option = document.createElement('option');
                option.value = taller.id;
                option.textContent = `${taller.nombre} (${taller.direccion})`;
                tallerSelect.appendChild(option);
            });

            mensajeRespuesta.style.display = 'none';
            mantenimientoForm.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar datos:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje('Error al cargar vehículos y talleres.', 'error');
            }
        }
    }

    /**
     * Maneja el envío del formulario para crear el registro de mantenimiento.
     */
    mantenimientoForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const authToken = sessionStorage.getItem('access_token');
        const datosMantenimiento = {
            vehiculo: parseInt(vehiculoSelect.value, 10),
            taller: parseInt(tallerSelect.value, 10),
            tipo: document.getElementById('tipo').value,
            descripcion: document.getElementById('descripcion').value,
            fecha_programada: document.getElementById('fecha_programada').value,
            costo: parseFloat(document.getElementById('costo').value) || null,
            km_proximo: parseInt(document.getElementById('km_proximo').value, 10) || null,
        };

        mostrarMensaje('Registrando mantenimiento...', 'info');

        try {
            const response = await fetch(API_URL_MANTENIMIENTOS, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(datosMantenimiento)
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error(errorData.detail || `Error al registrar: ${response.statusText}`);
            }
            
            mostrarMensaje('¡Mantenimiento registrado correctamente!', 'exito');
            mantenimientoForm.reset();
        
        } catch (error) {
            console.error('Error al registrar mantenimiento:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje(`Error: ${error.message}`, 'error');
            }
        }
    });

    // Llama a la función principal al cargar la página
    cargarDatosFormulario();
});