import { get, post } from './axios'

export interface CreateInventoryRequest {
  product_name: string
  product_description: string
  product_price: number
  product_quantity: number
  product_model: string
  currency: string
  company_id: number
}

export interface InventoryItem extends CreateInventoryRequest {
  product_id: number
  cosine_distance?: number | null
}

export interface InventoryByIdRequest {
  product_id: number
}

export interface InventoryListRequest {
  search_query: string
  page: number
  limit: number
}

export interface InventoryListResponse {
  total_records: number
  data: InventoryItem[]
}

export interface APIResponse<T> {
  data: T
  status: number
  msg: string
}

export function createInventory(payload: CreateInventoryRequest) {
  return post<APIResponse<InventoryItem | null>, CreateInventoryRequest>(
    '/inventory/create',
    payload,
  )
}

export function listInventory(payload: InventoryListRequest) {
  return post<APIResponse<InventoryListResponse | null>, InventoryListRequest>(
    '/inventory/list',
    payload,
  )
}

export function getInventoryById(payload: InventoryByIdRequest) {
  return post<APIResponse<InventoryItem | null>, InventoryByIdRequest>(
    '/inventory/get-inventory-by-id',
    payload,
  )
}

export function semanticSearch(payload: InventoryListRequest) {
  return post<APIResponse<InventoryItem[] | null>, InventoryListRequest>(
    '/inventory/semantic-search',
    payload,
  )
}

export function getInventoryHealth() {
  return get<{ status: string }>('/inventory/health')
}
