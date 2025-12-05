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

const InspirationForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname.includes('/edit')

  const [formData, setFormData] = useState({
    page_title: '',
    page_description: '',
    gallery: [{ image: '', text: '' }],
  })

  const [docId, setDocId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    if (isEditMode) {
      fetchData()
    }
  }, [isEditMode])

  const fetchData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/inspiration')
      if (response && response.data) {
        const data = response.data
        setDocId(data._id)
        setFormData({
          page_title: data.page_title || '',
          page_description: data.page_description || '',
          gallery:
            Array.isArray(data.gallery) && data.gallery.length > 0
              ? data.gallery
              : [{ image: '', text: '' }],
        })
      } else {
        setError('No inspiration data found to edit')
      }
    } catch (err) {
      setError('Failed to load inspiration data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleGalleryTextChange = (index, value) => {
    const updated = [...formData.gallery]
    updated[index].text = value
    setFormData({ ...formData, gallery: updated })
  }

  const handleGalleryFileChange = (index, file) => {
    const updated = [...formData.gallery]
    updated[index].file = file
    setFormData({ ...formData, gallery: updated })
  }

  const addGalleryItem = () => {
    setFormData({
      ...formData,
      gallery: [...formData.gallery, { image: '', text: '' }],
    })
  }

  const removeGalleryItem = (index) => {
    const updated = [...formData.gallery]
    updated.splice(index, 1)
    setFormData({
      ...formData,
      gallery: updated.length ? updated : [{ image: '', text: '' }],
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      setSuccess(null)

      const fd = new FormData()
      fd.append('page_title', formData.page_title)
      fd.append('page_description', formData.page_description)
      // send parallel arrays: gallery texts as JSON and files under same field name
      const galleryPayload = formData.gallery.map(({ text, image }) => ({
        text,
        image,
      }))
      fd.append('galleryData', JSON.stringify(galleryPayload))
      formData.gallery.forEach((item) => {
        if (item.file) {
          fd.append('gallery', item.file)
        }
      })

      if (isEditMode) {
        await api.patchWithFile('/inspiration', fd)
        setSuccess('Inspiration updated successfully')
      } else {
        await api.postWithFile('/inspiration', fd)
        setSuccess('Inspiration created successfully')
      }

      setTimeout(() => navigate('/home-content/inspiration'), 800)
    } catch (err) {
      setError('Failed to submit. Please check inputs and try again.')
    } finally {
      setSubmitting(false)
    }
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
        <strong>{isEditMode ? 'Edit' : 'Create'} Inspiration</strong>
      </CCardHeader>
      <CCardBody>
        {error && <CAlert color="danger">{error}</CAlert>}
        {success && <CAlert color="success">{success}</CAlert>}
        <CForm onSubmit={handleSubmit}>
          <CRow className="mb-3">
            <CCol md={6}>
              <CFormLabel>Page Title</CFormLabel>
              <CFormInput
                name="page_title"
                value={formData.page_title}
                onChange={handleInputChange}
                required
              />
            </CCol>
            <CCol md={6}>
              <CFormLabel>Page Description</CFormLabel>
              <CFormInput
                name="page_description"
                value={formData.page_description}
                onChange={handleInputChange}
                required
              />
            </CCol>
          </CRow>

          {formData.gallery.map((item, index) => (
            <CRow key={index} className="mb-3">
              <CCol md={6}>
                <CFormLabel>Gallery Text</CFormLabel>
                <CFormTextarea
                  rows={2}
                  value={item.text}
                  onChange={(e) =>
                    handleGalleryTextChange(index, e.target.value)
                  }
                />
              </CCol>
              <CCol md={4}>
                <CFormLabel>Gallery Image</CFormLabel>
                <CFormInput
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleGalleryFileChange(index, e.target.files[0])
                  }
                />
              </CCol>
              <CCol md={2} className="d-flex align-items-end">
                <CButton
                  color="danger"
                  type="button"
                  onClick={() => removeGalleryItem(index)}
                >
                  Remove
                </CButton>
              </CCol>
            </CRow>
          ))}

          <CRow className="mb-3">
            <CCol>
              <CButton
                color="secondary"
                type="button"
                onClick={addGalleryItem}
                className="me-2"
              >
                Add Gallery Item
              </CButton>
              <CButton color="primary" type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save'}
              </CButton>
            </CCol>
          </CRow>
        </CForm>
      </CCardBody>
    </CCard>
  )
}

export default InspirationForm
