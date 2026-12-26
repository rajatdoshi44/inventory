import { useState, type FormEvent } from 'react'
import {
  createUser,
  type UserCreateRequest,
  type UserRole,
} from '../../services/users'
import './CreateUser.css'

interface UserFormValues {
  user_name: string
  user_email: string
  user_password: string
  user_role: UserRole
  mobile_number: string
  state: string
  city: string
  pincode: string
  address: string
  user_status: string
}

const INITIAL_VALUES: UserFormValues = {
  user_name: '',
  user_email: '',
  user_password: '',
  user_role: 'users',
  mobile_number: '',
  state: '',
  city: '',
  pincode: '',
  address: '',
  user_status: '',
}

function CreateUser() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function updateField(field: keyof UserFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const userName = values.user_name.trim()
    const userEmail = values.user_email.trim()
    if (!userName || !userEmail || !values.user_password) {
      setError('Name, email, and password are required.')
      return
    }

    const optionalValue = (value: string) => value.trim() || null
    const payload: UserCreateRequest = {
      user_name: userName,
      user_email: userEmail,
      user_password: values.user_password,
      user_role: values.user_role,
      mobile_number: optionalValue(values.mobile_number),
      state: optionalValue(values.state),
      city: optionalValue(values.city),
      pincode: optionalValue(values.pincode),
      address: optionalValue(values.address),
      user_status: optionalValue(values.user_status),
    }

    setSubmitting(true)

    try {
      const response = await createUser(payload)

      if (response.status !== 201 || !response.data?.user_id) {
        setError(response.msg || 'Could not create user.')
        return
      }

      window.location.assign('/users')
    } catch {
      setError('Could not create user. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="create-user-page">
      <a className="user-back-link" href="/users">
        <span aria-hidden="true">←</span> Back to users
      </a>

      <header className="create-user-header">
        <p className="users-eyebrow">WORKSPACE / NEW USER</p>
        <h1>Add user</h1>
        <p className="create-user-subtitle">
          Add a user and set their workspace role.
        </p>
      </header>

      <form className="create-user-form" onSubmit={handleSubmit}>
        <div className="create-user-grid">
          <label className="create-user-field">
            <span>Name *</span>
            <input
              autoComplete="name"
              required
              value={values.user_name}
              onChange={(event) => updateField('user_name', event.target.value)}
            />
          </label>

          <label className="create-user-field">
            <span>Email *</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={values.user_email}
              onChange={(event) =>
                updateField('user_email', event.target.value)
              }
            />
          </label>

          <label className="create-user-field">
            <span>Password *</span>
            <input
              type="password"
              autoComplete="new-password"
              required
              value={values.user_password}
              onChange={(event) =>
                updateField('user_password', event.target.value)
              }
            />
          </label>

          <label className="create-user-field">
            <span>Role</span>
            <select
              value={values.user_role}
              onChange={(event) => {
                const role = event.target.value
                if (role === 'admin' || role === 'users') {
                  updateField('user_role', role)
                }
              }}
            >
              <option value="users">User</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <label className="create-user-field">
            <span>Mobile number</span>
            <input
              type="tel"
              autoComplete="tel"
              value={values.mobile_number}
              onChange={(event) =>
                updateField('mobile_number', event.target.value)
              }
            />
          </label>

          <label className="create-user-field">
            <span>Status</span>
            <input
              value={values.user_status}
              onChange={(event) =>
                updateField('user_status', event.target.value)
              }
            />
          </label>

          <label className="create-user-field">
            <span>City</span>
            <input
              autoComplete="address-level2"
              value={values.city}
              onChange={(event) => updateField('city', event.target.value)}
            />
          </label>

          <label className="create-user-field">
            <span>State</span>
            <input
              autoComplete="address-level1"
              value={values.state}
              onChange={(event) => updateField('state', event.target.value)}
            />
          </label>

          <label className="create-user-field">
            <span>Pincode</span>
            <input
              autoComplete="postal-code"
              value={values.pincode}
              onChange={(event) => updateField('pincode', event.target.value)}
            />
          </label>

          <label className="create-user-field create-user-field-full">
            <span>Address</span>
            <textarea
              autoComplete="street-address"
              rows={3}
              value={values.address}
              onChange={(event) => updateField('address', event.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className="create-user-error" role="alert">
            {error}
          </p>
        )}

        <div className="create-user-actions">
          <a className="user-cancel-button" href="/users">
            Cancel
          </a>
          <button
            className="user-submit-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create user'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default CreateUser
