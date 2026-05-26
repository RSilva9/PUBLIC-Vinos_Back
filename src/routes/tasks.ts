import { Elysia } from 'elysia';
import { isAuthenticated } from '../middlewares/auth';
import { createTaskController, deleteTaskController, getAllTasksController, updateTaskController } from '../controllers/tasksController';
import type { CreateTaskData } from '../models/validations/task.schema';

const taskRoutes = new Elysia({ prefix: '/tareas' })
    .get('/lista-de-tareas', async(set: any   
    )=>{
        try {
            const allTasks = await getAllTasksController()
            set.status = 201;
            return allTasks;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/crear-tarea', async({body, set}:
        {
            body: CreateTaskData,
            set: any
        }
    )=>{
        try {
            const newTask = await createTaskController(body);
            set.status = 201;
            return newTask;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido'}
        }
    })

    .put('/editar-tarea', async({body, set}:
        {
            body: 
            { 
                data: CreateTaskData,
                taskId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedTask = await updateTaskController(body.data, body.taskId);
            set.status = 201;
            return updatedTask;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/eliminar-tarea', async({body, set}:
        {
            body: 
            { 
                taskId: number
            },
            set: any
        }
    )=>{
        try {
            const deletedTask = await deleteTaskController(body.taskId);
            set.status = 201;
            return deletedTask;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

export default taskRoutes;