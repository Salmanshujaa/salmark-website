export async function generateDescription(product: {
  name: string;
  category: string;
  model_number: string;
  min_order: number;
}) {
  const response = await fetch("/api/ai/description", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });

  if (!response.ok) {
    throw new Error("Failed to generate description");
  }

  return response.json();
}