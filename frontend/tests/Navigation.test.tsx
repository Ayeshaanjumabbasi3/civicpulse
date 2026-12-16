import { afterEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import AppLayout from "../src/components/layout/AppLayout";

afterEach(() => vi.unstubAllGlobals());
it("navigates successfully even if scrollTo returns a promise", async () => {
  vi.stubGlobal("scrollTo", vi.fn().mockResolvedValue(undefined));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ provider: "rules" })));
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<p>Start</p>} />
          <Route path="/dashboard" element={<p>Reports loaded</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByText("rules");
  fireEvent.click(screen.getByRole("link", { name: "Operations" }));
  expect(await screen.findByText("Reports loaded")).toBeInTheDocument();
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});
