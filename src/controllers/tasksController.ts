import { createTaskSchema, type CreateTaskData } from "../models/validations/task.schema";
import { createTask, deleteTask, getAllTasks, updateTask } from "../services/tasksService";

export async function getAllTasksController(){
    return await getAllTasks()
}

export async function createTaskController(body: CreateTaskData){
    const data = createTaskSchema.parse(body);
    return await createTask(data);
}

export async function updateTaskController(body: CreateTaskData, taskId: number){
    const data = createTaskSchema.parse(body);
    return await updateTask(data, taskId);
}

export async function deleteTaskController(taskId: number){
    return await deleteTask(taskId);
}

// export async function getTasksByUserIdController(userId: number){
//     return await getTasksByUserId(userId);
// }