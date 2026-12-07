import "@testing-library/jest-dom/jest-globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DemoProvider } from "@/lib/dovan/store";
import { AccountView } from "@/components/dovan/account-view";
import { PersonalInfoSection } from "@/components/dovan/personal-info-section";
import { EditProfileSection } from "@/components/dovan/edit-profile-section";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/account/profile",
  useSearchParams: () => new URLSearchParams(),
}));

describe("Profile navigation flow (Account -> Personal Information -> Edit Profile)", () => {
  beforeEach(() => {
    mockPush.mockClear();
    window.localStorage.clear();
  });

  it("links Edit profile on AccountView to /account/edit-profile (never /account/settings)", () => {
    render(
      <DemoProvider>
        <AccountView section="profile" />
      </DemoProvider>,
    );

    const editLinks = screen
      .getAllByRole("link")
      .filter((el) => el.getAttribute("href") === "/account/edit-profile");
    expect(editLinks.length).toBeGreaterThan(0);

    const personalInfoLinks = screen
      .getAllByRole("link")
      .filter((el) => el.getAttribute("href") === "/account/personal-info");
    expect(personalInfoLinks.length).toBeGreaterThan(0);
  });

  it("renders PersonalInfoSection with Basic Details, Contact & Security, and Edit -> /account/edit-profile", () => {
    render(
      <DemoProvider>
        <PersonalInfoSection />
      </DemoProvider>,
    );

    expect(screen.getByText("Basic details")).toBeInTheDocument();
    expect(screen.getByText("Contact & account security")).toBeInTheDocument();
    expect(screen.getAllByText("@abishek.stha").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Edit/i })).toHaveAttribute(
      "href",
      "/account/edit-profile",
    );
  });

  it("persists updated profile on Save changes and returns to /account/personal-info without saving on Cancel", () => {
    const { rerender } = render(
      <DemoProvider>
        <EditProfileSection />
      </DemoProvider>,
    );

    const nameInput = screen.getByLabelText(/Full name/i) as HTMLInputElement;
    expect(nameInput.value).toBe("Abishek Stha");

    // Cancel returns without saving
    fireEvent.change(nameInput, { target: { value: "Unsaved Name" } });
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(mockPush).toHaveBeenCalledWith("/account/personal-info");

    mockPush.mockClear();
    rerender(
      <DemoProvider>
        <EditProfileSection />
      </DemoProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "Sita Gurung" },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: "sita.g" },
    });
    fireEvent.change(screen.getByLabelText(/Phone number/i), {
      target: { value: "9801122334" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Save changes/i }));
    expect(mockPush).toHaveBeenCalledWith("/account/personal-info");

    const saved = JSON.parse(window.localStorage.getItem("dovan-demo-v1") ?? "{}");
    expect(saved.profile.name).toBe("Sita Gurung");
    expect(saved.profile.username).toBe("sita.g");
    expect(saved.profile.phone).toBe("9801122334");
  });
});
