// Realtor-only image management. Access is enforced by the Flask API (every write needs the
// admin session token); this layout only keeps the pages out of search engines.
export const metadata = {
  title: "Admin · Realtor MFI",
  robots: { index: false, follow: false },
}

export default function RealtorMfiAdminLayout({ children }) {
  return children
}
