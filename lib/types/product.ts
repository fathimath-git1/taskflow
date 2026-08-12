// Types for the third-party DummyJSON Products API
// (https://dummyjson.com/products). Only the fields TaskFlow actually
// displays are modeled here — DummyJSON returns more (reviews, dimensions,
// barcode, etc.) that we don't need.

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  thumbnail: string;
  images: string[];
}

export interface ProductListResponse {
  data: Product[];
  meta: {
    total: number;
    skip: number;
    limit: number;
  };
}

// Shape DummyJSON itself returns — used only inside the API route to type
// the raw fetch response before we map it to ProductListResponse.
export interface DummyJsonProductsApiResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
