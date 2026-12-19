import { useEffect, useState } from 'react'
import './App.css'
import axios from 'axios'

const API_BASE_URL = 'https://student-management-backend-ed2u.onrender.com/students'

function App() {
  const [students, setStudents] = useState([])
  const [studentId, setStudentId] = useState('')
  const [studentName, setStudentName] = useState('')
  const [studentCourse, setStudentCourse] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)

  function getErrorMessage(error) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') {
      return detail
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg).join(', ')
    }
    return error.message || 'Something went wrong. Please check if the backend is running.'
  }

  async function fetchAllStudents() {
    try {
      const response = await axios.get(API_BASE_URL)
      setStudents(response.data)
    } catch (error) {
      setMessage({ type: 'error', text: getErrorMessage(error) })
    }
  }

  useEffect(() => {
    let isMounted = true

    async function loadStudents() {
      try {
        const response = await axios.get(API_BASE_URL)
        if (isMounted) {
          setStudents(response.data)
        }
      } catch (error) {
        if (isMounted) {
          const detail = error.response?.data?.detail
          setMessage({
            type: 'error',
            text: typeof detail === 'string'
              ? detail
              : error.message || 'Failed to fetch students.',
          })
        }
      }
    }

    loadStudents()
    return () => {
      isMounted = false
    }
  }, [])

  function resetForm() {
    setStudentId('')
    setStudentName('')
    setStudentCourse('')
    setEditingId(null)
  }

  async function submitForm(event) {
    event.preventDefault()
    setMessage(null)

    const parsedId = Number(studentId)
    const trimmedName = studentName.trim()
    const trimmedCourse = studentCourse.trim()

    if (!studentId || !Number.isInteger(parsedId)) {
      setMessage({ type: 'error', text: 'Please enter a valid integer Student ID.' })
      return
    }
    if (!trimmedName || !trimmedCourse) {
      setMessage({ type: 'error', text: 'Please enter both Student Name and Course.' })
      return
    }

    const payload = {
      id: parsedId,
      name: trimmedName,
      course: trimmedCourse,
    }

    setLoading(true)
    try {
      let response
      if (editingId !== null) {
        response = await axios.put(`${API_BASE_URL}/${editingId}`, payload)
      } else {
        response = await axios.post(API_BASE_URL, payload)
      }
      setMessage({ type: 'success', text: response.data.detail })
      resetForm()
      await fetchAllStudents()
    } catch (error) {
      setMessage({ type: 'error', text: getErrorMessage(error) })
    } finally {
      setLoading(false)
    }
  }

  function editData(student) {
    setEditingId(student.id)
    setStudentId(String(student.id))
    setStudentName(student.name)
    setStudentCourse(student.course)
    setMessage(null)
  }

  async function deleteStudent(id) {
    setMessage(null)
    try {
      const response = await axios.delete(`${API_BASE_URL}/${id}`)
      if (editingId === id) {
        resetForm()
      }
      setMessage({ type: 'success', text: response.data.detail })
      await fetchAllStudents()
    } catch (error) {
      setMessage({ type: 'error', text: getErrorMessage(error) })
    }
  }

  return (
    <div className='container'>
      <h1>Student Management System</h1>

      {message && (
        <div className={`status-message ${message.type}`}>
          <span>{message.text}</span>
          <button
            type='button'
            className='dismiss-btn'
            onClick={() => setMessage(null)}
            aria-label='Dismiss message'
          >
            &times;
          </button>
        </div>
      )}

      <form className='student-form' onSubmit={submitForm}>
        <input
          type='number'
          placeholder='Enter Student ID'
          value={studentId}
          onChange={(event) => setStudentId(event.target.value)}
        />
        <input
          type='text'
          placeholder='Enter Student Name'
          value={studentName}
          onChange={(event) => setStudentName(event.target.value)}
        />
        <input
          type='text'
          placeholder='Enter Student Course'
          value={studentCourse}
          onChange={(event) => setStudentCourse(event.target.value)}
        />
        <button type='submit' disabled={loading}>
          {editingId !== null ? 'Update' : 'Submit'}
        </button>
        {editingId !== null && (
          <button type='button' className='cancel-btn' onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Course</th>
            <th>Edit</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan='5' className='empty-row'>
                No students found.
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student.id}>
                <td>{student.id}</td>
                <td>{student.name}</td>
                <td>{student.course}</td>
                <td>
                  <button
                    type='button'
                    className='edit-btn'
                    onClick={() => editData(student)}
                  >
                    Edit
                  </button>
                </td>
                <td>
                  <button
                    type='button'
                    className='delete-btn'
                    onClick={() => deleteStudent(student.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default App
