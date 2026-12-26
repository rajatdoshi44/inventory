import { useEffect, useState, type FormEvent } from 'react'
import {
  listAllCompanies,
  type Company,
} from '../../services/company'
import {
  createInventory,
  type CreateInventoryRequest,
} from '../../services/inventory'
import './CreateInventory.css'

interface InventoryFormValues {
  product_name: string
  product_description: string
  product_price: string
  product_quantity: string
  product_model: string
  currency: string
  company_id: string
}

const INITIAL_VALUES: InventoryFormValues = {
  product_name: '',
  product_description: '',
  product_price: '',
  product_quantity: '',
  product_model: '',
  currency: 'USD',
  company_id: '',
}

function CreateInventory() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [companies, setCompanies] = useState<Company[]>([])
  const [companiesLoading, setCompaniesLoading] = useState(true)
  const [companyLoadError, setCompanyLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadCompanies() {
      setCompaniesLoading(true)
      setCompanyLoadError('')

      try {
        const companyList = await listAllCompanies()
        if (!ignore) setCompanies(companyList)
      } catch (loadError) {
        if (ignore) return
        setCompanies([])
        setCompanyLoadError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load companies. Please try again.',
        )
      } finally {
        if (!ignore) setCompaniesLoading(false)
      }
    }

    void loadCompanies()

    return () => {
      ignore = true
    }
  }, [])

  function updateField(field: keyof InventoryFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const payload: CreateInventoryRequest = {
      product_name: values.product_name.trim(),
      product_description: values.product_description.trim(),
      product_price: Number(values.product_price),
      product_quantity: Number(values.product_quantity),
      product_model: values.product_model.trim(),
      currency: values.currency.trim().toUpperCase(),
      company_id: Number(values.company_id),
    }

    if (!values.company_id) {
      setError('Select a company before creating inventory.')
      return
    }

    if (
      !Number.isFinite(payload.product_price) ||
      !Number.isInteger(payload.product_quantity) ||
      !Number.isSafeInteger(payload.company_id) ||
      payload.company_id <= 0
    ) {
      setError('Enter a valid price and whole-number quantity.')
      return
    }

    setSubmitting(true)

    try {
      const response = await createInventory(payload)

      if (response.status !== 200 || !response.data?.product_id) {
        setError(response.msg || 'Could not create inventory.')
        return
      }

      window.location.assign(`/inventory/${response.data.product_id}`)
    } catch {
      setError('Could not create inventory. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="create-inventory-page">
      <a className="create-back-link" href="/">
        <span aria-hidden="true">←</span> Back to inventory
      </a>

      <header className="create-page-header">
        <p className="inventory-eyebrow">CATALOG / NEW PRODUCT</p>
        <h1>Add inventory</h1>
        <p className="create-page-subtitle">
          Enter the product details to add it to your inventory.
        </p>
      </header>

      <form className="create-inventory-form" onSubmit={handleSubmit}>
        <div className="create-form-grid">
          <label className="create-field">
            <span>Product name</span>
            <input
              required
              value={values.product_name}
              onChange={(event) =>
                updateField('product_name', event.target.value)
              }
            />
          </label>

          <label className="create-field">
            <span>Product model</span>
            <input
              required
              value={values.product_model}
              onChange={(event) =>
                updateField('product_model', event.target.value)
              }
            />
          </label>

          <label className="create-field">
            <span>Price</span>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={values.product_price}
              onChange={(event) =>
                updateField('product_price', event.target.value)
              }
            />
          </label>

          <label className="create-field">
            <span>Currency</span>
            <input
              required
              maxLength={3}
              value={values.currency}
              onChange={(event) => updateField('currency', event.target.value)}
            />
          </label>

          <label className="create-field">
            <span>Quantity</span>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={values.product_quantity}
              onChange={(event) =>
                updateField('product_quantity', event.target.value)
              }
            />
          </label>

          <label className="create-field">
            <span>Company</span>
            <select
              required
              value={values.company_id}
              disabled={companiesLoading || companies.length === 0}
              onChange={(event) =>
                updateField('company_id', event.target.value)
              }
            >
              <option value="">
                {companiesLoading ? 'Loading companies...' : 'Select a company'}
              </option>
              {companies.map((company) => (
                <option
                  key={company.company_id}
                  value={company.company_id}
                >
                  {company.company_name}
                </option>
              ))}
            </select>
            {companyLoadError ? (
              <span className="company-select-message" role="alert">
                {companyLoadError}
              </span>
            ) : !companiesLoading && companies.length === 0 ? (
              <span className="company-select-message">
                No companies found.{' '}
                <a href="/company/create">Add a company</a> first.
              </span>
            ) : null}
          </label>

          <label className="create-field create-field-full">
            <span>Description</span>
            <textarea
              required
              rows={4}
              value={values.product_description}
              onChange={(event) =>
                updateField('product_description', event.target.value)
              }
            />
          </label>
        </div>

        {error && (
          <p className="create-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="create-form-actions">
          <a className="create-cancel-button" href="/">
            Cancel
          </a>
          <button
            className="create-submit-button"
            type="submit"
            disabled={submitting || companiesLoading || companies.length === 0}
          >
            {submitting
              ? 'Creating...'
              : companiesLoading
                ? 'Loading companies...'
                : 'Create inventory'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default CreateInventory
