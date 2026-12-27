import { renderToPipeableStream } from "react-dom/server";
import { QueryClient, QueryClientProvider, dehydrate } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router";
import { Writable } from "node:stream";
import { Buffer } from "node:buffer";
import { AuthProvider } from "./auth/AuthContext.jsx";
import { ToastProvider } from "./components/ui.jsx";
import { ThemeProvider } from "./theme/ThemeContext.jsx";
import AppRoutes from "./AppRoutes.jsx";

export async function renderRoute(path, queries) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false, refetchOnWindowFocus: false } },
  });
  for (const [queryKey, data] of queries) {
    queryClient.setQueryData(queryKey, data, { updatedAt: Date.now() });
  }
  const helmetContext = {};
  const tree = (
    <HelmetProvider context={helmetContext}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <StaticRouter location={path}><AppRoutes /></StaticRouter>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
  const html = await renderStream(tree);
  const helmet = helmetContext.helmet;
  return {
    html,
    head: helmet
      ? [helmet.title.toString(), helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()].join("\n")
      : "",
    queryState: dehydrate(queryClient),
  };
}

function renderStream(tree) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let stream;
    const writer = new Writable({
      write(chunk, _encoding, callback) {
        chunks.push(chunk);
        callback();
      },
      final(callback) {
        resolve(Buffer.concat(chunks).toString("utf8"));
        callback();
      },
    });
    stream = renderToPipeableStream(tree, {
      onAllReady() {
        stream.pipe(writer);
      },
      onShellError(error) {
        reject(error);
      },
      onError(error) {
        reject(error);
      },
    });
  });
}
