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

const AboutUsList = () => {
  const [aboutUsData, setAboutUsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchAboutUsData()
  }, [])

  const fetchAboutUsData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/about-us')
      console.log('API Response:', response)

      if (response && response.data) {
        setAboutUsData(response.data)
      } else {
        setAboutUsData(null)
      }
      setError(null)
    } catch (err) {
      console.error('Error fetching about us data:', err)
      setError('Failed to load about us data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    navigate('/home-content/about-us/edit')
  }

  const handleCreate = () => {
    navigate('/home-content/about-us/create')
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
        <h4 className="mb-0">About Us Section Management</h4>
        {aboutUsData && (
          <CBadge
            color={aboutUsData.is_active ? 'success' : 'danger'}
            shape="rounded-pill"
          >
            {aboutUsData.is_active ? 'Active' : 'Inactive'}
          </CBadge>
        )}
      </CCardHeader>
      <CCardBody>
        {aboutUsData ? (
          <>
            <CRow className="mb-4">
              <CCol md={12} className="d-flex justify-content-end">
                <CButton color="primary" onClick={handleEdit}>
                  <CIcon icon={cilPencil} className="me-2" />
                  Edit About Us
                </CButton>
              </CCol>
            </CRow>

            <CRow>
              <CCol md={12} className="mb-4">
                <CCard className="h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">About Us Content</h5>
                  </CCardHeader>
                  <CCardBody>
                    <CListGroup flush>
                      {aboutUsData.about_us &&
                      aboutUsData.about_us.length > 0 ? (
                        aboutUsData.about_us.map((item, index) => (
                          <CListGroupItem key={index}>
                            <CCardTitle>{item.title}</CCardTitle>
                            <CCardText>{item.text}</CCardText>
                          </CListGroupItem>
                        ))
                      ) : (
                        <CCardText className="text-muted">
                          No about us content found.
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
                          {formatDate(aboutUsData.createdAt)}
                        </small>
                      </CCol>
                      <CCol md={6} className="text-end">
                        <small className="text-muted">
                          <strong>Last Updated:</strong>{' '}
                          {formatDate(aboutUsData.updatedAt)}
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
            <h5 className="mb-4">No about us data found</h5>
            <p className="mb-4">
              Create a new about us section to display on your website.
            </p>
            <CButton color="primary" onClick={handleCreate}>
              Create About Us Section
            </CButton>
          </div>
        )}
      </CCardBody>
    </CCard>
  )
}

export default AboutUsList
