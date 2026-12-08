import "@testing-library/jest-dom/jest-globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";
import { MobileFilterSheet } from "@/components/dovan/mobile-filter-sheet";
import { initialProducts } from "@/lib/dovan/catalog";

describe("MobileFilterSheet", () => {
  it("keeps changes in draft until Apply Filters is clicked and supports Clear All", () => {
    const onApply = jest.fn();
    const onClose = jest.fn();

    render(
      <MobileFilterSheet
        open
        onClose={onClose}
        onApply={onApply}
        products={initialProducts}
        values={{
          category: undefined,
          minPrice: 0,
          maxPrice: 500,
          availability: "all",
          minRating: 0,
          deals: undefined,
        }}
      />,
    );

    // Select a category, rating, and availability
    fireEvent.click(screen.getByRole("button", { name: "Bakery" }));
    fireEvent.click(screen.getByRole("button", { name: /4★ & above/i }));
    fireEvent.click(screen.getByRole("button", { name: "In Stock" }));

    // Should not apply before clicking Apply Filters
    expect(onApply).not.toHaveBeenCalled();

    // Active count badge should reflect 3 active draft filters
    expect(screen.getByText("3 active")).toBeInTheDocument();

    // Clear All resets draft
    fireEvent.click(screen.getByRole("button", { name: "Clear All" }));
    expect(screen.queryByText(/active/)).not.toBeInTheDocument();

    // Select Bakery and Apply
    fireEvent.click(screen.getByRole("button", { name: "Bakery" }));
    fireEvent.click(screen.getByRole("button", { name: /Apply Filters/i }));

    expect(onApply).toHaveBeenCalledWith({
      category: "Bakery",
      minPrice: 0,
      maxPrice: 500,
      availability: "all",
      minRating: 0,
      deals: undefined,
    });
    expect(onClose).toHaveBeenCalled();
  });
});
