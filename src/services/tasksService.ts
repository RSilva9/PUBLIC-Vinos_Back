import { and, eq, inArray } from 'drizzle-orm';
import { db } from '../db';
import { tasksUsers } from '../db/schema/tasks_users';
import type { CreateTaskData } from '../models/validations/task.schema';
import { tasks } from '../db/schema/tasks';
import { users } from '../db/schema/users';

type TaskRow = {
    ownerId: number | null;
    userId: number | null;
    task: {
        taskId: number;
        title: string;
        description: string | null;
        endDate: string | null;
        state: string | null;
    };
};

export async function getAllTasks(){
    try {
        const rows: TaskRow[] = await db
            .select({
                ownerId: tasks.ownerId,
                userId: users.id,
                task: {
                    taskId: tasks.id,
                    title: tasks.title,
                    description: tasks.description,
                    endDate: tasks.endDate,
                    state: tasks.state
                }
            })
            .from(tasks)
            .where(eq(tasks.isDeleted, false))
            .leftJoin(tasksUsers, eq(tasksUsers.taskId, tasks.id))
            .leftJoin(users, eq(tasksUsers.userId, users.id));

        const allTasks = rows.reduce((acc, row) => {
            let task = acc.find(t => t.task.taskId === row.task.taskId);
            if (!task) {
                task = { ...row, users: [] };
                delete (task as any).userId;
                acc.push(task);
            }
            if (row.userId) {
                    task.users.push(row.userId);
            }
            return acc;
        }, [] as (TaskRow & { users: number[] })[]);
        if(!allTasks)
            throw new Error('La lista de tareas no existe o está vacía.');

        return allTasks;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

// export async function getTasksByUserId(userId: number){
//     try {
//         const specificTasks = await db.select().from(tasks).where(eq(tasks.))
//     } catch (error) {
        
//     }
// }

export async function createTask(data: CreateTaskData){
    try {
        await db.transaction(async (trx)=>{
            const [task] = await trx.insert(tasks).values({
                title: data.title,
                description: data.description,
                ownerId: data.ownerId,
                endDate: data.endDate,
                state: data.state
            }).returning();
            if(!task)
                throw new Error('No se pudo crear la tarea');
            
            const tasksUsersValues = data.assigned.map(ass => ({
                taskId: task?.id,
                userId: ass
            }))

            const [taskUsers] = await trx.insert(tasksUsers).values(tasksUsersValues)
                .returning();

            return { task, taskUsers };
        })
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function updateTask(data: CreateTaskData, taskId: number){
    try {
        return await db.transaction(async (trx)=>{
            const updatedTask = await trx.update(tasks).set({
                title: data.title,
                description: data.description,
                ownerId: data.ownerId,
                endDate: data.endDate,
                state: data.state
            })
            .where(eq(tasks.id, taskId));

            const newAssignedSet = new Set(data.assigned);

            const alreadyAssignedUsers = await trx.select().from(tasksUsers).where(eq(tasksUsers.taskId, taskId));
            const alreadyAssignedSet = new Set(alreadyAssignedUsers.map(user => user.userId));
            
            const addList = Array.from(newAssignedSet).filter(userId => !alreadyAssignedSet.has(userId)).map(userId => ({
                taskId,
                userId,
            }));

            const removeList = Array.from(alreadyAssignedSet).filter(userId => !newAssignedSet.has(userId));
            
            if(addList.length > 0)
                await trx.insert(tasksUsers).values(addList);

            if(removeList.length > 0){
                await trx.delete(tasksUsers).where(and(eq(tasksUsers.taskId, taskId), inArray(tasksUsers.userId, removeList)));
            }

            if(!updatedTask)
                throw new Error('Error al actualizar la tarea.');

            return updatedTask;
        })
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function deleteTask(taskId: number){
    try {
        const deletedTask = await db.update(tasks).set({ isDeleted: true }).where(eq(tasks.id, taskId));
        if(!deletedTask)
            throw new Error('Error al eliminar la tarea.');

        return deletedTask;
    } catch (error) {
        throw new Error(`${error}`);
    }
}