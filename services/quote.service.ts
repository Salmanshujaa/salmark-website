export interface QuoteItem {
  id: number;
  model_number: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
}

const STORAGE_KEY = "salmark_quote";

export function getQuote(): QuoteItem[] {
  if (typeof window === "undefined") return [];

  const data = localStorage.getItem(STORAGE_KEY);

  return data ? JSON.parse(data) : [];
}

export function saveQuote(items: QuoteItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function addToQuote(item: QuoteItem) {
  const items = getQuote();

  const existing = items.find((i) => i.id === item.id);

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    items.push(item);
  }

  saveQuote(items);

  window.dispatchEvent(new Event("quoteUpdated"));
}

export function removeFromQuote(id: number) {
  const items = getQuote().filter((i) => i.id !== id);

  saveQuote(items);

  window.dispatchEvent(new Event("quoteUpdated"));
}

export function updateQuantity(id: number, quantity: number) {
  const items = getQuote();

  const item = items.find((i) => i.id === id);

  if (!item) return;

  item.quantity = quantity;

  saveQuote(items);

  window.dispatchEvent(new Event("quoteUpdated"));
}

export function clearQuote() {
  localStorage.removeItem(STORAGE_KEY);

  window.dispatchEvent(new Event("quoteUpdated"));
}