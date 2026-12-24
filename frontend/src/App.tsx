
import { useEffect, useState } from 'react'
import './App.css'

interface User {
  id: number
  name: string
  email: string
}

interface ApiResponse {
  status: string
  data: User[]
}

function App() {
  const [users, setUsers] = useState<User[]>([])

  // Create User States
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Edit User States
  const [editId, setEditId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')

  // General States
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Fetch Users
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) {
        throw new Error('Unable to fetch users')
      }

      const result: ApiResponse = await response.json()
      setUsers(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // Create User
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to create user'
        )
      }

      setUsers((currentUsers) => [...currentUsers, result.data])

      setName('')
      setEmail('')
      setPassword('')

      setMessage('User created successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  // Select User for Editing
  const handleEdit = (user: User) => {
    setEditId(user.id)
    setEditName(user.name)
    setEditEmail(user.email)

    setError('')
    setMessage('')
  }

  // Update User
  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (editId === null) return

    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(`/api/users/${editId}`, {
        method: 'PUT',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editName,
          email: editEmail,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to update user'
        )
      }

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === editId ? result.data : user
        )
      )

      setEditId(null)
      setEditName('')
      setEditEmail('')

      setMessage('User updated successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  // Cancel Editing
  const handleCancelEdit = () => {
    setEditId(null)
    setEditName('')
    setEditEmail('')
    setError('')
    setMessage('')
  }

  // Delete User
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this user?'
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')
    setMessage('')

    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to delete user'
        )
      }

      setUsers((currentUsers) =>
        currentUsers.filter((user) => user.id !== id)
      )

      if (editId === id) {
        setEditId(null)
        setEditName('')
        setEditEmail('')
      }

      setMessage('User deleted successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main style={{
      fontFamily: 'Arial, sans-serif',
      maxWidth: '1000px',
      margin: '50px auto',
      padding: '30px',
    }}>

      {/* Application Header */}
      <header style={{ textAlign: 'center' }}>
        <h1>Full-Stack User Management System</h1>

        <p>
          Built with React, Laravel, MySQL and Docker
        </p>

        <p style={{ color: '#666' }}>
          A Dockerized Full-Stack Web Application with RESTful API
        </p>
      </header>

      <hr />

      {/* Create User Section */}
      <section>
        <h2>Create New User</h2>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label>Name</label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name"
              required
              style={{
                width: '100%',
                padding: '10px',
                marginTop: '5px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              required
              style={{
                width: '100%',
                padding: '10px',
                marginTop: '5px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (minimum 8 characters)"
              minLength={8}
              required
              style={{
                width: '100%',
                padding: '10px',
                marginTop: '5px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </section>

      {/* Edit User Section */}
      {editId !== null && (
        <>
          <hr />

          <section>
            <h2>Edit User (ID: {editId})</h2>

            <form onSubmit={handleUpdate}>
              <div style={{ marginBottom: '15px' }}>
                <label>Name</label>

                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginTop: '5px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label>Email</label>

                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginTop: '5px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <button type="submit" disabled={submitting}>
                {submitting ? 'Updating...' : 'Update User'}
              </button>

              <button
                type="button"
                onClick={handleCancelEdit}
                style={{ marginLeft: '10px' }}
              >
                Cancel
              </button>
            </form>
          </section>
        </>
      )}

      {/* Success and Error Messages */}
      {message && (
        <p style={{ color: 'green', fontWeight: 'bold' }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: 'red', fontWeight: 'bold' }}>
          {error}
        </p>
      )}

      <hr />

      {/* Users Table */}
      <section>
        <h2>MySQL Database Users</h2>

        {loading ? (
          <p>Loading users...</p>
        ) : (
          <>
            <p>
              Total Users: <strong>{users.length}</strong>
            </p>

            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#f2f2f2' }}>
                    <th style={{ padding: '12px' }}>ID</th>
                    <th style={{ padding: '12px' }}>Name</th>
                    <th style={{ padding: '12px' }}>Email</th>
                    <th style={{ padding: '12px' }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td style={{ padding: '12px' }}>
                        {user.id}
                      </td>

                      <td style={{ padding: '12px' }}>
                        {user.name}
                      </td>

                      <td style={{ padding: '12px' }}>
                        {user.email}
                      </td>

                      <td style={{ padding: '12px' }}>
                        <button
                          type="button"
                          onClick={() => handleEdit(user)}
                          disabled={submitting || deletingId !== null}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(user.id)}
                          disabled={deletingId !== null || submitting}
                          style={{
                            marginLeft: '8px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            padding: '6px 12px',
                            cursor: 'pointer',
                          }}
                        >
                          {deletingId === user.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {users.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        style={{ padding: '15px', textAlign: 'center' }}
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <hr />

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        color: '#777',
        marginTop: '30px',
        fontSize: '13px',
      }}>
        <p>
          Full-Stack User Management System
        </p>

        <p>
          React | Laravel | MySQL | Docker
        </p>
      </footer>

    </main>
  )
}

export default App
