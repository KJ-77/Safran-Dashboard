import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CSpinner,
  CPagination,
  CPaginationItem,
  CFormSelect,
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import ResourceTable from '../../../components/common/ResourceTable'
import EmptyState from '../../../components/common/EmptyState'
import ConfirmDeleteModal from '../../../components/common/ConfirmDeleteModal'
import ProtectedWriteAction from '../../../components/common/ProtectedWriteAction'
import { BACKEND_URL, BASE_URL } from '../../../config'
const ProductList = () => {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteModal, setDeleteModal] = useState({
    visible: false,
    slug: null,
    name: '',
  })

  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  })

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories()
  }, [])

  // Fetch products when category selection or pagination changes
  useEffect(() => {
    if (categories.length > 0) {
      fetchProducts()
    }
  }, [pagination.currentPage, selectedCategory, categories.length])

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/product-categories`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
      })

      const result = await response.json()

      if (response.ok) {
        setCategories(result.data || [])
      } else {
        setError(result.message || 'Failed to fetch categories')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      // Use the appropriate endpoint based on whether a category is selected
      let endpoint

      if (selectedCategory) {
        endpoint = `${BACKEND_URL}/products/category/${selectedCategory}?page=${pagination.currentPage}&limit=${pagination.itemsPerPage}`
      } else {
        endpoint = `${BACKEND_URL}/products?page=${pagination.currentPage}&limit=${pagination.itemsPerPage}`
      }

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
      })

      const result = await response.json()
      console.log('API Response:', result)

      if (response.ok) {
        // Update products based on the response structure
        setProducts(result.data?.products || [])

        // Update pagination with API data
        if (result.data?.pagination) {
          setPagination({
            currentPage: result.data.pagination.currentPage,
            totalPages: result.data.pagination.totalPages,
            totalItems: result.data.pagination.totalProducts,
            itemsPerPage: result.data.pagination.limit,
          })
        }
      } else {
        setError(result.message || 'Failed to fetch products')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value)
    setPagination({ ...pagination, currentPage: 1 }) // Reset to first page on filter change
  }

  const handleAddProduct = () => {
    navigate('/products/create')
  }

  const handleEditProduct = (product) => {
    navigate(`/products/${product.slug}/edit`)
  }

  const handleViewProduct = (product) => {
    navigate(`/products/${product.slug}/edit`)
  }

  const handleDeleteClick = (product) => {
    setDeleteModal({
      visible: true,
      slug: product.slug,
      name: product.name,
    })
  }

  const handleConfirmDelete = async () => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/products/${deleteModal.slug}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
          },
        },
      )

      if (response.ok) {
        // Remove the deleted product from state
        setProducts(products.filter((p) => p.slug !== deleteModal.slug))
        closeDeleteModal()
      } else {
        const result = await response.json()
        setError(result.message || 'Failed to delete product')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    }
  }

  const closeDeleteModal = () => {
    setDeleteModal({ visible: false, slug: null, name: '' })
  }

  const handlePageChange = (page) => {
    setPagination({ ...pagination, currentPage: page })
  }

  // Use products directly since pagination is handled by the API
  const currentItems = products

  // Find category name by ID
  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat._id === categoryId)
    return category ? category.name : 'N/A'
  }

  // Render functions for table columns
  const renderImage = (item) => {
    if (item.image) {
      return React.createElement('img', {
        src: `${BASE_URL}/${item.image}`,
        alt: item.name,
        style: { width: '100%', height: '100%', objectFit: 'cover' },
      })
    } else {
      return React.createElement(
        'div',
        {
          className:
            'bg-light d-flex align-items-center justify-content-center',
          style: { width: '100%', height: '100%' },
        },
        'No img',
      )
    }
  }

  const renderPrice = (item) => `$${item.price?.toFixed(2)}`

  const renderCategory = (item) => {
    if (item.category?.name) {
      return item.category.name
    } else if (item.category && typeof item.category === 'string') {
      return getCategoryName(item.category)
    } else {
      return 'N/A'
    }
  }

  const handleTogglePromoted = async (product) => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/products/${product.slug}/toggle-promoted`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
          },
        },
      )

      if (response.ok) {
        const result = await response.json()

        // Update the local state immediately with the API response
        setProducts((prevProducts) =>
          prevProducts.map((p) => {
            if (p.slug === product.slug) {
              // Update the current product with the new promoted status
              return { ...p, promoted: result.data.promoted }
            } else {
              // If another product was promoted, unpromote all others
              return { ...p, promoted: false }
            }
          }),
        )
      } else {
        const result = await response.json()
        setError(result.message || 'Failed to update promoted status')
      }
    } catch (err) {
      setError('Error connecting to the server')
      console.error(err)
    }
  }

  const renderActions = (item) => {
    return React.createElement(
      ProtectedWriteAction,
      { resourceType: 'products' },
      React.createElement(
        'div',
        { className: 'd-flex gap-2' },
        React.createElement(
          CButton,
          {
            size: 'sm',
            color: 'info',
            onClick: () => handleViewProduct(item),
          },
          'View',
        ),
        React.createElement(
          CButton,
          {
            size: 'sm',
            color: 'primary',
            onClick: () => handleEditProduct(item),
          },
          'Edit',
        ),
        React.createElement(
          CButton,
          {
            size: 'sm',
            color: item.promoted ? 'success' : 'secondary',
            onClick: () => handleTogglePromoted(item),
          },
          item.promoted ? 'Promoted ★' : 'Promote',
        ),
        React.createElement(
          CButton,
          {
            size: 'sm',
            color: 'danger',
            onClick: () => handleDeleteClick(item),
          },
          'Delete',
        ),
      ),
    )
  }

  const renderPromotedStatus = (item) => {
    if (item.promoted) {
      return React.createElement(
        'span',
        {
          className: 'badge bg-success',
          style: { fontSize: '0.9rem' },
        },
        '★ Promoted',
      )
    } else {
      return React.createElement(
        'span',
        {
          className: 'text-muted',
        },
        '-',
      )
    }
  }

  // Table columns configuration
  const columns = [
    {
      key: 'image',
      label: 'Image',
      render: (item) =>
        React.createElement(
          'div',
          { style: { width: '50px', height: '50px' } },
          renderImage(item),
        ),
    },
    { key: 'name', label: 'Product Name' },
    {
      key: 'price',
      label: 'Price',
      render: renderPrice,
    },
    {
      key: 'category',
      label: 'Category',
      render: renderCategory,
    },
    {
      key: 'promoted',
      label: 'Status',
      render: renderPromotedStatus,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: renderActions,
    },
  ]

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader>
            <div className="d-flex justify-content-between align-items-center">
              <strong>Products</strong>
              <ProtectedWriteAction resourceType="products">
                <CButton color="primary" onClick={handleAddProduct}>
                  Add New Product
                </CButton>
              </ProtectedWriteAction>
            </div>
          </CCardHeader>
          <CCardBody>
            {/* Category filter */}
            <div className="mb-4">
              <CFormSelect
                value={selectedCategory}
                onChange={handleCategoryChange}
                aria-label="Category filter"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </CFormSelect>
            </div>

            {loading ? (
              <div className="text-center">
                <CSpinner />
              </div>
            ) : error ? (
              <div className="alert alert-danger">{error}</div>
            ) : products.length === 0 ? (
              <EmptyState onAction={handleAddProduct} />
            ) : (
              <>
                <ResourceTable
                  columns={columns}
                  data={currentItems}
                  resourceType="product"
                />

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <CPagination
                    className="mt-4 justify-content-center"
                    aria-label="Product pagination"
                  >
                    <CPaginationItem
                      disabled={pagination.currentPage === 1}
                      onClick={() => handlePageChange(1)}
                    >
                      &laquo;
                    </CPaginationItem>

                    <CPaginationItem
                      disabled={pagination.currentPage === 1}
                      onClick={() =>
                        handlePageChange(pagination.currentPage - 1)
                      }
                    >
                      &lt;
                    </CPaginationItem>

                    {[...Array(pagination.totalPages).keys()].map((page) => (
                      <CPaginationItem
                        key={page + 1}
                        active={page + 1 === pagination.currentPage}
                        onClick={() => handlePageChange(page + 1)}
                      >
                        {page + 1}
                      </CPaginationItem>
                    ))}

                    <CPaginationItem
                      disabled={
                        pagination.currentPage === pagination.totalPages
                      }
                      onClick={() =>
                        handlePageChange(pagination.currentPage + 1)
                      }
                    >
                      &gt;
                    </CPaginationItem>

                    <CPaginationItem
                      disabled={
                        pagination.currentPage === pagination.totalPages
                      }
                      onClick={() => handlePageChange(pagination.totalPages)}
                    >
                      &raquo;
                    </CPaginationItem>
                  </CPagination>
                )}
              </>
            )}
          </CCardBody>
        </CCard>
      </CCol>

      <ConfirmDeleteModal
        visible={deleteModal.visible}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        itemName={deleteModal.name}
        itemType="product"
      />
    </CRow>
  )
}

export default ProductList
