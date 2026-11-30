// URL base de nuestro backend Spring Boot
const API_URL = "http://localhost:8080/api/tasks";

// Función central para enviar solicitudes HTTP
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    // Si la respuesta no es exitosa, manejamos el error
    if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
    }

    // DELETE puede devolver 204 No Content
    if (response.status === 204) {
        return null;
    }

    return response.json();
}


// Obtener todas las tareas
async function getTasks() {
    return apiRequest(API_URL);
}


// Crear una tarea
async function createTask(tarea) {

    // Adaptamos el nombre del campo de nuestro frontend
    // al nombre esperado por el backend
    const tareaBackend = {
        nombre: tarea.nombre,
        descripcion: tarea.descripcion,
        asignadoA: tarea.asignadoA,
        fechaEntrega: tarea.fechaDeEntrega,
        estado: tarea.estado
    };

    return apiRequest(API_URL, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(tareaBackend)
    });
}


// Actualizar una tarea completa
async function updateTaskApi(taskId, tarea) {

    const tareaBackend = {
        nombre: tarea.nombre,
        descripcion: tarea.descripcion,
        asignadoA: tarea.asignadoA,
        fechaEntrega: tarea.fechaDeEntrega,
        estado: tarea.estado
    };

    return apiRequest(`${API_URL}/${taskId}`, {
        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(tareaBackend)
    });
}


// Actualizar solamente el estado
async function updateTaskStatusApi(taskId, estado) {

    return apiRequest(`${API_URL}/${taskId}/status`, {
        method: "PATCH",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({ estado })
    });
}


// Eliminar una tarea
async function deleteTaskApi(taskId) {

    return apiRequest(`${API_URL}/${taskId}`, {
        method: "DELETE"
    });
}