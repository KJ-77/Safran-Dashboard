import React, { useState, useEffect } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CRow,
  CSpinner,
} from '@coreui/react'
import { useNavigate, useParams } from 'react-router-dom'
import { BACKEND_URL } from '../../../config'

const ProductCategoryForm = () => {
  const navigate = useNavigate()
  const { slug } = useParams()
  const isEditMode = !!slug

  const [formData, setFormData] = useState({
    name: '',
  })
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [submitError, setSubmitError] = useState(null)

  // Fetch category data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      fetchCategoryData()
    }
  }, [isEditMode])

  const fetchCategoryData = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${BACKEND_URL}/product-categories/${slug}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
          },
        },
      )

      const result = await response.json()

      if (response.ok && result.data) {
        setFormData({
          name: result.data.name || '',
        })
      } else {
        setError(result.message || 'Failed to fetch category data')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError(null)

    // Validate form
    if (!formData.name.trim()) {
      setSubmitError('Category name is required')
      return
    }

    try {
      setSubmitting(true)

      const url = isEditMode
        ? `${BACKEND_URL}/product-categories/${slug}`
        : `${BACKEND_URL}/product-categories`

      const response = await fetch(url, {
        method: isEditMode ? 'POST' : 'POST', // The backend uses POST for update too
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (response.ok) {
        navigate('/products/categories')
      } else {
        setSubmitError(result.message || 'Failed to save category')
      }
    } catch (err) {
      setSubmitError('Error connecting to the server')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/products/categories')
  }

  if (loading) {
    return (
      <CRow>
        <CCol xs={12}>
          <div className="text-center my-3">
            <CSpinner />
          </div>
        </CCol>
      </CRow>
    )
  }

  if (error) {
    return (
      <CRow>
        <CCol xs={12}>
          <div className="alert alert-danger">{error}</div>
          <CButton color="secondary" onClick={handleCancel}>
            Back to Categories
          </CButton>
        </CCol>
      </CRow>
    )
  }

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>{isEditMode ? 'Edit' : 'Create'} Product Category</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              {submitError && (
                <div className="alert alert-danger mb-4">{submitError}</div>
              )}

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel htmlFor="name">Category Name</CFormLabel>
                  <CFormInput
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter category name"
                    required
                  />
                </CCol>
              </CRow>

              <CRow className="mt-4">
                <CCol xs={12} className="d-flex justify-content-end gap-2">
                  <CButton color="secondary" onClick={handleCancel}>
                    Cancel
                  </CButton>
                  <CButton color="primary" type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <CSpinner size="sm" className="me-1" />
                        Saving...
                      </>
                    ) : (
                      'Save Category'
                    )}
                  </CButton>
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default ProductCategoryForm
