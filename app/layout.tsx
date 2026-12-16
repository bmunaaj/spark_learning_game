import type { Metadata } from "next"
import "@fontsource-variable/outfit"
import "@fontsource/bangers/latin-400.css"
import "./globals.css"

export const metadata: Metadata = {
  title: "Portal 404 · Multiverse Map",
  description:
    "50 dimensions. 50 missions. One broken lakehouse. A hands-on Databricks and Spark adventure.",
  icons: { icon: "/portal.svg" },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
