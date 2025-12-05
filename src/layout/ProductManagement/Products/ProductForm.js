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
  CFormSelect,
  CFormTextarea,
  CRow,
  CSpinner,
} from '@coreui/react'
import { useNavigate, useParams } from 'react-router-dom'
import { BACKEND_URL, BASE_URL } from '../../../config'
const ProductForm = () => {
  const navigate = useNavigate()
  const { slug } = useParams()
  const isEditMode = !!slug

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
  })
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [submitError, setSubmitError] = useState(null)

  // Fetch product categories and product data if in edit mode
  useEffect(() => {
    fetchCategories()
    if (isEditMode) {
      fetchProductData()
    }
  }, [isEditMode])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${BACKEND_URL}/product-categories`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
      })

      const result = await response.json()

      if (response.ok && result.data) {
        setCategories(result.data)
      } else {
        setError(result.message || 'Failed to fetch categories')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchProductData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${BACKEND_URL}/products/${slug}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
      })

      const result = await response.json()

      if (response.ok && result.data) {
        // Set form data
        setFormData({
          name: result.data.name || '',
          description: result.data.description || '',
          price: result.data.price || '',
          category: result.data.category?._id || '',
        })

        // Set image preview if exists
        if (result.data.image) {
          setImagePreview(result.data.image)
        }
      } else {
        setError(result.message || 'Failed to fetch product data')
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

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const validateForm = () => {
    if (!formData.name.trim()) return 'Product name is required'
    if (!formData.description.trim()) return 'Product description is required'
    if (
      !formData.price ||
      isNaN(formData.price) ||
      parseFloat(formData.price) <= 0
    )
      return 'Product price must be a valid positive number'
    if (!formData.category) return 'Please select a category'
    if (!isEditMode && !image) return 'Product image is required'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError(null)

    // Validate form
    const validationError = validateForm()
    if (validationError) {
      setSubmitError(validationError)
      return
    }

    try {
      setSubmitting(true)

      // Create FormData instance for file uploads
      const productFormData = new FormData()
      productFormData.append('name', formData.name)
      productFormData.append('description', formData.description)
      productFormData.append('price', formData.price)
      productFormData.append('category', formData.category)
      if (image) {
        productFormData.append('image', image)
      }

      const url = isEditMode
        ? `${BACKEND_URL}/products/${slug}`
        : `${BACKEND_URL}/products`

      const response = await fetch(url, {
        method: isEditMode ? 'POST' : 'POST', // The backend uses POST for update too
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
          // Note: Don't set Content-Type when using FormData, the browser will set it
        },
        body: productFormData,
      })

      const result = await response.json()

      if (response.ok) {
        navigate('/products/list')
      } else {
        setSubmitError(result.message || 'Failed to save product')
      }
    } catch (err) {
      setSubmitError('Error connecting to the server')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/products/list')
  }

  if (loading && !submitting) {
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
            Back to Products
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
            <strong>{isEditMode ? 'Edit' : 'Create'} Product</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              {submitError && (
                <div className="alert alert-danger mb-4">{submitError}</div>
              )}

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel htmlFor="name">Product Name</CFormLabel>
                  <CFormInput
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    required
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel htmlFor="price">Price ($)</CFormLabel>
                  <CFormInput
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Enter price"
                    required
                  />
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel htmlFor="category">Category</CFormLabel>
                  <CFormSelect
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol md={6}>
                  <CFormLabel htmlFor="image">Product Image</CFormLabel>
                  <CFormInput
                    id="image"
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required={!isEditMode}
                  />
                  <small className="text-muted">
                    {isEditMode
                      ? 'Leave empty to keep current image'
                      : 'Required. Upload an image for the product.'}
                  </small>

                  {/* Image preview */}
                  {imagePreview && (
                    <div className="mt-2" style={{ maxWidth: '200px' }}>
                      <img
                        src={imagePreview.startsWith('data:') ? imagePreview : `${BASE_URL}/${imagePreview}`}
                        alt="Preview"
                        className="img-fluid"
                      />
                    </div>
                  )}
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol xs={12}>
                  <CFormLabel htmlFor="description">Description</CFormLabel>
                  <CFormTextarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter product description"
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
                      'Save Product'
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

export default ProductForm
