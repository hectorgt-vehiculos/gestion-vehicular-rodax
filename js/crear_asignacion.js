document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const asignacionForm = document.getElementById('asignacion-form');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const vehiculoSelect = document.getElementById('vehiculo');
    const conductorSelect = document.getElementById('conductor');

    // Endpoints de la API
    const API_URL_VEHICULOS = 'http://127.0.0.1:8000/api/vehiculos/';
    const API_URL_CONDUCTORES = 'http://127.0.0.1:8000/api/usuarios/';
    const API_URL_ASIGNACIONES = 'http://127.0.0.1:8000/api/asignaciones/';

    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    /**
     * Carga los datos de vehículos y conductores para llenar los select.
     */
    async function cargarDatosFormulario() {
        const authToken = localStorage.getItem('authToken');

        if (!authToken) {
            mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
            setTimeout(() => window.location.href = 'index.html', 3000);
            return;
        }

        try {
            const [vehiculosResponse, conductoresResponse] = await Promise.all([
                fetch(API_URL_VEHICULOS, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_CONDUCTORES, { headers: { 'Authorization': `Bearer ${authToken}` } })
            ]);

            if (!vehiculosResponse.ok || !conductoresResponse.ok) {
                const errorData = await (vehiculosResponse.json() || conductoresResponse.json());
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error('Error al cargar datos del formulario.');
            }

            const vehiculos = await vehiculosResponse.json();
            const conductores = await conductoresResponse.json();

            // Llenamos el select de vehículos
            vehiculos.forEach(vehiculo => {
                const option = document.createElement('option');
                option.value = vehiculo.id;
                option.textContent = `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placa})`;
                vehiculoSelect.appendChild(option);
            });

            // Llenamos el select de conductores
            conductores.forEach(conductor => {
                const option = document.createElement('option');
                option.value = conductor.id;
                option.textContent = `${conductor.nombre} (${conductor.email})`;
                conductorSelect.appendChild(option);
            });

            mensajeRespuesta.style.display = 'none';
            asignacionForm.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar datos:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje('Error al cargar vehículos y conductores.', 'error');
            }
        }
    }

    /**
     * Maneja el envío del formulario para crear la asignación.
     */
    asignacionForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const authToken = localStorage.getItem('authToken');
        const datosAsignacion = {
            vehiculo: parseInt(vehiculoSelect.value, 10),
            conductor: parseInt(conductorSelect.value, 10),
            km_salida: parseInt(document.getElementById('km_salida').value, 10),
        };

        mostrarMensaje('Creando asignación...', 'info');

        try {
            const response = await fetch(API_URL_ASIGNACIONES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(datosAsignacion)
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error(errorData.detail || `Error al crear la asignación: ${response.statusText}`);
            }
            
            mostrarMensaje('¡Asignación creada correctamente!', 'exito');
            asignacionForm.reset();
        
        } catch (error) {
            console.error('Error al crear asignación:', error);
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