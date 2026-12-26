import { useState, type FormEvent } from 'react'
import {
  createCompany,
  type CompanyCreateRequest,
} from '../../services/company'
import './CreateCompany.css'

interface CompanyFormValues {
  company_name: string
  company_description: string
  company_address: string
  company_email: string
  company_phone: string
  company_gst_number: string
  company_pan_number: string
  company_website: string
  company_logo_url: string
  company_status: string
  company_cin_number: string
  company_industry: string
}

const INITIAL_VALUES: CompanyFormValues = {
  company_name: '',
  company_description: '',
  company_address: '',
  company_email: '',
  company_phone: '',
  company_gst_number: '',
  company_pan_number: '',
  company_website: '',
  company_logo_url: '',
  company_status: '',
  company_cin_number: '',
  company_industry: '',
}

function CreateCompany() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function updateField(field: keyof CompanyFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const companyName = values.company_name.trim()
    if (!companyName) {
      setError('Company name is required.')
      return
    }

    const optionalFields = {
      company_description: values.company_description,
      company_address: values.company_address,
      company_email: values.company_email,
      company_phone: values.company_phone,
      company_gst_number: values.company_gst_number,
      company_pan_number: values.company_pan_number,
      company_website: values.company_website,
      company_logo_url: values.company_logo_url,
      company_status: values.company_status,
      company_cin_number: values.company_cin_number,
      company_industry: values.company_industry,
    }
    const payload: CompanyCreateRequest = {
      company_name: companyName,
      ...Object.fromEntries(
        Object.entries(optionalFields).map(([field, value]) => [
          field,
          value.trim() || null,
        ]),
      ),
    }

    setSubmitting(true)

    try {
      const response = await createCompany(payload)

      if (response.status !== 200 || !response.data) {
        setError(response.msg || 'Could not create company.')
        return
      }

      window.location.assign('/company')
    } catch {
      setError('Could not create company. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="create-company-page">
      <a className="company-back-link" href="/company">
        <span aria-hidden="true">←</span> Back to companies
      </a>

      <header className="create-company-header">
        <p className="company-eyebrow">WORKSPACE / NEW COMPANY</p>
        <h1>Add company</h1>
        <p className="create-company-subtitle">
          Enter the company details to add it to your workspace.
        </p>
      </header>

      <form className="create-company-form" onSubmit={handleSubmit}>
        <div className="create-company-grid">
          <label className="create-company-field">
            <span>Company name *</span>
            <input
              required
              value={values.company_name}
              onChange={(event) =>
                updateField('company_name', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>Industry</span>
            <input
              value={values.company_industry}
              onChange={(event) =>
                updateField('company_industry', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>Email</span>
            <input
              type="email"
              value={values.company_email}
              onChange={(event) =>
                updateField('company_email', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>Phone</span>
            <input
              type="tel"
              value={values.company_phone}
              onChange={(event) =>
                updateField('company_phone', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>Address</span>
            <input
              value={values.company_address}
              onChange={(event) =>
                updateField('company_address', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>Status</span>
            <input
              value={values.company_status}
              onChange={(event) =>
                updateField('company_status', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>GST number</span>
            <input
              value={values.company_gst_number}
              onChange={(event) =>
                updateField('company_gst_number', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>PAN number</span>
            <input
              value={values.company_pan_number}
              onChange={(event) =>
                updateField('company_pan_number', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>CIN number</span>
            <input
              value={values.company_cin_number}
              onChange={(event) =>
                updateField('company_cin_number', event.target.value)
              }
            />
          </label>

          <label className="create-company-field">
            <span>Website</span>
            <input
              type="url"
              value={values.company_website}
              onChange={(event) =>
                updateField('company_website', event.target.value)
              }
            />
          </label>

          <label className="create-company-field create-company-field-full">
            <span>Logo URL</span>
            <input
              type="url"
              value={values.company_logo_url}
              onChange={(event) =>
                updateField('company_logo_url', event.target.value)
              }
            />
          </label>

          <label className="create-company-field create-company-field-full">
            <span>Description</span>
            <textarea
              rows={4}
              value={values.company_description}
              onChange={(event) =>
                updateField('company_description', event.target.value)
              }
            />
          </label>
        </div>

        {error && (
          <p className="create-company-error" role="alert">
            {error}
          </p>
        )}

        <div className="create-company-actions">
          <a className="company-cancel-button" href="/company">
            Cancel
          </a>
          <button
            className="company-submit-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create company'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default CreateCompany
