import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

const getApiHealth = createServerFn({ method: "GET" }).handler(async () => {
  const { env } = await import("cloudflare:workers");
  const { getRequest } = await import("@tanstack/react-start/server");
  const url = new URL("/api/health", getRequest().url);
  const response = await env.API.fetch(url);
  if (!response.ok) {
    throw new Error(`API health check failed: ${response.status}`);
  }

  const data = (await response.json()) as { status: string };
  return data.status;
});
export const Route = createFileRoute("/")({
  loader: () => getApiHealth(),
  component: Home,
});

function Home() {
  const status = Route.useLoaderData();
  return (
    <main>
      <h1>Welcome to TanStack Start</h1>
      <p>
        Edit <code>src/routes/index.tsx</code> to get started.
      </p>
      <p>API Health Status: {status}</p>
    </main>
  );
}
