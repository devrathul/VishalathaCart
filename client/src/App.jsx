import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Root from './Root/Root'
import { store } from './app/store'
import { Provider } from 'react-redux'
import ProtectedRoute from "./Root/ProtectedRoute";

import Home from './components/Home'
import Products from './components/products/Products'
import ProductDetails from './components/products/ProductDetails'
import About from './components/common/About'
import ContactUs from './components/common/ContactUs'
import PageNotFound from './components/common/PageNotFound'
import SignIn from './components/authorization/SignIn'
import SignUp from './components/authorization/SignUp'
import AdminRoot from './Root/AdminRoot'
import AdminProduct from './components/admin/AdminProduct'
import AdminCategories from './components/admin/AdminCategories'
import AdminCustomers from './components/admin/AdminCustomers'
import AdminOrders from './components/admin/AdminOrders'
import AddProduct from './components/admin/AddProduct'
import AdminProfile from './components/admin/AdminProfile'
import AddCategory from './components/admin/AddCategory'
import Wishlist from './components/wishlist/Wishlist'
import ViewCart from './components/cart/ViewCart'
import ViewOrder from './components/order/ViewOrder'
import UserDashboard from './components/user/UserDashboard'
import Checkout from './components/order/Checkout'

const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "/products", Component: Products },
      { path: "/product/:productId", Component: ProductDetails },
      { path: "/about", Component: About },
      { path: "/contact", Component: ContactUs },
      { path: "/login", Component: SignIn },
      { path: "/signup", Component: SignUp },
      { path: "*", Component: PageNotFound },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/manage-profile", Component: UserDashboard },
          { path: "/wishlist", Component: Wishlist },
          { path: "/cart", Component: ViewCart },
          { path: "/vieworders", Component: ViewOrder },
          { path: "/checkout", Component: Checkout },
        ],
      },
    ],
  },
  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={["admin"]} />,
    children: [
      {
        Component: AdminRoot,
        children: [
          { index: true, Component: AdminProfile },
          { path: "products", Component: AdminProduct },
          { path: "categories", Component: AdminCategories },
          { path: "customers", Component: AdminCustomers },
          { path: "orders", Component: AdminOrders },
          { path: "products/add", Component: AddProduct },
          { path: "product/:productId", Component: AddProduct },
          { path: 'category/add', Component: AddCategory },
          { path: 'category/:categoryId', Component: AddCategory },
        ]
      },
    ],
  },
]);

function App() {
  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  )
}

export default App
