import { createDepositSchema, type CreateDepositData } from "../models/validations/deposit.schema";
import { getAllDeposits, createDeposit, updateDeposit, deleteDeposit } from "../services/depositService";

export async function getAllDepositsController(){
    return await getAllDeposits();
}

export async function createDepositController(body: CreateDepositData){
    const data = createDepositSchema.parse(body);
    return await createDeposit(data);
}

export async function updateDepositController(body: CreateDepositData, depositId: number){
    const data = createDepositSchema.parse(body);
    return await updateDeposit(data, depositId);
}

export async function deleteDepositController(depositId: number){
    return await deleteDeposit(depositId);
}