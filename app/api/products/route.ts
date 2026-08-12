import { NextRequest, NextResponse } from "next/server";
import type {
  DummyJsonProductsApiResponse,
  ProductListResponse,
} from "@/lib/types/product";

// GET /api/products?search=&limit=&skip=
//
// Thin server-side proxy in front of the third-party DummyJSON Products API
// (https://dummyjson.com/products). Kept deliberately simple: no Supabase,
// no persistence — this route exists purely to demonstrate calling an
// external REST API from the server, handling its failures, and returning
// a normalized shape to the frontend.
const THIRD_PARTY_BASE = "https://dummyjson.com/products";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = params.get("search")?.trim() ?? "";
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 30)));
  const skip = Math.max(0, Number(params.get("skip") ?? 0));

  const targetUrl = search
    ? `${THIRD_PARTY_BASE}/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`
    : `${THIRD_PARTY_BASE}?limit=${limit}&skip=${skip}`;

  let response: Response;
  try {
    // Time-based revalidation: simple server-side caching without adding
    // any extra infrastructure. 60s keeps data reasonably fresh while
    // avoiding a third-party round trip on every request.
    response = await fetch(targetUrl, { next: { revalidate: 60 } });
  } catch {
    // Network failure reaching the third-party API (DNS, timeout, etc).
    return NextResponse.json(
      { error: "Unable to load products. Please try again." },
      { status: 502 }
    );
  }

  if (!response.ok) {
    // Third-party API responded, but with an error status. Don't leak its
    // internal error body to the client — map to a generic message and
    // pass through a sensible status.
    return NextResponse.json(
      { error: "Unable to load products. Please try again." },
      { status: response.status >= 500 ? 502 : response.status }
    );
  }

  let json: DummyJsonProductsApiResponse;
  try {
    json = await response.json();
  } catch {
    return NextResponse.json(
      { error: "Unable to load products. Please try again." },
      { status: 502 }
    );
  }

  const body: ProductListResponse = {
    data: json.products ?? [],
    meta: {
      total: json.total ?? 0,
      skip: json.skip ?? skip,
      limit: json.limit ?? limit,
    },
  };

  return NextResponse.json(body);
}
