import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CSpinner,
  CAlert,
  CImage,
  CBadge,
  CCardTitle,
  CCardText,
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import CIcon from '@coreui/icons-react'
import { cilPencil } from '@coreui/icons'
import { BASE_URL } from '../../../config'

const HeroList = () => {
  const [heroData, setHeroData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchHeroData()
  }, [])

  const fetchHeroData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/home-hero')
      console.log('API Response:', response)

      if (response && response.data && response.data.length > 0) {
        setHeroData(response.data[0]) // Get the first hero section
      } else {
        setHeroData(null)
      }
      setError(null)
    } catch (err) {
      console.error('Error fetching hero data:', err)
      setError('Failed to load hero section data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    navigate('/home-content/hero/edit')
  }

  const handleCreate = () => {
    navigate('/home-content/hero/create')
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

  if (error) {
    return (
      <CCard className="mb-4">
        <CCardBody>
          <CAlert color="danger">{error}</CAlert>
        </CCardBody>
      </CCard>
    )
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <CCard className="mb-4">
      <CCardHeader className="d-flex justify-content-between align-items-center">
        <h4 className="mb-0">Hero Section Management</h4>
        {heroData && (
          <CBadge
            color={heroData.is_active ? 'success' : 'danger'}
            shape="rounded-pill"
          >
            {heroData.is_active ? 'Active' : 'Inactive'}
          </CBadge>
        )}
      </CCardHeader>
      <CCardBody>
        {heroData ? (
          <>
            <CRow className="mb-4">
              <CCol md={12} className="d-flex justify-content-end">
                <CButton color="primary" onClick={handleEdit}>
                  <CIcon icon={cilPencil} className="me-2" />
                  Edit Hero Section
                </CButton>
              </CCol>
            </CRow>

            <CRow>
              <CCol md={6}>
                <CCard className="mb-4 h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">Banner Image</h5>
                  </CCardHeader>
                  <CCardBody className="text-center">
                    <CImage
                      src={`${BASE_URL}/${heroData.banner}`}
                      alt="Banner"
                      className="img-fluid rounded mb-3"
                      style={{ maxHeight: '200px', objectFit: 'contain' }}
                    />
                    <CCardText className="text-muted small">
                      Path: {heroData.banner}
                    </CCardText>
                  </CCardBody>
                </CCard>
              </CCol>

              <CCol md={6}>
                <CCard className="mb-4 h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">Logo Image</h5>
                  </CCardHeader>
                  <CCardBody className="text-center">
                    <CImage
                      src={`${BASE_URL}/${heroData.logo}`}
                      alt="Logo"
                      className="img-fluid rounded mb-3"
                      style={{ maxHeight: '150px', objectFit: 'contain' }}
                    />
                    <CCardText className="text-muted small">
                      Path: {heroData.logo}
                    </CCardText>
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>

            <CRow className="mt-4">
              <CCol md={6}>
                <CCard className="mb-4 h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">Slogan</h5>
                  </CCardHeader>
                  <CCardBody>
                    <CCardText className="lead font-italic">
                      "{heroData.slogan}"
                    </CCardText>
                  </CCardBody>
                </CCard>
              </CCol>

              <CCol md={6}>
                <CCard className="mb-4 h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">About Us</h5>
                  </CCardHeader>
                  <CCardBody>
                    <CCardTitle>{heroData.about_us.title}</CCardTitle>
                    <CCardText>{heroData.about_us.description}</CCardText>
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>

            <CRow className="mt-2">
              <CCol md={12}>
                <CCard className="mb-0 shadow-sm border-0">
                  <CCardBody className="bg-light">
                    <CRow>
                      <CCol md={6}>
                        <small className="text-muted">
                          <strong>Created:</strong>{' '}
                          {formatDate(heroData.createdAt)}
                        </small>
                      </CCol>
                      <CCol md={6} className="text-end">
                        <small className="text-muted">
                          <strong>Last Updated:</strong>{' '}
                          {formatDate(heroData.updatedAt)}
                        </small>
                      </CCol>
                    </CRow>
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>
          </>
        ) : (
          <div className="text-center p-5">
            <h5 className="mb-4">No hero section data found</h5>
            <p className="mb-4">
              Create a new hero section to display on your website's homepage.
            </p>
            <CButton color="primary" onClick={handleCreate}>
              Create Hero Section
            </CButton>
          </div>
        )}
      </CCardBody>
    </CCard>
  )
}

export default HeroList
