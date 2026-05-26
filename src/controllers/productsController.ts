import { createProductSchema, modifyStockSchema, type CreateProductData, type ModifyStockData } from '../models/validations/product.schema';
import { createProduct, deleteProduct, getAllProducts, getAllStock, modifyStock, updateProduct } from '../services/productsService';

export async function createProductController(body: CreateProductData){
    const data = createProductSchema.parse(body);
    return await createProduct(data);
}

export async function deleteProductController(productId: number){
    return await deleteProduct(productId);
}

export async function updateProductController(body: CreateProductData, productId: number){
    const data = createProductSchema.parse(body);
    return await updateProduct(data, productId);
}

export async function getAllProductsController(){
    return await getAllProducts();
}

export async function getAllStockController(){
    return await getAllStock();
}

export async function modifyStockController(body: ModifyStockData){
    const data = modifyStockSchema.parse(body);
    return await modifyStock(data.productId, data.depositId, data.newStockValue);
}