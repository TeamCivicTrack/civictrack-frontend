import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

test("renders CivicTrack home page", () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByText(/Fix Your City/i)).toBeInTheDocument();
  expect(screen.getByText(/Browse by Category/i)).toBeInTheDocument();
});
