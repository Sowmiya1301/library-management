import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { getGuestCart, saveGuestCart } from "../guestCart";

const FEE_PER_BOOK = 100;

// make guest items look like server items
const toView = (items) =>
  items.map((i) => ({
    ...i,
    _id: `${i.bookId}-${i.format}`,
    book: { title: i.title },
  }));

export default function Cart() {
  const navigate = useNavigate();
  const loggedIn = !!localStorage.getItem("token");
  const [items, setItems] = useState(() =>
    loggedIn ? [] : toView(getGuestCart()),
  );
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loggedIn) return;
    api
      .get("/cart")
      .then((res) => setItems(res.data.items))
      .catch(() => setMessage("Could not load cart"));
  }, [loggedIn]);

  const showError = (error) =>
    setMessage(error.response?.data?.message || "Something went wrong");

  const saveGuest = (next) => {
    saveGuestCart(next);
    setItems(toView(next));
  };

  const changeQuantity = async (item, quantity) => {
    if (quantity < 1) return;
    setMessage("");
    try {
      if (loggedIn) {
        const { data } = await api.put(`/cart/${item._id}`, { quantity });
        return setItems(data.items);
      }
      const guest = getGuestCart();
      if (quantity > item.quantity) {
        const { data } = await api.get(`/books/${item.bookId}`);
        const count = guest
          .filter((i) => i.bookId === item.bookId)
          .reduce((sum, i) => sum + i.quantity, 0);
        if (count >= data.availableCopies)
          return setMessage("Not enough copies");
      }
      saveGuest(
        guest.map((i) =>
          i.bookId === item.bookId && i.format === item.format
            ? { ...i, quantity }
            : i,
        ),
      );
    } catch (error) {
      showError(error);
    }
  };

  const removeItem = async (item) => {
    setMessage("");
    try {
      if (loggedIn) {
        const { data } = await api.delete(`/cart/${item._id}`);
        return setItems(data.items);
      }
      saveGuest(
        getGuestCart().filter(
          (i) => !(i.bookId === item.bookId && i.format === item.format),
        ),
      );
    } catch (error) {
      showError(error);
    }
  };

  const checkout = async () => {
    if (!loggedIn) return navigate("/login");
    setBusy(true); // stops double clicks
    try {
      const { data } = await api.post("/rentals/checkout");
      setResult(data);
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  };

  if (result) {
    const { order, emailSent } = result;
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Rental confirmed</h1>
        <p>Order ID: {order._id}</p>
        {order.items.map((i) => (
          <p key={i._id}>
            {i.title} ({i.format}) x {i.quantity}
          </p>
        ))}
        <p>Total fee: Rs. {order.totalFee}</p>
        <p>Due date: {new Date(order.dueDate).toDateString()}</p>
        <p>
          {emailSent
            ? "Confirmation email sent."
            : "Order saved, but the email failed."}
        </p>
      </div>
    );
  }

  const total = items.reduce((sum, i) => sum + i.quantity * FEE_PER_BOOK, 0);
  const button = "rounded border border-border bg-card px-3 py-1";

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Your Cart</h1>
      {message && <p className="text-red-600">{message}</p>}
      {items.length === 0 && <p>Your cart is empty.</p>}

      {items.map((item) => (
        <div
          key={item._id}
          className="flex items-center gap-3 rounded border border-border bg-card p-3"
        >
          <p className="mr-auto">
            {item.book?.title} ({item.format})
          </p>
          <button
            className={button}
            onClick={() => changeQuantity(item, item.quantity - 1)}
          >
            -
          </button>
          <span>{item.quantity}</span>
          <button
            className={button}
            onClick={() => changeQuantity(item, item.quantity + 1)}
          >
            +
          </button>
          <button className="text-red-600" onClick={() => removeItem(item)}>
            Remove
          </button>
        </div>
      ))}

      {items.length > 0 && (
        <>
          <p className="font-bold">Total: Rs. {total}</p>
          <button
            onClick={checkout}
            disabled={busy}
            className="rounded bg-primary px-4 py-2 text-white disabled:opacity-40"
          >
            {!loggedIn
              ? "Login to checkout"
              : busy
                ? "Processing..."
                : "Checkout"}
          </button>
        </>
      )}
    </div>
  );
}
