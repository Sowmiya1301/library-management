import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { Link } from "react-router-dom";
import { getGuestCart, saveGuestCart } from "../guestCart";

export default function AuthForm({ mode }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const isRegister = mode === "register";

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const { data } = await api.post(`/auth/${mode}`, body);
      localStorage.setItem("token", data.token);

      const items = getGuestCart();
      const merge =
        items.length > 0 &&
        window.confirm("Add the guest cart books to your account?");

      if (merge) await api.post("/cart/merge", { items });
      saveGuestCart([]); // clear the guest cart either way

      navigate(merge ? "/cart" : "/books");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const input = "w-full rounded border border-border bg-card px-3 py-2";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">
        {isRegister ? "Register" : "Login"}
      </h1>
      {isRegister && (
        <input name="name" placeholder="Name" required className={input} />
      )}
      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        className={input}
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        className={input}
      />
      {error && <p className="text-red-600">{error}</p>}
      <button className="w-full rounded bg-primary py-2 text-white">
        {isRegister ? "Register" : "Login"}
      </button>

      <p className="text-center text-sm">
        {isRegister ? "Already have an account? " : "Don't have an account? "}
        <Link
          to={isRegister ? "/login" : "/register"}
          className="text-primary underline"
        >
          {isRegister ? "Login" : "Sign up"}
        </Link>
      </p>
      <p className="text-center text-sm">
        <Link to="/books" className="text-primary underline">
          Continue as guest
        </Link>
      </p>
    </form>
  );
}
