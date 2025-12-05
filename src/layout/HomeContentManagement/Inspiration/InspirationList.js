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

const InspirationList = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/inspiration')
      if (response && response.data) {
        setData(response.data)
      } else {
        setData(null)
      }
      setError(null)
    } catch (err) {
      setError('Failed to load inspiration data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    navigate('/home-content/inspiration/edit')
  }

  const handleCreate = () => {
    navigate('/home-content/inspiration/create')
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
      <CCardHeader>
        <strong>Inspiration Section</strong>
      </CCardHeader>
      <CCardBody>
        {!data ? (
          <CRow>
            <CCol xs={12} className="text-center">
              <p>No inspiration data found.</p>
              <CButton color="primary" onClick={handleCreate}>
                Create Inspiration
              </CButton>
            </CCol>
          </CRow>
        ) : (
          <>
            <CRow className="mb-3">
              <CCol md={8}>
                <CCardTitle>{data.page_title}</CCardTitle>
                <CCardText>{data.page_description}</CCardText>
              </CCol>
              <CCol md={4} className="text-md-end">
                <CBadge color={data.is_active ? 'success' : 'secondary'}>
                  {data.is_active ? 'Active' : 'Inactive'}
                </CBadge>
              </CCol>
            </CRow>

            <CRow className="mb-4">
              <CCol xs={12}>
                <h6>Gallery</h6>
                <CListGroup>
                  {(data.gallery || []).map((item, idx) => (
                    <CListGroupItem
                      key={idx}
                      className="d-flex justify-content-between align-items-center"
                    >
                      <span>{item.text}</span>
                      <small className="text-muted">{item.image}</small>
                    </CListGroupItem>
                  ))}
                </CListGroup>
              </CCol>
            </CRow>

            <CRow>
              <CCol xs={12} className="text-end">
                <CButton color="primary" onClick={handleEdit} className="me-2">
                  Edit
                </CButton>
              </CCol>
            </CRow>
          </>
        )}
      </CCardBody>
    </CCard>
  )
}

export default InspirationList
