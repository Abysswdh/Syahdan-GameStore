export default function HomePage() {
  return (
    <main style={{ maxWidth: "640px", margin: "0 auto" }}>
      <h1>Syahdan GameStore</h1>
      <p>
        Next.js (JavaScript) connected to Supabase PostgreSQL via{" "}
        <code>pg</code>.
      </p>
      <p>
        Test the database connection at{" "}
        <a href="/api/health">
          <code>/api/health</code>
        </a>
        .
      </p>
    </main>
  );
}
