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
import CIcon from '@coreui/icons-react'
import { cilTrash, cilPlus } from '@coreui/icons'

const AboutUsForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname.includes('/edit')

  const [formData, setFormData] = useState({
    about_us: [{ title: '', text: '' }],
  })

  const [aboutUsId, setAboutUsId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    if (isEditMode) {
      fetchAboutUsData()
    }
  }, [isEditMode])

  const fetchAboutUsData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/about-us')
      console.log('API Response (Edit):', response)

      if (response && response.data) {
        const aboutUsData = response.data
        setAboutUsId(aboutUsData._id)

        // Ensure we have an array for about_us
        const aboutUs =
          Array.isArray(aboutUsData.about_us) && aboutUsData.about_us.length > 0
            ? aboutUsData.about_us
            : [{ title: '', text: '' }]

        setFormData({
          about_us: aboutUs,
        })
      } else {
        setError('No about us data found to edit')
      }
    } catch (err) {
      console.error('Error fetching about us data:', err)
      setError('Failed to load about us data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e, index, field) => {
    const { value } = e.target

    setFormData((prevState) => {
      const newItems = [...prevState.about_us]
      newItems[index] = { ...newItems[index], [field]: value }
      return { ...prevState, about_us: newItems }
    })
  }

  const addItem = () => {
    setFormData((prevState) => ({
      ...prevState,
      about_us: [...prevState.about_us, { title: '', text: '' }],
    }))
  }

  const removeItem = (index) => {
    if (formData.about_us.length <= 1) {
      return // Don't remove the last item
    }

    setFormData((prevState) => ({
      ...prevState,
      about_us: prevState.about_us.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      // Validate form data
      const validAboutUs = formData.about_us.filter(
        (item) => item.title.trim() && item.text.trim(),
      )

      if (validAboutUs.length === 0) {
        setError('Please add at least one About Us item with title and text')
        setSubmitting(false)
        return
      }

      // Prepare data for submission - only include valid items
      const dataToSubmit = {
        about_us: validAboutUs,
      }

      let response

      if (isEditMode) {
        response = await api.patch('/about-us', dataToSubmit)
        console.log('API Response (Edit):', response)
        setSuccess('About Us section updated successfully!')
      } else {
        response = await api.post('/about-us', dataToSubmit)
        setSuccess('About Us section created successfully!')
      }

      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/home-content/about-us')
      }, 1500)
    } catch (err) {
      console.error('Error saving about us data:', err)
      setError(
        err.message || 'Failed to save about us section. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/home-content/about-us')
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
        <h4>
          {isEditMode ? 'Edit About Us Section' : 'Create About Us Section'}
        </h4>
      </CCardHeader>
      <CCardBody>
        {error && <CAlert color="danger">{error}</CAlert>}
        {success && <CAlert color="success">{success}</CAlert>}

        <CForm onSubmit={handleSubmit}>
          <CCard className="mb-4">
            <CCardHeader>
              <h5>About Us Content</h5>
            </CCardHeader>
            <CCardBody>
              {formData.about_us.map((item, index) => (
                <CRow key={index} className="mb-4">
                  <CCol
                    md={12}
                    className="d-flex justify-content-between align-items-center mb-2"
                  >
                    <h6>Item {index + 1}</h6>
                    <CButton
                      color="danger"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeItem(index)}
                      disabled={formData.about_us.length <= 1}
                    >
                      <CIcon icon={cilTrash} />
                    </CButton>
                  </CCol>
                  <CCol md={12} className="mb-3">
                    <CFormLabel>Title</CFormLabel>
                    <CFormInput
                      type="text"
                      value={item.title}
                      onChange={(e) => handleInputChange(e, index, 'title')}
                      required
                    />
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel>Text</CFormLabel>
                    <CFormTextarea
                      rows={3}
                      value={item.text}
                      onChange={(e) => handleInputChange(e, index, 'text')}
                      required
                    />
                  </CCol>
                </CRow>
              ))}
              <div className="d-flex justify-content-center">
                <CButton
                  color="primary"
                  variant="outline"
                  onClick={addItem}
                  className="d-flex align-items-center"
                >
                  <CIcon icon={cilPlus} className="me-2" />
                  Add About Us Item
                </CButton>
              </div>
            </CCardBody>
          </CCard>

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

export default AboutUsForm
