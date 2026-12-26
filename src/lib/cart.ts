
export function getCartStorageKey(): string {
  if (typeof window === "undefined") {
    return "greenbasket-cart-guest";
  }

  const savedUser = localStorage.getItem("greenbasket-user");

  if (!savedUser) {
    return "greenbasket-cart-guest";
  }

  try {
    const user = JSON.parse(savedUser);
    const userId = user.email || user._id || user.id;

    if (!userId) {
      return "greenbasket-cart-guest";
    }

    return `greenbasket-cart-${String(userId).trim().toLowerCase()}`;
  } catch {
    return "greenbasket-cart-guest";
  }
}
