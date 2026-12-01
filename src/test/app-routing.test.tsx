import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";
import { DemoProvider } from "@/lib/dovan/store";
import { HomeView } from "@/components/dovan/home-view";
import { ProductDetailView } from "@/components/dovan/product-detail-view";
import { shopHref } from "@/components/dovan/shared";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

describe("Next.js storefront views & routing helpers", () => {
  it("builds clean shop query URLs", () => {
    expect(shopHref()).toBe("/shop");
    expect(shopHref({ deals: true })).toBe("/shop?deals=true");
    expect(shopHref({ category: "Dairy & Eggs", sort: "low" })).toBe(
      "/shop?category=Dairy+%26+Eggs&sort=low",
    );
  });

  it("renders the homepage storefront inside DemoProvider", () => {
    render(
      <DemoProvider>
        <HomeView />
      </DemoProvider>,
    );

    expect(screen.getByText(/Fresh finds\./i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Shop fresh now/i })).toHaveAttribute("href", "/shop");
  });

  it("renders product details for a valid catalog item", () => {
    render(
      <DemoProvider>
        <ProductDetailView id="avocado" />
      </DemoProvider>,
    );

    expect(screen.getByRole("heading", { name: /Fresh Hass Avocado/i })).toBeInTheDocument();
  });
});
