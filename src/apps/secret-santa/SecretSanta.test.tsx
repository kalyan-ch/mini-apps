import { render, screen, waitFor, within } from "@testing-library/react";
import { computeAccessibleName } from "dom-accessibility-api";
import { decodeMatch, REVEAL_PATH } from "./link";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import SecretSanta from "./SecretSanta";

function setup(...names: string[]) {
  const user = userEvent.setup();
  render(<SecretSanta />);
  const input = screen.getByLabelText("Name");
  const add = async (...ns: string[]) => {
    for (const n of ns) await user.type(input, `${n}{Enter}`);
  };
  return { user, input, add, ready: add(...names) };
}

const participants = () =>
  within(screen.getByRole("region", { name: "Participants" }))
    .queryAllByRole("listitem")
    .map((li) => li.textContent?.slice(1)); // drop the avatar initial
const drawButton = () => screen.getByRole("button", { name: /draw pairs|redraw/i });
// What a screen reader announces for an envelope:
//   sealed → "AnnSealed · tap to open", open → "Ann gives toBobTap to seal again"
const envelopeFor = (giver: string) => screen.getByRole("button", { name: new RegExp(`^${giver}(Sealed|\\sgives to)`) });
const receiverOf = (giver: string) => computeAccessibleName(envelopeFor(giver)).match(/gives to(.+)Tap to seal again$/)?.[1];

async function drawAndPassScreen(user: ReturnType<typeof userEvent.setup>) {
  await user.click(drawButton());
  await user.click(screen.getByRole("tab", { name: "Pass the screen" }));
}

describe("Participants", () => {
  it("adds names with Enter and clears the input", async () => {
    const { input, ready } = setup("Ann", "Bob");
    await ready;
    expect(participants()).toEqual(["Ann", "Bob"]);
    expect(input).toHaveValue("");
    expect(screen.getByText("2 people")).toBeInTheDocument();
  });

  it("capitalizes the first letter of each word and tidies spaces", async () => {
    const { ready } = setup("  mary   jane ", "mcDonald");
    await ready;
    expect(participants()).toEqual(["Mary Jane", "McDonald"]);
  });

  it("ignores blank names", async () => {
    const { input, ready } = setup("Ann", "   ");
    await ready;
    expect(participants()).toEqual(["Ann"]);
    expect(input).toHaveValue("   ");
  });

  it("ignores case-insensitive duplicates and keeps the text to fix", async () => {
    const { input, ready } = setup("Ann", "ANN");
    await ready;
    expect(participants()).toEqual(["Ann"]);
    expect(screen.getByText("1 person")).toBeInTheDocument();
    expect(input).toHaveValue("ANN");
  });

  it("removes a name", async () => {
    const { user, ready } = setup("Ann", "Bob");
    await ready;
    await user.click(screen.getByRole("button", { name: "Remove Ann" }));
    expect(participants()).toEqual(["Bob"]);
  });
});

describe("Rules", () => {
  it("adds a rule and removes it", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await user.selectOptions(screen.getByLabelText("Person"), "Ann");
    await user.selectOptions(screen.getByLabelText("Can't draw"), "Bob");
    await user.click(screen.getByRole("button", { name: "+ Add rule" }));
    expect(screen.getByText("1 rule")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove rule Ann and Bob" }));
    expect(screen.getByText("0 rules")).toBeInTheDocument();
  });

  it("can't pick the same person on both sides", async () => {
    const { user, ready } = setup("Ann", "Bob");
    await ready;
    await user.selectOptions(screen.getByLabelText("Person"), "Ann");
    const options = within(screen.getByLabelText("Can't draw")).getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["Pick someone", "Bob"]);
  });

  it("drops a person's rules when they are removed", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await user.selectOptions(screen.getByLabelText("Person"), "Ann");
    await user.selectOptions(screen.getByLabelText("Can't draw"), "Bob");
    await user.click(screen.getByRole("button", { name: "+ Add rule" }));
    await user.click(screen.getByRole("button", { name: "Remove Bob" }));
    expect(screen.getByText("0 rules")).toBeInTheDocument();
  });

  it("shows an error when the rules make a draw impossible", async () => {
    const { user, ready } = setup("Ann", "Bob");
    await ready;
    await user.selectOptions(screen.getByLabelText("Person"), "Ann");
    await user.selectOptions(screen.getByLabelText("Can't draw"), "Bob");
    await user.click(screen.getByRole("button", { name: "+ Add rule" }));
    await user.click(drawButton());
    expect(screen.getByRole("alert")).toHaveTextContent(/no valid draw/i);
    expect(screen.queryByText("Drawn")).not.toBeInTheDocument();
  });
});

describe("Draw", () => {
  it("is disabled until there are 2 people", async () => {
    const { add, ready } = setup("Ann");
    await ready;
    expect(drawButton()).toBeDisabled();
    await add("Bob");
    expect(drawButton()).toBeEnabled();
  });

  it("seals one envelope per person", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await drawAndPassScreen(user);
    expect(screen.getByText("Drawn")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(3);
    expect(screen.getByText("0 of 3 have peeked")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /redraw/i })).toBeInTheDocument();
  });

  it("opens an envelope to show who the giver buys for, and seals it again", async () => {
    const { user, ready } = setup("Ann", "Bob");
    await ready;
    await drawAndPassScreen(user);

    await user.click(envelopeFor("Ann"));
    expect(envelopeFor("Ann")).toHaveAttribute("aria-pressed", "true");
    expect(receiverOf("Ann")).toBe("Bob");
    expect(screen.getByText("1 of 2 have peeked")).toBeInTheDocument();

    await user.click(envelopeFor("Ann"));
    expect(envelopeFor("Ann")).toHaveAttribute("aria-pressed", "false");
    expect(envelopeFor("Ann")).toHaveAccessibleName(/Sealed/);
    expect(screen.getByText("1 of 2 have peeked")).toBeInTheDocument(); // peeking is remembered
  });

  it("never shows a person drawing themselves", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat", "Dan");
    await ready;
    await drawAndPassScreen(user);
    await user.click(screen.getByRole("button", { name: /show all/i }));
    const receivers = ["Ann", "Bob", "Cat", "Dan"].map((giver) => {
      const receiver = receiverOf(giver);
      expect(receiver).not.toBe(giver);
      return receiver;
    });
    expect([...receivers].sort()).toEqual(["Ann", "Bob", "Cat", "Dan"]); // everyone receives once
  });

  it("Show all opens every envelope and Hide all seals them", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await drawAndPassScreen(user);

    await user.click(screen.getByRole("button", { name: /show all/i }));
    expect(screen.queryAllByRole("button", { pressed: false })).toHaveLength(0);
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(3);
    expect(screen.getByText("3 of 3 have peeked")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /hide all/i }));
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(3);
    expect(screen.getByRole("button", { name: /show all/i })).toBeInTheDocument();
  });

  it("Redraw seals everything and resets progress", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await drawAndPassScreen(user);
    await user.click(envelopeFor("Ann"));
    await user.click(drawButton());
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(3);
    expect(screen.getByText("0 of 3 have peeked")).toBeInTheDocument();
  });

  it("clears the draw when the group changes", async () => {
    const { user, add, ready } = setup("Ann", "Bob");
    await ready;
    await user.click(drawButton());
    await add("Cat");
    expect(screen.queryByText("Drawn")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { pressed: false })).not.toBeInTheDocument();
  });
});

describe("Send links", () => {
  it("is the default after a draw and hides every match", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await user.click(drawButton());
    expect(screen.getByRole("tab", { name: "Send links" })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("button", { pressed: false })).not.toBeInTheDocument(); // no envelopes
    expect(screen.queryByText(/gives to/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /show all/i })).not.toBeInTheDocument();
  });

  it("copies a private link that reveals only that person's match", async () => {
    const { user, ready } = setup("Ann", "Bob", "Cat");
    await ready;
    await user.click(drawButton());

    const matches = [];
    for (const giver of ["Ann", "Bob", "Cat"]) {
      await user.click(screen.getByRole("button", { name: `Copy ${giver}'s link` }));
      const url = new URL(await navigator.clipboard.readText());
      expect(url.pathname).toBe(REVEAL_PATH);
      const match = decodeMatch(url.hash.slice(1))!;
      expect(match.giver).toBe(giver);
      expect(match.receiver).not.toBe(giver);
      matches.push(match.receiver);
    }
    expect(matches.sort()).toEqual(["Ann", "Bob", "Cat"]); // the links add up to a full draw
  });

  it("tracks which links have been copied", async () => {
    const { user, ready } = setup("Ann", "Bob");
    await ready;
    await user.click(drawButton());
    expect(screen.getByText("0 of 2 links copied")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Copy Ann's link" }));
    expect(screen.getByRole("button", { name: "Copy Ann's link" })).toHaveTextContent("Copied");
    expect(screen.getByText("1 of 2 links copied")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /redraw/i }));
    expect(screen.getByText("0 of 2 links copied")).toBeInTheDocument(); // old links are stale
  });

  it("can copy the same link again, with fresh feedback each time", async () => {
    const { user, ready } = setup("Ann", "Bob");
    await ready;
    await user.click(drawButton());
    const copy = () => screen.getByRole("button", { name: "Copy Ann's link" });

    await user.click(copy());
    const first = await navigator.clipboard.readText();
    await waitFor(() => expect(copy()).toHaveTextContent("Copy again"), { timeout: 3000 });

    await navigator.clipboard.writeText("");
    await user.click(copy());
    expect(copy()).toHaveTextContent("Copied");
    const second = await navigator.clipboard.readText();
    expect(decodeMatch(new URL(second).hash.slice(1))).toEqual(decodeMatch(new URL(first).hash.slice(1)));
    expect(screen.getByText("1 of 2 links copied")).toBeInTheDocument(); // still one person
  });
});
