import { useEffect, useState } from 'react'
import {
  getInventoryById,
  type InventoryItem,
} from '../../services/inventory'
import './InventoryDetail.css'

interface InventoryDetailProps {
  productId: number
}

function InventoryDetail({ productId }: InventoryDetailProps) {
  const [inventory, setInventory] = useState<InventoryItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let ignore = false

    async function loadInventory() {
      setLoading(true)
      setError('')
      setNotFound(false)

      try {
        const response = await getInventoryById({ product_id: productId })

        if (ignore) return

        if (response.status === 404 || !response.data) {
          setNotFound(true)
          setInventory(null)
        } else if (response.status !== 200) {
          setError(response.msg || 'Could not load inventory details.')
          setInventory(null)
        } else {
          setInventory(response.data)
        }
      } catch {
        if (ignore) return
        setError('Could not load inventory details. Please try again.')
        setInventory(null)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    void loadInventory()

    return () => {
      ignore = true
    }
  }, [productId])

  return (
    <main className="inventory-detail-page">
      <a className="detail-back-link" href="/">
        <span aria-hidden="true">←</span> Back to inventory
      </a>

      <header className="detail-page-header">
        <p className="inventory-eyebrow">CATALOG / PRODUCT DETAILS</p>
        <h1>{inventory?.product_name ?? 'Inventory details'}</h1>
      </header>

      {loading ? (
        <div className="detail-state" role="status">
          Loading inventory details...
        </div>
      ) : error ? (
        <div className="detail-state detail-error" role="alert">
          {error}
        </div>
      ) : notFound || !inventory ? (
        <div className="detail-state" role="status">
          Inventory item not found.
        </div>
      ) : (
        <section className="detail-card" aria-label="Inventory item details">
          <div className="detail-card-heading">
            <div>
              <p className="detail-card-eyebrow">PRODUCT</p>
              <h2>{inventory.product_name}</h2>
              <p className="detail-model">Model {inventory.product_model}</p>
            </div>
            <span
              className={`detail-stock${inventory.product_quantity === 0 ? ' detail-stock-empty' : ''}`}
            >
              {inventory.product_quantity === 0
                ? 'Out of stock'
                : `${inventory.product_quantity} in stock`}
            </span>
          </div>

          <dl className="detail-fields">
            <div>
              <dt>Product ID</dt>
              <dd>{inventory.product_id}</dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>
                {inventory.currency} {inventory.product_price.toFixed(2)}
              </dd>
            </div>
            <div>
              <dt>Quantity</dt>
              <dd>{inventory.product_quantity}</dd>
            </div>
            <div>
              <dt>Company ID</dt>
              <dd>{inventory.company_id}</dd>
            </div>
            <div className="detail-description">
              <dt>Description</dt>
              <dd>{inventory.product_description || 'No description provided.'}</dd>
            </div>
          </dl>
        </section>
      )}
    </main>
  )
}

export default InventoryDetail
