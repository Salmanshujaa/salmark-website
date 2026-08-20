export interface Product {
  id: number;
  model_number: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  min_order: number;
  created_at: string;
}