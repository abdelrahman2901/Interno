import {
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
} from "react-router-dom";
import Navbar from "./Features/Components/NavBar/NavBar";
import SmoothScroll from "./Features/Components/Shared/SmoothScroll";
import Admin_Dashboard from "./Features/Pages/Admin-Dashboard/Admin-DashBoard-Page";
import LoginPage from "./Features/Pages/Auth-Pages/Login-Page/Login";
import RegisterPage from "./Features/Pages/Auth-Pages/Register-Page/Register";
import ForgotPasswordPage from "./Features/Pages/Auth-Pages/Forgot-Password-Page/ForgotPassword";
import Home from "./Features/Pages/Home-Page/Home";
import ManageAccount from "./Features/Pages/Manage-Account/ManageAccount";
import WishListPage from "./Features/Pages/WishList-Page/WIshListPage";
import CartPage from "./Features/Pages/Cart-Page/CartPage";
import PaymentPage from "./Features/Pages/Payment-Page/PaymentPage";
import "./App.css";
import ProductsPage from "./Features/Pages/Products-Page/ProductsPage";
import AboutPage from "./Features/Pages/Static-Pages/AboutPage";
import ContactPage from "./Features/Pages/Static-Pages/ContactPage";
import FaqPage from "./Features/Pages/Static-Pages/FaqPage";
import ShippingPage from "./Features/Pages/Static-Pages/ShippingPage";
import ReturnsPage from "./Features/Pages/Static-Pages/ReturnsPage";
import SizeGuidePage from "./Features/Pages/Static-Pages/SizeGuidePage";
import AdminAuthGuard from "./Core/Guards/AdminAuthGuard";
import UnAuthGuard from "./Core/Guards/UnAuthGuard";
import AlertHost from "./Features/Components/Shared/AlertHost/AlertHost";
import WelcomeGate from "./Features/Pages/Landing-Page/WelcomeGate";
import LandingPage from "./Features/Pages/Landing-Page/LandingPage";
import FooterSection from "./Features/Components/FooterSection/Footer";

function AppShell() {
  const location = useLocation();
  const isLanding =
    location.pathname === "/" || location.pathname === "/welcome";

  return (
    <SmoothScroll>
      <AlertHost />
      {!isLanding && <Navbar />}
      <div className="bg-root">
        <Routes>
          <Route path="/" Component={WelcomeGate} />
          <Route path="/welcome" Component={LandingPage} />
          <Route path="/Home" Component={Home} />
          <Route path="/Home/Login" Component={LoginPage} />
          <Route path="/Home/Register" Component={RegisterPage} />
          <Route path="/Home/ForgotPassword" Component={ForgotPasswordPage} />
          <Route path="/Home/About" Component={AboutPage} />
          <Route path="/Home/Contact" Component={ContactPage} />
          <Route path="/Home/FAQ" Component={FaqPage} />
          <Route path="/Home/Shipping" Component={ShippingPage} />
          <Route path="/Home/Returns" Component={ReturnsPage} />
          <Route path="/Home/SizeGuide" Component={SizeGuidePage} />
          <Route
            path="/Home/Admin-DashBoard"
            element={
              <AdminAuthGuard>
                <Admin_Dashboard />
              </AdminAuthGuard>
            }
          />
          <Route
            path="/Home/ManageAccount"
            element={
              <UnAuthGuard>
                <ManageAccount />
              </UnAuthGuard>
            }
          />
          <Route path="/Home/WishList" Component={WishListPage} />
          <Route path="/Home/Cart" Component={CartPage} />
          <Route path="/Home/Products" Component={ProductsPage} />
          <Route
            path="/Home/Cart/OrderPayment"
            element={
              <UnAuthGuard>
                <PaymentPage />
              </UnAuthGuard>
            }
          />
        </Routes>
      </div>
      <FooterSection />
    </SmoothScroll>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
