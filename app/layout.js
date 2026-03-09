export const metadata = {
  title: "SmartBasket by Instacart",
  description: "AI-powered meal planning and grocery shopping",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
