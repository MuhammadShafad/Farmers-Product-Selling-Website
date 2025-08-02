
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import Homepage from './pages/Homepage.jsx';
import Registerpage from './pages/Registerpage.jsx';
import Loginpage from './pages/Loginpage.jsx';
import Forgot from './pages/Forgot.jsx';
import AddProduct from './pages/AddProduct.jsx';
import Profilepage from './pages/Profilepage.jsx';
import MainPage from './pages/MainPage.jsx';
import Addcompany from './pages/Addcompany.jsx';
import Editcompany from './pages/Editcompany.jsx';
import Buypage from './pages/Buypage.jsx';
import SellerPage from './pages/Sellerpage.jsx';
import Editprofile from './pages/Editprofile.jsx';
import Editproduct from './pages/Editproduct.jsx';
import Proceedbuypage from './pages/Proceedbuypage.jsx';
import PaymentConfirm from './pages/PaymentConfirm.jsx';
import Adminloginpage from './adminsection/Adminloginpage.jsx';
import Dashboard from './adminsection/Dashboard.jsx';


const App = () => {
  
  const storedUserData = localStorage.getItem("user");
  let user = {};
  if (storedUserData) {
    try {
      if (storedUserData === "undefined") {
        user = {};
      } else {
        user = JSON.parse(storedUserData);
      }
    } catch (e) {
      console.error("Failed to parse user data from localStorage:", e);
      localStorage.removeItem('user');
      user = {};
    }
  }

  const storedAdminData = localStorage.getItem('admin'); 
  let admin = null;
  if (storedAdminData) {
    try {
      admin = JSON.parse(storedAdminData);
    } catch (e) {
      console.error("Failed to parse admin data from localStorage:", e);
      localStorage.removeItem('admin');
    }
  }
  
  return (
    <div>
      <ToastContainer />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/register" element={<Registerpage />} />
          <Route path="/login" element={<Loginpage />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/addProduct" element={<AddProduct />} />
          <Route path="/profile" element={<Profilepage />} />
          <Route path="/main" element={<MainPage name={user.name || ""} />} />
          <Route path='/sellerpage' element={<SellerPage />} />
          <Route path='/addCompany' element={<Addcompany />} />
          <Route path='/editCompany' element={<Editcompany />} />
          <Route path='/buy/:id' element={<Buypage />} />
          <Route path='editProfile' element={<Editprofile />} />
          <Route path='/editProduct/:id' element={<Editproduct />} />
          <Route path='/proceedbuy' element={<Proceedbuypage />} />
          <Route path='paymentconfirm' element={<PaymentConfirm />} />
          <Route path='/adminlogin' element={<Adminloginpage />} />
          <Route path='/dashboard' element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
};

export default App;
