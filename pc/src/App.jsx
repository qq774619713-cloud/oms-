import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import OrderList from './pages/Sales/OrderList'
import ReturnList from './pages/Sales/ReturnList'
import PurchaseOrder from './pages/Purchase/Order'
import PurchaseReturn from './pages/Purchase/Return'
import WarehouseIn from './pages/Warehouse/In'
import WarehouseOut from './pages/Warehouse/Out'
import Material from './pages/Price/Material'
import Craft from './pages/Price/Craft'
import PriceRule from './pages/Price/PriceRule'
import DiscountRule from './pages/Price/DiscountRule'
import QuoteOrder from './pages/Price/QuoteOrder'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sales/order" element={<OrderList />} />
        <Route path="/sales/return" element={<ReturnList />} />
        <Route path="/purchase/order" element={<PurchaseOrder />} />
        <Route path="/purchase/return" element={<PurchaseReturn />} />
        <Route path="/warehouse/in" element={<WarehouseIn />} />
        <Route path="/warehouse/out" element={<WarehouseOut />} />
        <Route path="/price/material" element={<Material />} />
        <Route path="/price/craft" element={<Craft />} />
        <Route path="/price/rule" element={<PriceRule />} />
        <Route path="/price/discount" element={<DiscountRule />} />
        <Route path="/price/quote" element={<QuoteOrder />} />
      </Route>
    </Routes>
  )
}

export default App
