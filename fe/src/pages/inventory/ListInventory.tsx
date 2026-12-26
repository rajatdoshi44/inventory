import { useEffect, useState, type FormEvent } from 'react'
import {
  listInventory,
  type InventoryItem,
} from '../../services/inventory'
import './ListInventory.css'

const PAGE_SIZE = 10

function ListInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [totalRecords, setTotalRecords] = useState(0)
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE))

  useEffect(() => {
    let ignore = false

    async function loadInventory() {
      setLoading(true)
      setError('')

      try {
        const response = await listInventory({
          search_query: searchQuery,
          page,
          limit: PAGE_SIZE,
        })

        if (ignore) return

        setInventory(response.data?.data ?? [])
        setTotalRecords(response.data?.total_records ?? 0)
      } catch {
        if (ignore) return
        setError('Could not load inventory. Please try again.')
        setInventory([])
        setTotalRecords(0)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    void loadInventory()

    return () => {
      ignore = true
    }
  }, [page, searchQuery])

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setSearchQuery(searchInput.trim())
  }

  return (
    <main className="inventory-page">
      <header className="inventory-header">
        <div>
          <p className="inventory-eyebrow">CATALOG</p>
          <h1>Inventory</h1>
          <p className="inventory-subtitle">
            Keep track of your products and stock levels.
          </p>
        </div>
        <div className="inventory-header-actions">
          <span className="inventory-count">
            {totalRecords} {totalRecords === 1 ? 'product' : 'products'}
          </span>
          <a className="inventory-create-button" href="/inventory/create">
            <span aria-hidden="true">+</span>
            Add inventory
          </a>
        </div>
      </header>

      <section className="inventory-card" aria-label="Inventory list">
        <form className="inventory-toolbar" onSubmit={handleSearch}>
          <label className="inventory-search">
            <span className="sr-only">Search inventory</span>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.8" cy="8.8" r="5.8" />
              <path d="m13.2 13.2 4 4" />
            </svg>
            <input
              type="search"
              placeholder="Search products..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </label>
          <button className="inventory-search-button" type="submit">
            Search
          </button>
        </form>

        {error ? (
          <div className="inventory-message inventory-error" role="alert">
            {error}
          </div>
        ) : (
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Model</th>
                  <th scope="col">Price</th>
                  <th scope="col">In stock</th>
                  <th scope="col">Company</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="inventory-message" colSpan={5}>
                      Loading inventory...
                    </td>
                  </tr>
                ) : inventory.length === 0 ? (
                  <tr>
                    <td className="inventory-message" colSpan={5}>
                      {searchQuery
                        ? 'No products match your search.'
                        : 'No inventory to show yet.'}
                    </td>
                  </tr>
                ) : (
                  inventory.map((item) => (
                    <tr
                      key={item.product_id}
                      className="inventory-row"
                      aria-label={`View ${item.product_name} details`}
                      onClick={() =>
                        window.location.assign(`/inventory/${item.product_id}`)
                      }
                    >
                      <td>
                        <a
                          className="product-name product-name-link"
                          href={`/inventory/${item.product_id}`}
                          onClick={(event) => event.stopPropagation()}
                        >
                          {item.product_name}
                        </a>
                        <div className="product-description">
                          {item.product_description}
                        </div>
                      </td>
                      <td>{item.product_model}</td>
                      <td>
                        {item.currency} {item.product_price.toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={`stock-badge${item.product_quantity === 0 ? ' stock-empty' : ''}`}
                        >
                          {item.product_quantity}
                        </span>
                      </td>
                      <td>{item.company_id}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <footer className="inventory-pagination">
          <span>
            {totalRecords === 0
              ? 'Showing 0 products'
              : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, totalRecords)} of ${totalRecords} products`}
          </span>
          <div className="pagination-actions">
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

export default ListInventory
