import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchInput } from "./SearchInput";

describe("SearchInput", () => {
  it("has a label so users and screen readers know what the box is for", () => {
    render(<SearchInput value="" onChange={vi.fn()} />);

    expect(screen.getByLabelText("Search expenses")).toBeInTheDocument();
  });

  it("shows the value it receives", () => {
    render(<SearchInput value="pizza" onChange={vi.fn()} />);

    expect(screen.getByLabelText("Search expenses")).toHaveValue("pizza");
  });

  it("calls onChange when the user types", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<SearchInput value="" onChange={handleChange} />);

    await user.type(screen.getByLabelText("Search expenses"), "p");

    expect(handleChange).toHaveBeenCalledWith("p");
  });

  it("does not show the clear button when the box is empty", () => {
    render(<SearchInput value="" onChange={vi.fn()} />);

    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();
  });

  it("shows a clear button that empties the search", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<SearchInput value="pizza" onChange={handleChange} />);

    await user.click(screen.getByRole("button", { name: "Clear search" }));

    expect(handleChange).toHaveBeenCalledWith("");
  });
});
