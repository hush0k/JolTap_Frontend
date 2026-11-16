import { useQuery, useQueryClient } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { QueryProvider } from "./QueryProvider"

function Greeting({ name }: { name: string }) {
  const { data, isPending } = useQuery({
    queryKey: ["greeting", name],
    queryFn: async () => `hello ${name}`,
  })

  if (isPending) return <p>loading</p>
  return <p>{data}</p>
}

function DefaultsProbe() {
  const client = useQueryClient()
  const defaults = client.getDefaultOptions().queries
  return (
    <dl>
      <dt>staleTime</dt>
      <dd data-testid="staleTime">{String(defaults?.staleTime)}</dd>
      <dt>retry</dt>
      <dd data-testid="retry">{String(defaults?.retry)}</dd>
      <dt>refetchOnWindowFocus</dt>
      <dd data-testid="refetchOnWindowFocus">{String(defaults?.refetchOnWindowFocus)}</dd>
    </dl>
  )
}

describe("QueryProvider", () => {
  it("lets child components run useQuery and render the result", async () => {
    render(
      <QueryProvider>
        <Greeting name="Aida" />
      </QueryProvider>,
    )

    expect(screen.getByText("loading")).toBeInTheDocument()
    expect(await screen.findByText("hello Aida")).toBeInTheDocument()
  })

  it("applies the app-wide query defaults", () => {
    render(
      <QueryProvider>
        <DefaultsProbe />
      </QueryProvider>,
    )

    expect(screen.getByTestId("staleTime")).toHaveTextContent("60000")
    expect(screen.getByTestId("retry")).toHaveTextContent("1")
    expect(screen.getByTestId("refetchOnWindowFocus")).toHaveTextContent("false")
  })
})
