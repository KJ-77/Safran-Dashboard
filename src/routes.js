import React from 'react'
import { UserList, UserDetail } from './layout/UserManagement'
import { Navigate } from 'react-router-dom'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
import { AdminList, AdminForm } from './layout/AdminManagement'
import { HeroList, HeroForm } from './layout/HomeContentManagement/HeroSection'
import {
  FeaturesList,
  FeaturesForm,
} from './layout/HomeContentManagement/Features'
import {
  AboutUsList,
  AboutUsForm,
} from './layout/HomeContentManagement/AboutUs'
import {
  InspirationList,
  InspirationForm,
} from './layout/HomeContentManagement/Inspiration'
import { CareerList, CareerForm } from './layout/CareerManagement'
import {
  ProductCategoryList,
  ProductCategoryForm,
  ProductList,
  ProductForm,
} from './layout/ProductManagement'

// Function to create a protected route element for super admin only
const createSuperAdminRoute = (Component) => {
  return (props) => {
    // Get admin info from localStorage
    const adminInfo = localStorage.getItem('admin_info')
    if (!adminInfo) return <Navigate to="/login" />

    try {
      const admin = JSON.parse(adminInfo)
      // Only allow access if user is super_admin
      if (admin.role !== 'super_admin') {
        return <Navigate to="/dashboard" />
      }

      // Otherwise render the component
      return <Component {...props} />
    } catch (e) {
      // If parsing fails, redirect to login
      return <Navigate to="/login" />
    }
  }
}

const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  {
    path: '/admin-management',
    name: 'Admin Management',
    element: createSuperAdminRoute(AdminList),
  },
  {
    path: '/admin-management/new',
    name: 'Add New Admin',
    element: createSuperAdminRoute(AdminForm),
  },
  {
    path: '/admin-management/:id/edit',
    name: 'Edit Admin',
    element: createSuperAdminRoute(AdminForm),
  },
  {
    path: '/users',
    name: 'User Management',
    element: UserList,
  },
  {
    path: '/users/:id/view',
    name: 'User Details',
    element: UserDetail,
  },
  // Hero Section Routes
  {
    path: '/home-content/hero',
    name: 'Hero Section',
    element: HeroList,
  },
  {
    path: '/home-content/hero/create',
    name: 'Create Hero Section',
    element: HeroForm,
  },
  {
    path: '/home-content/hero/edit',
    name: 'Edit Hero Section',
    element: HeroForm,
  },
  // Features Section Routes
  {
    path: '/home-content/features',
    name: 'Features Section',
    element: FeaturesList,
  },
  {
    path: '/home-content/features/create',
    name: 'Create Features Section',
    element: FeaturesForm,
  },
  {
    path: '/home-content/features/edit',
    name: 'Edit Features Section',
    element: FeaturesForm,
  },
  // About Us Section Routes
  {
    path: '/home-content/about-us',
    name: 'About Us Section',
    element: AboutUsList,
  },
  {
    path: '/home-content/about-us/create',
    name: 'Create About Us Section',
    element: AboutUsForm,
  },
  // Inspiration Section Routes
  {
    path: '/home-content/inspiration',
    name: 'Inspiration Section',
    element: InspirationList,
  },
  {
    path: '/home-content/inspiration/create',
    name: 'Create Inspiration Section',
    element: InspirationForm,
  },
  {
    path: '/home-content/inspiration/edit',
    name: 'Edit Inspiration Section',
    element: InspirationForm,
  },
  {
    path: '/home-content/about-us/edit',
    name: 'Edit About Us Section',
    element: AboutUsForm,
  },
  // Career Section Routes
  {
    path: '/career',
    name: 'Career Management',
    element: CareerList,
  },
  {
    path: '/career/create',
    name: 'Create Career',
    element: CareerForm,
  },
  {
    path: '/career/edit',
    name: 'Edit Career',
    element: CareerForm,
  },
  // Product Category Routes
  {
    path: '/products/categories',
    name: 'Product Categories',
    element: ProductCategoryList,
  },
  {
    path: '/products/categories/create',
    name: 'Create Product Category',
    element: ProductCategoryForm,
  },
  {
    path: '/products/categories/:slug/edit',
    name: 'Edit Product Category',
    element: ProductCategoryForm,
  },
  // Products Routes
  {
    path: '/products/list',
    name: 'Products',
    element: ProductList,
  },
  {
    path: '/products/create',
    name: 'Create Product',
    element: ProductForm,
  },
  {
    path: '/products/:slug/edit',
    name: 'Edit Product',
    element: ProductForm,
  },
]

export default routes
