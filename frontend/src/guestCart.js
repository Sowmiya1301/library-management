export const getGuestCart = () =>
  JSON.parse(localStorage.getItem("guestCart") || "[]");
export const saveGuestCart = (items) =>
  localStorage.setItem("guestCart", JSON.stringify(items));
