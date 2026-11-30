
function validateTaskForm() {
    // Obtener la información del formulario
    const nombre = document.getElementById("task-name").value.trim();
    const descripcion = document.getElementById("task-Description").value.trim();
    const asignadoA = document.getElementById("task-assignment").value.trim();
    const fechaDeEntrega = document.getElementById("task-date").value;
    const estado = document.getElementById("task-status").value;

    // Validar los campos del formulario
    if (nombre === "" || nombre.length <= 8) {
        alert("El nombre debe tener más de 8 caracteres");
        return false;
    }

    if (descripcion === "" || descripcion.length <= 15) {
        alert("La descripcion debe tener más de 15 caracteres");
        return false;
    }

    if (asignadoA === "" || asignadoA.length <= 8) {
        alert("La asignacion debe tener más de 8 caracteres");
        return false;
    }

    if (fechaDeEntrega === "") {
        alert("Debes seleccionar una fecha de entrega");
        return false;
    }

    if (estado === "") {
        alert("Debes seleccionar un estado");
        return false;
    }

    return true;
}

// Creamos la clase (blueprint) del gestor de tareas y sus métodos
class TaskManager {
    constructor() {
        this.tareas = [];
    }

    // Cargar las tareas desde el backend
    async load() {
        // Solicitar las tareas a Spring Boot
        const tareasBackend = await getTasks();

        // Adaptar los datos recibidos al formato del frontend
        this.tareas = tareasBackend.map(function (tarea) {
            return {
                id: tarea.id,
                nombre: tarea.nombre,
                descripcion: tarea.descripcion,
                asignadoA: tarea.asignadoA,
                fechaDeEntrega: tarea.fechaEntrega,
                estado: tarea.estado
            };
        });

        return true;
    }

    getAllTasks() {
        return this.tareas;
    }

    getTasksWithStatus(estado) {
        return this.tareas.filter(tarea => tarea.estado === estado);
    }

    getTaskById(taskId) {
        return this.tareas.find(tarea => tarea.id === taskId);
    }

    // Crear una tarea en el backend
    async addTask(tarea) {
        // Enviar la tarea a Spring Boot
        const tareaCreada = await createTask(tarea);

        // Adaptar la respuesta del backend al formato del frontend
        const tareaFrontend = {
            id: tareaCreada.id,
            nombre: tareaCreada.nombre,
            descripcion: tareaCreada.descripcion,
            asignadoA: tareaCreada.asignadoA,
            fechaDeEntrega: tareaCreada.fechaEntrega,
            estado: tareaCreada.estado
        };

        // Agregar la tarea al arreglo local
        this.tareas.push(tareaFrontend);

        return tareaFrontend;
    }

    // Eliminar una tarea del backend
    async deleteTask(taskId) {
        // Solicitar al backend que elimine la tarea
        await deleteTaskApi(taskId);

        // Eliminar la tarea del arreglo local
        this.tareas = this.tareas.filter(tarea => tarea.id !== taskId);
    }

    // Actualizar el estado de una tarea en el backend
    async updateTask(taskId, estado) {
        // Buscar la tarea en el arreglo local
        const tarea = this.getTaskById(taskId);

        if (!tarea) {
            return false;
        }

        // Enviar el nuevo estado al backend
        const tareaActualizada = await updateTaskStatusApi(taskId, estado);

        // Actualizar el estado local después de la respuesta del backend
        tarea.estado = tareaActualizada.estado;

        return true;
    }

    // Actualizar la persona asignada a una tarea
    async assignTask(taskId, asignadoA) {
        // Buscar la tarea en el arreglo local
        const tarea = this.getTaskById(taskId);

        if (!tarea) {
            return false;
        }

        // Crear una copia de la tarea con el nuevo responsable
        const tareaActualizada = {
            ...tarea,
            asignadoA: asignadoA
        };

        // Enviar la tarea completa al backend
        await updateTaskApi(taskId, tareaActualizada);

        // Actualizar el responsable en el arreglo local
        tarea.asignadoA = asignadoA;

        return true;
    }
}

// Crear el gestor de tareas
const administradorTareas = new TaskManager();

// Obtener elementos del HTML
const formulario = document.getElementById("form-tareas");
const contenedorForm = document.getElementById("contenedorform");
const btnNuevaTarea = document.getElementById("btnNuevaTarea-Newtask");
const btnCierraForm = document.getElementById("btncierraform");
const tableroTareas = document.querySelector(".task-board-tablero");

// Abrir formulario
btnNuevaTarea.addEventListener("click", function () {
    contenedorForm.showModal();
});

// Cerrar formulario
btnCierraForm.addEventListener("click", function () {
    contenedorForm.close();
});

// Actualizar los contadores de tareas
function actualizarContadores() {
    document.getElementById("cantidadHacer").textContent =
        administradorTareas.getTasksWithStatus("pendiente").length;

    document.getElementById("cantidadProceso").textContent =
        administradorTareas.getTasksWithStatus("proceso").length;

    document.getElementById("cantidadRevision").textContent =
        administradorTareas.getTasksWithStatus("revision").length;

    document.getElementById("cantidadHechas").textContent =
        administradorTareas.getTasksWithStatus("hecho").length;
}

// Volver a dibujar todas las tareas desde el TaskManager
function renderTasks() {
    document.getElementById("tareasHacer").innerHTML = "";
    document.getElementById("tareasProceso").innerHTML = "";
    document.getElementById("tareasRevision").innerHTML = "";
    document.getElementById("tareasHechas").innerHTML = "";

    administradorTareas.getAllTasks().forEach(mostrarTarea);
}

// Mostrar una tarea en el tablero
function mostrarTarea(tarea) {
    let columna;

    if (tarea.estado === "pendiente") {
        columna = document.getElementById("tareasHacer");
    } else if (tarea.estado === "proceso") {
        columna = document.getElementById("tareasProceso");
    } else if (tarea.estado === "revision") {
        columna = document.getElementById("tareasRevision");
    } else {
        columna = document.getElementById("tareasHechas");
    }

    const tarjeta = document.createElement("div");
    tarjeta.classList.add("tarjeta-tarea");
    tarjeta.dataset.id = tarea.id;
    tarjeta.draggable = true;

    // Detectar cuando comenzamos a arrastrar la tarjeta
    tarjeta.addEventListener("dragstart", function (event) {
        event.dataTransfer.setData("text/plain", tarea.id);
    });

    const titulo = document.createElement("h3");
    titulo.textContent = tarea.nombre;

    const descripcion = document.createElement("p");
    descripcion.textContent = tarea.descripcion;

    const asignado = document.createElement("p");
    asignado.textContent = "Asignado a: " + tarea.asignadoA;

    const fecha = document.createElement("p");
    fecha.textContent = "Fecha de entrega: " + tarea.fechaDeEntrega;

    const estado = document.createElement("p");
    estado.classList.add("estado-tarea");

    if (tarea.estado === "pendiente") {
        estado.textContent = "Estado: PENDIENTE";
    } else if (tarea.estado === "proceso") {
        estado.textContent = "Estado: EN PROGRESO";
    } else if (tarea.estado === "revision") {
        estado.textContent = "Estado: REVISIÓN";
    } else {
        estado.textContent = "Estado: HECHO";
    }

    // Crear botón para eliminar la tarea
    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.classList.add("btn", "btn-eliminar");
    btnEliminar.textContent = "Eliminar";

    btnEliminar.addEventListener("click", async function () {
        try {
            // Eliminar la tarea en el backend
            await administradorTareas.deleteTask(tarea.id);

            // Volver a dibujar el tablero
            renderTasks();
        } catch (error) {
            console.error("Error al eliminar la tarea:", error);
            alert("No fue posible eliminar la tarea.");
        }
    });

    tarjeta.append(titulo, descripcion, asignado, fecha, estado);

    // Mostrar botón para marcar como hecha
    if (tarea.estado !== "hecho") {
        const btnHecho = document.createElement("button");
        btnHecho.type = "button";
        btnHecho.classList.add("btn", "done-button");
        btnHecho.textContent = "Marcar como hecha";
        tarjeta.append(btnHecho);
    }

    tarjeta.append(btnEliminar);
    columna.appendChild(tarjeta);

    actualizarContadores();
}

// Recuperar las tareas desde el backend
async function inicializarAplicacion() {
    try {
        // Esperar a que Spring Boot entregue las tareas
        await administradorTareas.load();

        // Mostrar las tareas en el tablero
        renderTasks();
    } catch (error) {
        console.error("Error al cargar las tareas:", error);
        alert("No fue posible cargar las tareas desde el servidor.");
    }
}

// Ejecutar la inicialización al cargar la aplicación
inicializarAplicacion();

// Guardar una tarea desde el formulario
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!validateTaskForm()) {
        return;
    }

    const tarea = {
        nombre: document.getElementById("task-name").value.trim(),
        descripcion: document.getElementById("task-Description").value.trim(),
        asignadoA: document.getElementById("task-assignment").value.trim(),
        fechaDeEntrega: document.getElementById("task-date").value,
        estado: document.getElementById("task-status").value
    };

    try {
        // Esperar a que el backend cree la tarea
        await administradorTareas.addTask(tarea);

        // Mostrar la nueva tarea en el tablero
        renderTasks();

        // Limpiar el formulario
        formulario.reset();

        // Cerrar el formulario
        contenedorForm.close();
    } catch (error) {
        console.error("Error al crear la tarea:", error);
        alert("No fue posible guardar la tarea. Verifica que el servidor esté funcionando.");
    }
});

// Un solo listener para los botones de todas las tarjetas
tableroTareas.addEventListener("click", async function (event) {
    if (!event.target.classList.contains("done-button")) {
        return;
    }

    const tarjeta = event.target.parentElement;
    const taskId = Number(tarjeta.dataset.id);
    const tarea = administradorTareas.getTaskById(taskId);

    if (tarea) {
        try {
            // Actualizar la tarea en el backend
            await administradorTareas.updateTask(taskId, "hecho");

            // Volver a dibujar el tablero
            renderTasks();
        } catch (error) {
            console.error("Error al actualizar la tarea:", error);
            alert("No fue posible actualizar el estado de la tarea.");
        }
    }
});

// Permitir soltar tarjetas en las columnas
const columnas = document.querySelectorAll(".columna");

columnas.forEach(function (columna) {
    columna.addEventListener("dragover", function (event) {
        event.preventDefault();
    });

    // Detectar cuando soltamos una tarjeta
    columna.addEventListener("drop", async function (event) {
        event.preventDefault();

        // Obtener el ID de la tarea que estamos moviendo
        const taskId = Number(event.dataTransfer.getData("text/plain"));

        // Identificar el estado de la columna donde soltamos la tarjeta
        const tituloColumna = columna.querySelector("h2").textContent.trim();

        let nuevoEstado;

        if (tituloColumna === "PENDIENTE") {
            nuevoEstado = "pendiente";
        } else if (tituloColumna === "EN PROGRESO") {
            nuevoEstado = "proceso";
        } else if (tituloColumna === "REVISIÓN") {
            nuevoEstado = "revision";
        } else if (tituloColumna === "HECHO") {
            nuevoEstado = "hecho";
        }

        // Actualizar el estado de la tarea
        try {
            await administradorTareas.updateTask(taskId, nuevoEstado);

            // Volver a dibujar el tablero con el nuevo estado
            renderTasks();

            // Actualizar los contadores
            actualizarContadores();
        } catch (error) {
            console.error("Error al cambiar el estado de la tarea:", error);
            alert("No fue posible mover la tarea. Se restaurará su posición.");

            // Restaurar el tablero con los datos actuales
            renderTasks();
        }
    });
});

// Personalización del tema claro y oscuro
const btnModoClaro = document.getElementById("btnModoClaro");
const btnModoOscuro = document.getElementById("btnModoOscuro");

// Aplicar el tema seleccionado
function aplicarTema(tema) {
    document.body.setAttribute("data-theme", tema);

    btnModoClaro.classList.remove("activo");
    btnModoOscuro.classList.remove("activo");

    if (tema === "dark") {
        btnModoOscuro.classList.add("activo");
    } else {
        btnModoClaro.classList.add("activo");
    }

    // Guardar la preferencia del usuario
    localStorage.setItem("myPlanningTask.theme", tema);
}

// Recuperar el tema guardado
const temaGuardado = localStorage.getItem("myPlanningTask.theme");

if (temaGuardado) {
    aplicarTema(temaGuardado);
} else {
    aplicarTema("light");
}

// Cambiar al modo claro
btnModoClaro.addEventListener("click", function () {
    aplicarTema("light");
});

// Cambiar al modo oscuro
btnModoOscuro.addEventListener("click", function () {
    aplicarTema("dark");
});
