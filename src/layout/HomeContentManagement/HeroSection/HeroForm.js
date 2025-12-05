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
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { api } from '../../../services/api'
import { BASE_URL } from '../../../config'

const HeroForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname.includes('/edit')

  const [formData, setFormData] = useState({
    slogan: '',
    about_us: {
      title: '',
      description: '',
    },
  })

  const [heroId, setHeroId] = useState(null)
  const [bannerFile, setBannerFile] = useState(null)
  const [logoFile, setLogoFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')
  const [logoPreview, setLogoPreview] = useState('')

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    if (isEditMode) {
      fetchHeroData()
    }
  }, [isEditMode])

  const fetchHeroData = async () => {
    try {
      setLoading(true)
      // Get all hero data and use the first one
      const response = await api.get('/home-hero')
      console.log('API Response (Edit):', response)

      // Check if response has the expected structure
      if (response && response.data && response.data.length > 0) {
        const heroData = response.data[0]
        setHeroId(heroData._id)

        setFormData({
          slogan: heroData.slogan,
          about_us: {
            title: heroData.about_us.title,
            description: heroData.about_us.description,
          },
        })

        setBannerPreview(`${BASE_URL}/${heroData.banner}`)
        setLogoPreview(`${BASE_URL}/${heroData.logo}`)
      } else {
        setError('No hero data found to edit')
      }
    } catch (err) {
      console.error('Error fetching hero data:', err)
      setError('Failed to load hero section data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    if (name.startsWith('about_us.')) {
      const field = name.split('.')[1]
      setFormData({
        ...formData,
        about_us: {
          ...formData.about_us,
          [field]: value,
        },
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleFileChange = (e) => {
    const { name, files } = e.target

    if (name === 'banner') {
      if (files[0]) {
        setBannerFile(files[0])
        setBannerPreview(URL.createObjectURL(files[0]))
      }
    } else if (name === 'logo') {
      if (files[0]) {
        setLogoFile(files[0])
        setLogoPreview(URL.createObjectURL(files[0]))
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      const formDataToSend = new FormData()
      formDataToSend.append('slogan', formData.slogan)
      formDataToSend.append('about_us', JSON.stringify(formData.about_us))

      // For create mode, both files are required
      if (!isEditMode && (!bannerFile || !logoFile)) {
        setError(
          'Both banner and logo images are required for creating a new hero section.',
        )
        setSubmitting(false)
        return
      }

      // Add files if they exist
      if (bannerFile) {
        formDataToSend.append('banner', bannerFile)
      }

      if (logoFile) {
        formDataToSend.append('logo', logoFile)
      }

      let response

      if (isEditMode) {
        if (!heroId) {
          setError('Cannot update: Missing hero data ID')
          setSubmitting(false)
          return
        }

        // Use PATCH request with the ID parameter for updates
        // The backend route is PATCH /home-hero/:id
        response = await api.patchWithFile(
          `/home-hero/${heroId}`,
          formDataToSend,
        )
        console.log('API Response (Edit):', response)
        setSuccess('Hero section updated successfully!')
      } else {
        response = await api.postWithFile('/home-hero', formDataToSend)
        setSuccess('Hero section created successfully!')
      }

      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/home-content/hero')
      }, 1500)
    } catch (err) {
      console.error('Error saving hero data:', err)
      setError(err.message || 'Failed to save hero section. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/home-content/hero')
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
        <h4>{isEditMode ? 'Edit Hero Section' : 'Create Hero Section'}</h4>
      </CCardHeader>
      <CCardBody>
        {error && <CAlert color="danger">{error}</CAlert>}
        {success && <CAlert color="success">{success}</CAlert>}

        <CForm onSubmit={handleSubmit}>
          <CRow className="mb-3">
            <CCol md={6}>
              <div className="mb-3">
                <CFormLabel htmlFor="banner">Banner Image</CFormLabel>
                <CFormInput
                  type="file"
                  id="banner"
                  name="banner"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <small className="form-text text-muted">
                  {isEditMode
                    ? 'Leave empty to keep the current image'
                    : 'Required'}
                </small>
                {bannerPreview && (
                  <div className="mt-2">
                    <CImage
                      src={`${bannerPreview}`}
                      alt="Banner Preview"
                      className="img-fluid"
                      style={{ maxHeight: '150px' }}
                    />
                  </div>
                )}
              </div>

              <div className="mb-3">
                <CFormLabel htmlFor="logo">Logo Image</CFormLabel>
                <CFormInput
                  type="file"
                  id="logo"
                  name="logo"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <small className="form-text text-muted">
                  {isEditMode
                    ? 'Leave empty to keep the current image'
                    : 'Required'}
                </small>
                {logoPreview && (
                  <div className="mt-2">
                    <CImage
                      src={logoPreview}
                      alt="Logo Preview"
                      className="img-fluid"
                      style={{ maxHeight: '100px' }}
                    />
                  </div>
                )}
              </div>
            </CCol>

            <CCol md={6}>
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
                <CFormLabel htmlFor="about_us.title">About Us Title</CFormLabel>
                <CFormInput
                  type="text"
                  id="about_us.title"
                  name="about_us.title"
                  value={formData.about_us.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-3">
                <CFormLabel htmlFor="about_us.description">
                  About Us Description
                </CFormLabel>
                <CFormTextarea
                  id="about_us.description"
                  name="about_us.description"
                  value={formData.about_us.description}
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

export default HeroForm
