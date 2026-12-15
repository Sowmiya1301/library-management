import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Home from "./pages/Home";
import BookDetail from "./pages/BookDetail";
import AuthForm from "./pages/AuthForm";
import Cart from "./pages/Cart";

function Navbar() {
  // current page
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const loggedIn = !!localStorage.getItem("token");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="flex gap-4 border-b border-border bg-card px-6 py-4">
      <Link to="/books" className="mr-auto font-bold text-primary">
        Online Library
      </Link>
      {!isAuthPage && (
        <>
          <Link to="/cart">Cart</Link>
          {loggedIn ? (
            <button onClick={logout}>Logout</button>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </>
      )}
    </nav>
  );
}

// first page, login, or books if already logged in
function Start() {
  const loggedIn = !!localStorage.getItem("token");
  return <Navigate to={loggedIn ? "/books" : "/login"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-page text-text">
        <Navbar />
        <main className="mx-auto max-w-5xl p-6">
          <Routes>
            <Route path="/" element={<Start />} />
            <Route path="/books" element={<Home />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route
              path="/login"
              element={<AuthForm key="login" mode="login" />}
            />
            <Route
              path="/register"
              element={<AuthForm key="register" mode="register" />}
            />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
