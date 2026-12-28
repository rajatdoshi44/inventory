import { post } from './axios'

export interface CompanyCreateRequest {
  company_name: string
  company_description?: string | null
  company_address?: string | null
  company_email?: string | null
  company_phone?: string | null
  company_gst_number?: string | null
  company_pan_number?: string | null
  company_website?: string | null
  company_logo_url?: string | null
  company_status?: string | null
  company_cin_number?: string | null
  company_industry?: string | null
}

export interface Company {
  company_id: number
  company_name: string
  company_description?: string | null
  company_address?: string | null
  company_email?: string | null
  company_phone?: string | null
  company_gst_number?: string | null
  company_pan_number?: string | null
  company_website?: string | null
  company_logo_url?: string | null
  company_status?: string | null
  company_cin_number?: string | null
  company_industry?: string | null
}

export interface CompanyListRequest {
  limit: number
  page_number: number
  search_query: string
}

export interface CompanyListResponse {
  total_companies: number
  data: Company[]
}

export interface CompanyHealthResponse {
  status: string
}

export interface APIResponse<T> {
  data: T
  status: number
  msg: string
}

export function createCompany(payload: CompanyCreateRequest) {
  return post<APIResponse<Company | null>, CompanyCreateRequest>(
    '/company/create-company',
    payload,
  )
}

export function listCompanies(payload: CompanyListRequest) {
  return post<APIResponse<CompanyListResponse | null>, CompanyListRequest>(
    '/company/company-list',
    payload,
  )
}

export async function listAllCompanies(): Promise<Company[]> {
  const limit = 100
  const companies: Company[] = []
  let pageNumber = 1
  let totalCompanies = 0

  do {
    const response = await listCompanies({
      limit,
      page_number: pageNumber,
      search_query: '',
    })

    if (response.status !== 200 || !response.data) {
      throw new Error(response.msg || 'Could not load companies.')
    }

    totalCompanies = response.data.total_companies
    companies.push(...response.data.data)

    if (companies.length < totalCompanies && response.data.data.length === 0) {
      throw new Error('The company list was incomplete. Please try again.')
    }

    pageNumber += 1
  } while (companies.length < totalCompanies)

  return companies
}

export function checkCompanyHealth() {
  return post<APIResponse<CompanyHealthResponse | null>>('/company/health')
}
