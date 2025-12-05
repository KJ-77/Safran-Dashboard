import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilSpeedometer,
  cilSettings,
  cilPeople,
  cilHome,
  cilBasket,
  cilBriefcase,
} from '@coreui/icons'
import { CNavGroup, CNavItem } from '@coreui/react'

// Function to get nav items based on role
const getNavItems = (role) => {
  const items = [
    {
      component: CNavItem,
      name: 'Dashboard',
      to: '/dashboard',
      icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
    },
  ]

  // Add Home Content Management for both admin and super_admin roles
  if (role === 'super_admin' || role === 'admin') {
    items.push({
      component: CNavGroup,
      name: 'Home Management',
      icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
      items: [
        {
          component: CNavItem,
          name: 'Hero Section',
          to: '/home-content/hero',
        },
        {
          component: CNavItem,
          name: 'Features Section',
          to: '/home-content/features',
        },
        {
          component: CNavItem,
          name: 'About Us Section',
          to: '/home-content/about-us',
        },
        {
          component: CNavItem,
          name: 'Inspiration Section',
          to: '/home-content/inspiration',
        },
      ],
    })
  }

  // Add Career Management as a separate section
  if (role === 'super_admin' || role === 'admin') {
    items.push({
      component: CNavItem,
      name: 'Career Management',
      to: '/career',
      icon: <CIcon icon={cilBriefcase} customClassName="nav-icon" />,
    })
  }

  // Add Product Management for both admin and super_admin roles
  if (role === 'super_admin' || role === 'admin') {
    items.push({
      component: CNavGroup,
      name: 'Product Management',
      icon: <CIcon icon={cilBasket} customClassName="nav-icon" />,
      items: [
        {
          component: CNavItem,
          name: 'Product Categories',
          to: '/products/categories',
        },
        {
          component: CNavItem,
          name: 'Products',
          to: '/products/list',
        },
      ],
    })
  }

  // Only show Admin Management for super_admin role
  if (role === 'super_admin') {
    items.push({
      component: CNavGroup,
      name: 'Admin Management',
      icon: <CIcon icon={cilSettings} customClassName="nav-icon" />,
      items: [
        {
          component: CNavItem,
          name: 'Admin Users',
          to: '/admin-management',
        },
      ],
    })
  }

  // Add User Management for both admin and super_admin roles
  if (role === 'super_admin' || role === 'admin') {
    items.push({
      component: CNavGroup,
      name: 'User Management',
      icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
      items: [
        {
          component: CNavItem,
          name: 'Users',
          to: '/users',
        },
      ],
    })
  }

  return items
}

export default getNavItems
