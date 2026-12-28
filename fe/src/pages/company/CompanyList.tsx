import { useEffect, useState } from 'react'
import {
  listCompanies,
  type Company,
} from '../../services/company'
import './CompanyList.css'

const PAGE_SIZE = 10

function CompanyList() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [totalCompanies, setTotalCompanies] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const totalPages = Math.max(1, Math.ceil(totalCompanies / PAGE_SIZE))

  useEffect(() => {
    let ignore = false

    async function loadCompanies() {
      setLoading(true)
      setError('')

      try {
        const response = await listCompanies({
          limit: PAGE_SIZE,
          page_number: page,
          search_query: '',
        })

        if (ignore) return

        if (response.status !== 200 || !response.data) {
          setError(response.msg || 'Could not load companies.')
          setCompanies([])
          setTotalCompanies(0)
          return
        }

        setCompanies(response.data.data)
        setTotalCompanies(response.data.total_companies)
      } catch {
        if (ignore) return
        setError('Could not load companies. Please try again.')
        setCompanies([])
        setTotalCompanies(0)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    void loadCompanies()

    return () => {
      ignore = true
    }
  }, [page])

  return (
    <main className="company-page">
      <header className="company-page-header">
        <div>
          <p className="company-eyebrow">WORKSPACE</p>
          <h1>Companies</h1>
          <p className="company-subtitle">
            View the companies associated with your inventory.
          </p>
        </div>
        <div className="company-header-actions">
          <span className="company-count">
            {totalCompanies}{' '}
            {totalCompanies === 1 ? 'company' : 'companies'}
          </span>
          <a className="company-create-button" href="/company/create">
            <span aria-hidden="true">+</span>
            Add company
          </a>
        </div>
      </header>

      <section className="company-card" aria-label="Company list">
        {error ? (
          <div className="company-message company-error" role="alert">
            {error}
          </div>
        ) : (
          <div className="company-table-wrap">
            <table className="company-table">
              <thead>
                <tr>
                  <th scope="col">Company</th>
                  <th scope="col">Industry</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="company-message" colSpan={5}>
                      Loading companies...
                    </td>
                  </tr>
                ) : companies.length === 0 ? (
                  <tr>
                    <td className="company-message" colSpan={5}>
                      No companies to show yet.
                    </td>
                  </tr>
                ) : (
                  companies.map((company) => (
                    <tr key={company.company_id}>
                      <td>
                        <div className="company-name">{company.company_name}</div>
                        <div className="company-id">
                          ID {company.company_id}
                        </div>
                      </td>
                      <td>{company.company_industry || '—'}</td>
                      <td>{company.company_email || '—'}</td>
                      <td>{company.company_phone || '—'}</td>
                      <td>
                        <span className="company-status">
                          {company.company_status || '—'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <footer className="company-pagination">
          <span>
            {totalCompanies === 0
              ? 'Showing 0 companies'
              : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, totalCompanies)} of ${totalCompanies} companies`}
          </span>
          <div className="company-pagination-actions">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={page >= totalPages || loading}
            >
              Next
            </button>
          </div>
        </footer>
      </section>
    </main>
  )
}

export default CompanyList
