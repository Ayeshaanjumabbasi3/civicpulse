import { render, screen, fireEvent, renderHook, waitFor } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import ComplaintFilters from "../src/components/complaints/ComplaintFilters";
import { apiFetch } from "../src/api/client";
import { useStats } from "../src/hooks/useStats";
import type { ApiContract } from "../src/api/types";
import { MemoryRouter } from "react-router-dom";
import Home from "../src/pages/Home";

afterEach(() => vi.unstubAllGlobals());

it("sends the API status, independently of the visible spaces", () => {
  const onChange = vi.fn();
  const contract: ApiContract = {
    categories: [],
    priorities: [],
    statuses: ["in_progress"],
    transitions: { open: [], in_progress: [], resolved: [], rejected: [] },
  };
  render(<ComplaintFilters contract={contract} filters={{}} onChange={onChange} onReset={() => {}} />);
  fireEvent.change(screen.getByLabelText("Filter by status"), { target: { value: "in_progress" } });
  expect(onChange).toHaveBeenCalledWith({ status: "in_progress" });
});

it("converts API validation objects to displayable errors", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(Response.json({ detail: [{ msg: "Invalid location" }] }, { status: 400 })),
  );
  await expect(apiFetch("/complaints")).rejects.toMatchObject({
    detail: "Invalid location",
    status: 400,
  });
});

it("ends the loading state when the service is unavailable", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
  const { result } = renderHook(useStats);
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toBe("Offline");
});

it("uses server totals on the overview", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({
          total: 51,
          by_status: { open: 21, in_progress: 5 },
          resolved: 25,
          by_category: { roads: 51 },
        }),
      ),
  );
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
  expect(await screen.findByText("51")).toBeInTheDocument();
  expect(screen.getByText("21")).toBeInTheDocument();
  expect(screen.queryByText("1,248")).not.toBeInTheDocument();
});
