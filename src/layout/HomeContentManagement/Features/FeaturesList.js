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
  CBadge,
  CCardTitle,
  CCardText,
  CListGroup,
  CListGroupItem,
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import CIcon from '@coreui/icons-react'
import { cilPencil } from '@coreui/icons'

const FeaturesList = () => {
  const [featuresData, setFeaturesData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchFeaturesData()
  }, [])

  const fetchFeaturesData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/features')
      console.log('API Response:', response)

      if (response && response.data) {
        setFeaturesData(response.data)
      } else {
        setFeaturesData(null)
      }
      setError(null)
    } catch (err) {
      console.error('Error fetching features data:', err)
      setError('Failed to load features data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    navigate('/home-content/features/edit')
  }

  const handleCreate = () => {
    navigate('/home-content/features/create')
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
        <h4 className="mb-0">Features Section Management</h4>
        {featuresData && (
          <CBadge
            color={featuresData.is_active ? 'success' : 'danger'}
            shape="rounded-pill"
          >
            {featuresData.is_active ? 'Active' : 'Inactive'}
          </CBadge>
        )}
      </CCardHeader>
      <CCardBody>
        {featuresData ? (
          <>
            <CRow className="mb-4">
              <CCol md={12} className="d-flex justify-content-end">
                <CButton color="primary" onClick={handleEdit}>
                  <CIcon icon={cilPencil} className="me-2" />
                  Edit Features
                </CButton>
              </CCol>
            </CRow>

            <CRow>
              <CCol md={6} className="mb-4">
                <CCard className="h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">About Us</h5>
                  </CCardHeader>
                  <CCardBody>
                    <CListGroup flush>
                      {featuresData.about_us &&
                      featuresData.about_us.length > 0 ? (
                        featuresData.about_us.map((item, index) => (
                          <CListGroupItem key={index}>
                            <CCardTitle>{item.title}</CCardTitle>
                            <CCardText
                              dangerouslySetInnerHTML={{ __html: item.text }}
                            />
                          </CListGroupItem>
                        ))
                      ) : (
                        <CCardText className="text-muted">
                          No about us items found.
                        </CCardText>
                      )}
                    </CListGroup>
                  </CCardBody>
                </CCard>
              </CCol>

              <CCol md={6} className="mb-4">
                <CCard className="h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">Why Us</h5>
                  </CCardHeader>
                  <CCardBody>
                    <CListGroup flush>
                      {featuresData.why_us && featuresData.why_us.length > 0 ? (
                        featuresData.why_us.map((item, index) => (
                          <CListGroupItem key={index}>
                            <CCardTitle>{item.title}</CCardTitle>
                            <CCardText
                              dangerouslySetInnerHTML={{ __html: item.text }}
                            />
                          </CListGroupItem>
                        ))
                      ) : (
                        <CCardText className="text-muted">
                          No why us items found.
                        </CCardText>
                      )}
                    </CListGroup>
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
                          {formatDate(featuresData.createdAt)}
                        </small>
                      </CCol>
                      <CCol md={6} className="text-end">
                        <small className="text-muted">
                          <strong>Last Updated:</strong>{' '}
                          {formatDate(featuresData.updatedAt)}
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
            <h5 className="mb-4">No features data found</h5>
            <p className="mb-4">
              Create a new features section to display on your website.
            </p>
            <CButton color="primary" onClick={handleCreate}>
              Create Features Section
            </CButton>
          </div>
        )}
      </CCardBody>
    </CCard>
  )
}

export default FeaturesList
