import { updateTask } from '../services/tasksService';

const mockData = {
    title: "Nueva tarea",
    description: "Descripción de prueba",
    endDate: "25-05-24",
    state: "Pendiente" as "Pendiente" | "En proceso" | "Terminado",
    ownerId: 1,
    assigned: [1, 2, 3] // IDs de usuarios asignados
};

const taskId = 123; // ID de la tarea a actualizar

(async () => {
    try {
        const result = await updateTask(mockData, taskId);
        console.log(result);
    } catch (error) {
        console.error(error);
    }
})();