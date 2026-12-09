import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { encodeMatch } from "./link";
import Reveal from "./Reveal";

const visit = (hash: string) => {
  window.location.hash = hash;
  render(<Reveal />);
};

afterEach(() => {
  window.location.hash = "";
});

describe("Reveal page", () => {
  it("greets the giver with a sealed envelope", () => {
    visit(encodeMatch({ giver: "Ann", receiver: "Bob" }));
    expect(screen.getByRole("heading", { name: "Hi Ann" })).toBeInTheDocument();
    expect(screen.getByRole("button", { pressed: false })).toHaveAccessibleName(/^AnnSealed/);
  });

  it("opens to show only that person's match", async () => {
    visit(encodeMatch({ giver: "Ann", receiver: "Bob" }));
    await userEvent.setup().click(screen.getByRole("button"));
    expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("Ann gives toBobTap to seal again");
  });

  it.each(["", "garbage"])("explains when the link is broken: %j", (hash) => {
    visit(hash);
    expect(screen.getByRole("heading", { name: /doesn.t work/ })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
