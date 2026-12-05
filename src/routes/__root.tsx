import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import "../styles.css";
import "../routes/workspace.css";

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f7f4ed" />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: "Mail-a-PDF — Prepare it. Review it. Mail it." },
      {
        name: "description",
        content:
          "Prepare a PDF or letter online and send real physical mail without a printer. Review every page and see the mailing cost before you approve.",
      },
    ],
  }),
  shellComponent: RootDocument,
  component: () => <Outlet />,
});