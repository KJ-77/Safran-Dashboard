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
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import CIcon from '@coreui/icons-react'
import { cilPencil } from '@coreui/icons'

const CareerList = () => {
  const [careerData, setCareerData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchCareerData()
  }, [])

  const fetchCareerData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/career')
      console.log('API Response:', response)

      if (response && response.data) {
        setCareerData(response.data)
      } else {
        setCareerData(null)
      }
      setError(null)
    } catch (err) {
      console.error('Error fetching career data:', err)
      setError('Failed to load career data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    navigate('/career/edit')
  }

  const handleCreate = () => {
    navigate('/career/create')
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
        <h4 className="mb-0">Career Section Management</h4>
        {careerData && (
          <CBadge
            color={careerData.is_active ? 'success' : 'danger'}
            shape="rounded-pill"
          >
            {careerData.is_active ? 'Active' : 'Inactive'}
          </CBadge>
        )}
      </CCardHeader>
      <CCardBody>
        {careerData ? (
          <>
            <CRow className="mb-4">
              <CCol md={12} className="d-flex justify-content-end">
                <CButton color="primary" onClick={handleEdit}>
                  <CIcon icon={cilPencil} className="me-2" />
                  Edit Career Section
                </CButton>
              </CCol>
            </CRow>

            <CRow>
              <CCol md={12} className="mb-4">
                <CCard className="h-100 shadow-sm border-0">
                  <CCardHeader className="bg-light">
                    <h5 className="mb-0">Career Content</h5>
                  </CCardHeader>
                  <CCardBody>
                    <CCardTitle className="mb-3">
                      <strong>Title:</strong> {careerData.title}
                    </CCardTitle>
                    <CCardText className="mb-3">
                      <strong>Slogan:</strong> {careerData.slogan}
                    </CCardText>
                    <CCardText>
                      <strong>Description:</strong>
                    </CCardText>
                    <div className="mt-2">{careerData.description}</div>

                    {careerData.image && (
                      <div className="mt-3">
                        <CCardText>
                          <strong>Image:</strong>
                        </CCardText>
                        <div className="mt-2">
                          <img
                            src={careerData.image}
                            alt="Career"
                            style={{ maxWidth: '100%', maxHeight: '300px' }}
                            className="img-thumbnail"
                          />
                        </div>
                      </div>
                    )}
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
                          {formatDate(careerData.createdAt)}
                        </small>
                      </CCol>
                      <CCol md={6} className="text-end">
                        <small className="text-muted">
                          <strong>Last Updated:</strong>{' '}
                          {formatDate(careerData.updatedAt)}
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
            <h5 className="mb-4">No career section found</h5>
            <p className="mb-4">
              Create a new career section to display on your website.
            </p>
            <CButton color="primary" onClick={handleCreate}>
              Create Career Section
            </CButton>
          </div>
        )}
      </CCardBody>
    </CCard>
  )
}

export default CareerList
