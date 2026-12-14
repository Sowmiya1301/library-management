import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api, { API_URL } from "../api";
import { getGuestCart, saveGuestCart } from "../guestCart";

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [format, setFormat] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .get(`/books/${id}`)
      .then((res) => {
        setBook(res.data);
        setFormat(res.data.formats[0]);
      })
      .catch(() => setMessage("Book not found"));
  }, [id]);

  const addToCart = async () => {
    if (localStorage.getItem("token")) {
      try {
        await api.post("/cart", { bookId: id, format, quantity: 1 });
        setMessage("Added to cart");
      } catch (error) {
        setMessage(error.response?.data?.message || "Something went wrong");
      }
      return;
    }

    const items = getGuestCart();
    const count = items
      .filter((i) => i.bookId === id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (count >= book.availableCopies) return setMessage("Not enough copies");

    const item = items.find((i) => i.bookId === id && i.format === format);
    if (item) item.quantity += 1;
    else items.push({ bookId: id, title: book.title, format, quantity: 1 });
    saveGuestCart(items);
    setMessage("Added to cart");
  };

  if (!book) return <p>{message || "Loading..."}</p>;

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <img
        src={`${API_URL}/books/${id}/cover`}
        alt={book.title}
        className="w-56 self-start"
      />
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">{book.title}</h1>
        <p>
          {book.author} · {book.category}
        </p>
        <p>{book.description}</p>
        <p>Available copies: {book.availableCopies}</p>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          className="rounded border border-border bg-card px-3 py-2"
        >
          {book.formats.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <button
          onClick={addToCart}
          disabled={!book.availableCopies}
          className="ml-3 rounded bg-primary px-4 py-2 text-white disabled:opacity-40"
        >
          Add to Cart
        </button>
        <p>{message}</p>
      </div>
    </div>
  );
}
