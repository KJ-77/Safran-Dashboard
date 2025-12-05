import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CForm,
  CFormLabel,
  CFormInput,
  CFormTextarea,
  CButton,
  CSpinner,
  CAlert,
} from '@coreui/react'
import { useNavigate, useLocation } from 'react-router-dom'
import { api } from '../../../services/api'

const CareerForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname.includes('/edit')

  const [formData, setFormData] = useState({
    title: '',
    slogan: '',
    description: '',
  })

  const [careerId, setCareerId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    if (isEditMode) {
      fetchCareerData()
    }
  }, [isEditMode])

  const fetchCareerData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/career')
      console.log('API Response (Edit):', response)

      if (response && response.data) {
        const careerData = response.data
        setCareerId(careerData._id)

        setFormData({
          title: careerData.title || '',
          slogan: careerData.slogan || '',
          description: careerData.description || '',
        })
      } else {
        setError('No career data found to edit')
      }
    } catch (err) {
      console.error('Error fetching career data:', err)
      setError('Failed to load career section data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      // Validate form data
      if (!formData.title.trim()) {
        setError('Title is required')
        setSubmitting(false)
        return
      }

      if (!formData.slogan.trim()) {
        setError('Slogan is required')
        setSubmitting(false)
        return
      }

      if (!formData.description.trim()) {
        setError('Description is required')
        setSubmitting(false)
        return
      }

      let response

      if (isEditMode) {
        response = await api.patch('/career', formData)
        console.log('API Response (Edit):', response)
        setSuccess('Career section updated successfully!')
      } else {
        response = await api.post('/career', formData)
        setSuccess('Career section created successfully!')
      }

      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/career')
      }, 1500)
    } catch (err) {
      console.error('Error saving career data:', err)
      setError(
        err.message || 'Failed to save career section. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/career')
  }

  if (loading) {
    return (
      <CCard className="mb-4">
        <CCardBody
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: '300px' }}
        >
          <CSpinner color="primary" />
        </CCardBody>
      </CCard>
    )
  }

  return (
    <CCard className="mb-4">
      <CCardHeader>
        <h4>{isEditMode ? 'Edit Career Section' : 'Create Career Section'}</h4>
      </CCardHeader>
      <CCardBody>
        {error && <CAlert color="danger">{error}</CAlert>}
        {success && <CAlert color="success">{success}</CAlert>}

        <CForm onSubmit={handleSubmit}>
          <CRow>
            <CCol md={12}>
              <div className="mb-3">
                <CFormLabel htmlFor="title">Title</CFormLabel>
                <CFormInput
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-3">
                <CFormLabel htmlFor="slogan">Slogan</CFormLabel>
                <CFormInput
                  type="text"
                  id="slogan"
                  name="slogan"
                  value={formData.slogan}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-3">
                <CFormLabel htmlFor="description">Description</CFormLabel>
                <CFormTextarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={5}
                  required
                />
              </div>
            </CCol>
          </CRow>

          <div className="d-flex gap-2">
            <CButton type="submit" color="primary" disabled={submitting}>
              {submitting ? (
                <CSpinner size="sm" />
              ) : isEditMode ? (
                'Update'
              ) : (
                'Create'
              )}
            </CButton>
            <CButton type="button" color="secondary" onClick={handleCancel}>
              Cancel
            </CButton>
          </div>
        </CForm>
      </CCardBody>
    </CCard>
  )
}

export default CareerForm
