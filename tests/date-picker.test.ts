import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"
import {
  DatePickerInput,
  DateRangePickerInput,
} from "@/components/custom/date-picker"

it.each([
  ["2025-06-01", "June 01, 2025"],
  ["2024-02-29", "February 29, 2024"],
  ["2025-02-29", ""],
  ["", ""],
])("renders local date %s as editable text", (value, display) => {
  const html = renderToStaticMarkup(
    createElement(DatePickerInput, {
      value,
      onValueChange: vi.fn(),
      id: "date",
    }),
  )
  expect(html).toContain(`value="${display}"`)
  expect(html).toContain('aria-label="Select date"')
  expect(html).not.toContain('type="date"')
})

it("keeps the submitted local timestamp separate from the displayed date", () => {
  const html = renderToStaticMarkup(
    createElement(DatePickerInput, {
      value: "2026-01-01T00:15",
      name: "schedule",
      withTime: true,
      onValueChange: vi.fn(),
    }),
  )
  expect(html).toContain('value="January 01, 2026"')
  expect(html).toContain('value="00:15"')
  expect(html).toContain('value="2026-01-01T00:15"')
  expect(html).not.toContain('type="datetime-local"')
})

it("renders the sprint as a single range", () => {
  const html = renderToStaticMarkup(
    createElement(DateRangePickerInput, {
      id: "dates",
      from: "2026-12-04",
      to: "2027-01-01",
      onValueChange: vi.fn(),
    }),
  )
  expect(html).toContain("Dec 04, 2026 – Jan 01, 2027")
})
