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
  CInputGroup,
  CInputGroupText,
} from '@coreui/react'
import { useNavigate, useLocation } from 'react-router-dom'
import { api } from '../../../services/api'
import CIcon from '@coreui/icons-react'
import { cilTrash, cilPlus } from '@coreui/icons'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'

const FeaturesForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname.includes('/edit')

  const [formData, setFormData] = useState({
    about_us: [{ title: '', text: '' }],
    why_us: [{ title: '', text: '' }],
  })

  const [featuresId, setFeaturesId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    if (isEditMode) {
      fetchFeaturesData()
    }
  }, [isEditMode])

  const fetchFeaturesData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/features')
      console.log('API Response (Edit):', response)

      if (response && response.data) {
        const featuresData = response.data
        setFeaturesId(featuresData._id)

        // Ensure we have arrays for about_us and why_us
        const aboutUs =
          Array.isArray(featuresData.about_us) &&
          featuresData.about_us.length > 0
            ? featuresData.about_us
            : [{ title: '', text: '' }]

        const whyUs =
          Array.isArray(featuresData.why_us) && featuresData.why_us.length > 0
            ? featuresData.why_us
            : [{ title: '', text: '' }]

        setFormData({
          about_us: aboutUs,
          why_us: whyUs,
        })
      } else {
        setError('No features data found to edit')
      }
    } catch (err) {
      console.error('Error fetching features data:', err)
      setError('Failed to load features data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e, section, index, field) => {
    const { value } = e.target

    setFormData((prevState) => {
      const newItems = [...prevState[section]]
      newItems[index] = { ...newItems[index], [field]: value }
      return { ...prevState, [section]: newItems }
    })
  }

  // New function specifically for React Quill text editor
  const handleRichTextChange = (value, section, index, field) => {
    setFormData((prevState) => {
      const newItems = [...prevState[section]]
      newItems[index] = { ...newItems[index], [field]: value }
      return { ...prevState, [section]: newItems }
    })
  }

  const addItem = (section) => {
    setFormData((prevState) => ({
      ...prevState,
      [section]: [...prevState[section], { title: '', text: '' }],
    }))
  }

  const removeItem = (section, index) => {
    if (formData[section].length <= 1) {
      return // Don't remove the last item
    }

    setFormData((prevState) => ({
      ...prevState,
      [section]: prevState[section].filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      // Validate form data - check for non-empty content
      const validAboutUs = formData.about_us.filter(
        (item) =>
          item.title.trim() && item.text.trim() && item.text.length > 10,
      )
      const validWhyUs = formData.why_us.filter(
        (item) =>
          item.title.trim() && item.text.trim() && item.text.length > 10,
      )

      if (validAboutUs.length === 0) {
        setError('Please add at least one About Us item with title and text')
        setSubmitting(false)
        return
      }

      if (validWhyUs.length === 0) {
        setError('Please add at least one Why Us item with title and text')
        setSubmitting(false)
        return
      }

      // Prepare data for submission - only include valid items
      const dataToSubmit = {
        about_us: validAboutUs,
        why_us: validWhyUs,
      }

      let response

      if (isEditMode) {
        response = await api.patch('/features', dataToSubmit)
        console.log('API Response (Edit):', response)
        setSuccess('Features updated successfully!')
      } else {
        response = await api.post('/features', dataToSubmit)
        setSuccess('Features created successfully!')
      }

      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/home-content/features')
      }, 1500)
    } catch (err) {
      console.error('Error saving features data:', err)
      setError(err.message || 'Failed to save features. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/home-content/features')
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

  const renderItemsSection = (section, title) => {
    return (
      <CCard className="mb-4">
        <CCardHeader>
          <h5>{title}</h5>
        </CCardHeader>
        <CCardBody>
          {formData[section].map((item, index) => (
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
                  onClick={() => removeItem(section, index)}
                  disabled={formData[section].length <= 1}
                >
                  <CIcon icon={cilTrash} />
                </CButton>
              </CCol>
              <CCol md={12} className="mb-3">
                <CFormLabel>Title</CFormLabel>
                <CFormInput
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    handleInputChange(e, section, index, 'title')
                  }
                  required
                />
              </CCol>
              <CCol md={12}>
                <CFormLabel>Text</CFormLabel>
                <CKEditor
                  editor={ClassicEditor}
                  data={item.text}
                  onChange={(event, editor) => {
                    const data = editor.getData()
                    handleRichTextChange(data, section, index, 'text')
                  }}
                  config={{
                    toolbar: [
                      'heading',
                      '|',
                      'bold',
                      'italic',
                      'underline',
                      '|',
                      'bulletedList',
                      'numberedList',
                      '|',
                      'link',
                      'blockQuote',
                      '|',
                      'undo',
                      'redo',
                    ],
                  }}
                />
              </CCol>
            </CRow>
          ))}
          <div className="d-flex justify-content-center">
            <CButton
              color="primary"
              variant="outline"
              onClick={() => addItem(section)}
              className="d-flex align-items-center"
            >
              <CIcon icon={cilPlus} className="me-2" />
              Add {title} Item
            </CButton>
          </div>
        </CCardBody>
      </CCard>
    )
  }

  return (
    <CCard className="mb-4">
      <CCardHeader>
        <h4>{isEditMode ? 'Edit Features' : 'Create Features'}</h4>
      </CCardHeader>
      <CCardBody>
        {error && <CAlert color="danger">{error}</CAlert>}
        {success && <CAlert color="success">{success}</CAlert>}

        <CForm onSubmit={handleSubmit}>
          <CRow>
            <CCol md={12}>
              {renderItemsSection('about_us', 'About Us')}
              {renderItemsSection('why_us', 'Why Us')}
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

export default FeaturesForm
