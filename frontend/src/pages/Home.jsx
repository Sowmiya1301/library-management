import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { API_URL } from "../api";

const field = "rounded border border-border bg-card px-3 py-2";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ books: [], page: 1, totalPages: 1 });
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false; // skip old responses
    api
      .get("/books", { params: Object.fromEntries(params) })
      .then((res) => {
        if (!ignore) {
          setData(res.data);
          setError("");
        }
      })
      .catch(() => {
        if (!ignore) setError("Could not load books");
      });
    return () => {
      ignore = true;
    };
  }, [params]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page"); // new filter starts at page 1
    setParams(next);
  };

  const select = (key, label, options) => (
    <select
      className={field}
      value={params.get(key) || ""}
      onChange={(e) => update(key, e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  const handleSearch = (e) => {
    e.preventDefault();
    update("search", e.target.search.value.trim());
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            name="search"
            defaultValue={params.get("search") || ""}
            placeholder="Search books"
            className={field}
          />
          <button className="rounded bg-primary px-4 text-white">Search</button>
        </form>
        {select("category", "All categories", [
          "Fiction",
          "Non-Fiction",
          "Academic",
          "Comics",
        ])}
        {select("format", "All formats", ["Hardcover", "Paperback", "E-Book"])}
        {select("availability", "All books", ["available"])}
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {!error && data.books.length === 0 && <p>No books found.</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {data.books.map((book) => (
          <Link
            key={book._id}
            to={`/books/${book._id}`}
            className="rounded border border-border bg-card p-2"
          >
            <img
              src={`${API_URL}/books/${book._id}/cover`}
              alt={book.title}
              className="h-48 w-full object-cover"
            />
            <p className="mt-2 font-semibold">{book.title}</p>
            <p className="text-sm">{book.author}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-4">
        <button
          disabled={data.page <= 1}
          onClick={() => update("page", String(data.page - 1))}
          className="disabled:opacity-40"
        >
          Previous
        </button>
        <span>
          Page {data.page} of {data.totalPages || 1}
        </span>
        <button
          disabled={data.page >= data.totalPages}
          onClick={() => update("page", String(data.page + 1))}
          className="disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </>
  );
}
