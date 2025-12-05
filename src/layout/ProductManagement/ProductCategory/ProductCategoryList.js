import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CSpinner,
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import ResourceTable from '../../../components/common/ResourceTable'
import EmptyState from '../../../components/common/EmptyState'
import ConfirmDeleteModal from '../../../components/common/ConfirmDeleteModal'
import ProtectedWriteAction from '../../../components/common/ProtectedWriteAction'
import { BACKEND_URL } from '../../../config'

const ProductCategoryList = () => {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteModal, setDeleteModal] = useState({
    visible: false,
    id: null,
    name: '',
  })

  // Fetch product categories on component mount
  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${BACKEND_URL}/product-categories`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
      })

      const result = await response.json()

      console.log(result)

      if (response.ok) {
        setCategories(result.data || [])
      } else {
        setError(result.message || 'Failed to fetch product categories')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddCategory = () => {
    navigate('/products/categories/create')
  }

  const handleEditCategory = (category) => {
    navigate(`/products/categories/${category.slug}/edit`)
  }

  const handleViewCategory = (category) => {
    // You could implement a view mode if needed
    navigate(`/products/categories/${category.slug}/edit`)
  }

  const handleDeleteClick = (category) => {
    setDeleteModal({
      visible: true,
      slug: category.slug,
      name: category.name,
    })
  }

  const handleConfirmDelete = async () => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/product-categories/${deleteModal.slug}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
          },
        },
      )

      if (response.ok) {
        // Remove the deleted category from state
        setCategories(categories.filter((c) => c.slug !== deleteModal.slug))
        closeDeleteModal()
      } else {
        const result = await response.json()
        setError(result.message || 'Failed to delete category')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    }
  }

  const closeDeleteModal = () => {
    setDeleteModal({ visible: false, slug: null, name: '' })
  }

  // Table columns configuration
  const columns = [
    { key: 'name', label: 'Category Name' },
    { key: 'slug', label: 'Slug' },
    {
      key: 'actions',
      label: 'Actions',
      render: (item) => (
        <ProtectedWriteAction resourceType="products">
          <div className="d-flex gap-2">
            <CButton
              size="sm"
              color="info"
              onClick={() => handleViewCategory(item)}
            >
              View
            </CButton>
            <CButton
              size="sm"
              color="primary"
              onClick={() => handleEditCategory(item)}
            >
              Edit
            </CButton>
            <CButton
              size="sm"
              color="danger"
              onClick={() => handleDeleteClick(item)}
            >
              Delete
            </CButton>
          </div>
        </ProtectedWriteAction>
      ),
    },
  ]

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader>
            <div className="d-flex justify-content-between align-items-center">
              <strong>Product Categories</strong>
              <ProtectedWriteAction resourceType="products">
                <CButton color="primary" onClick={handleAddCategory}>
                  Add New Category
                </CButton>
              </ProtectedWriteAction>
            </div>
          </CCardHeader>
          <CCardBody>
            {loading ? (
              <div className="text-center">
                <CSpinner />
              </div>
            ) : error ? (
              <div className="alert alert-danger">{error}</div>
            ) : categories.length === 0 ? (
              <EmptyState onAction={handleAddCategory} />
            ) : (
              <ResourceTable
                columns={columns}
                data={categories}
                resourceType="product category"
              />
            )}
          </CCardBody>
        </CCard>
      </CCol>

      <ConfirmDeleteModal
        visible={deleteModal.visible}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        itemName={deleteModal.name}
        itemType="product category"
      />
    </CRow>
  )
}

export default ProductCategoryList
