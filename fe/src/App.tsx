import AppLayout from './components/AppLayout'
import ChatSupport from './pages/chat-support/ChatSupport'
import CreateCompany from './pages/company/CreateCompany'
import CompanyList from './pages/company/CompanyList'
import CreateUser from './pages/users/CreateUser'
import UserList from './pages/users/UserList'
import CreateInventory from './pages/inventory/CreateInventory'
import InventoryDetail from './pages/inventory/InventoryDetail'
import ListInventory from './pages/inventory/ListInventory'

function App() {
  const isChatSupportPage = /^\/chat-support\/?$/.test(
    window.location.pathname,
  )
  const isCreateUserPage = /^\/users\/create\/?$/.test(
    window.location.pathname,
  )
  const isUsersPage = /^\/users\/?$/.test(window.location.pathname)
  const isCreateCompanyPage = /^\/company\/create\/?$/.test(
    window.location.pathname,
  )
  const isCompanyPage = /^\/company\/?$/.test(window.location.pathname)
  const isCreateInventoryPage = /^\/inventory\/create\/?$/.test(
    window.location.pathname,
  )
  const detailMatch = window.location.pathname.match(/^\/inventory\/(\d+)\/?$/)
  const productId = detailMatch ? Number(detailMatch[1]) : null

  return (
    <AppLayout>
      {isChatSupportPage ? (
        <ChatSupport />
      ) : isCreateUserPage ? (
        <CreateUser />
      ) : isUsersPage ? (
        <UserList />
      ) : isCreateCompanyPage ? (
        <CreateCompany />
      ) : isCompanyPage ? (
        <CompanyList />
      ) : isCreateInventoryPage ? (
        <CreateInventory />
      ) : productId !== null &&
        Number.isSafeInteger(productId) &&
        productId > 0 ? (
        <InventoryDetail productId={productId} />
      ) : (
        <ListInventory />
      )}
    </AppLayout>
  )
}

export default App
