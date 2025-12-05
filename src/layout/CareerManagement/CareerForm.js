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
  CImage,
} from '@coreui/react'
import { useNavigate, useLocation } from 'react-router-dom'
import { api } from '../../services/api'
import { BASE_URL } from '../../config'

const CareerForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname.includes('/edit')

  const [formData, setFormData] = useState({
    title: '',
    slogan: '',
    description: '',
    image: '',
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
          image: careerData.image || '',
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

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Allow larger file sizes - removed size limit

      // Create an image element to resize the image
      const img = new Image()
      const reader = new FileReader()

      reader.onload = (e) => {
        img.onload = () => {
          // Create a canvas to resize the image
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          // Resize if width is greater than 800px
          if (width > 800) {
            height = Math.round((height * 800) / width)
            width = 800
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)

          // Get the resized image as a data URL with reduced quality
          const resizedImageUrl = canvas.toDataURL('image/jpeg', 0.7)

          setFormData({
            ...formData,
            image: resizedImageUrl,
          })
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    }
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

      // Create FormData for file upload
      const formDataObj = new FormData()
      formDataObj.append('title', formData.title)
      formDataObj.append('slogan', formData.slogan)
      formDataObj.append('description', formData.description)

      // Handle image if it exists and is in data URL format
      if (formData.image && formData.image.startsWith('data:image')) {
        try {
          // Convert data URL to Blob
          const fetchResponse = await fetch(formData.image)
          const blob = await fetchResponse.blob()

          // Create a File object instead of just a blob
          const imageFile = new File([blob], 'career-image.jpg', {
            type: 'image/jpeg',
          })
          formDataObj.append('image', imageFile)

          console.log(
            'Image appended to FormData:',
            imageFile.name,
            imageFile.type,
            imageFile.size,
          )
        } catch (err) {
          console.error('Error processing image:', err)
        }
      }

      if (isEditMode) {
        response = await api.patchWithFile('/career', formDataObj)
        console.log('API Response (Edit):', response)
        setSuccess('Career section updated successfully!')
      } else {
        response = await api.postWithFile('/career', formDataObj)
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

              <div className="mb-3">
                <CFormLabel htmlFor="image">Image</CFormLabel>
                <CFormInput
                  type="file"
                  id="image"
                  name="image"
                  onChange={handleFileChange}
                  accept="image/*"
                />
                {formData.image && (
                  <div className="mt-2">
                    <CImage
                      src={
                        formData.image.startsWith('data:')
                          ? formData.image
                          : `${BASE_URL}/${formData.image}`
                      }
                      width={200}
                      className="img-thumbnail"
                      alt="Preview"
                    />
                  </div>
                )}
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
