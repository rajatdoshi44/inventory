import { useEffect, useState } from 'react'
import { listUsers, type User } from '../../services/users'
import './UserList.css'

const PAGE_SIZE = 10

function UserList() {
  const [users, setUsers] = useState<User[]>([])
  const [page, setPage] = useState(1)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadUsers() {
      setLoading(true)
      setError('')

      try {
        const response = await listUsers((page - 1) * PAGE_SIZE, PAGE_SIZE + 1)

        if (ignore) return

        if (response.status !== 200 || !Array.isArray(response.data)) {
          setError(response.msg || 'Could not load users.')
          setUsers([])
          setHasNextPage(false)
          return
        }

        setUsers(response.data.slice(0, PAGE_SIZE))
        setHasNextPage(response.data.length > PAGE_SIZE)
      } catch {
        if (ignore) return
        setError('Could not load users. Please try again.')
        setUsers([])
        setHasNextPage(false)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    void loadUsers()

    return () => {
      ignore = true
    }
  }, [page])

  return (
    <main className="users-page">
      <header className="users-page-header">
        <div>
          <p className="users-eyebrow">WORKSPACE</p>
          <h1>Users</h1>
          <p className="users-subtitle">
            Manage the users who can access your workspace.
          </p>
        </div>
        <a className="users-add-button" href="/users/create">
          <span aria-hidden="true">+</span>
          Add user
        </a>
      </header>

      <section className="users-card" aria-label="User list">
        {error ? (
          <div className="users-message users-error" role="alert">
            {error}
          </div>
        ) : (
          <div className="users-table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col">Role</th>
                  <th scope="col">Mobile</th>
                  <th scope="col">Location</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="users-message" colSpan={5}>
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td className="users-message" colSpan={5}>
                      No users to show yet.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.user_id}>
                      <td>
                        <div className="users-name">{user.user_name}</div>
                        <div className="users-email">{user.user_email}</div>
                      </td>
                      <td>
                        <span className="users-role">{user.user_role}</span>
                      </td>
                      <td>{user.mobile_number || '—'}</td>
                      <td>
                        {[user.city, user.state].filter(Boolean).join(', ') ||
                          '—'}
                      </td>
                      <td>{user.user_status || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <footer className="users-pagination">
          <span>
            {users.length === 0
              ? 'Showing 0 users'
              : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + users.length} users`}
          </span>
          <div className="users-pagination-actions">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!hasNextPage || loading}
            >
              Next
            </button>
          </div>
        </footer>
      </section>
    </main>
  )
}

export default UserList
