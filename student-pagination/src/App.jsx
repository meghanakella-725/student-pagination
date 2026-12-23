import { useEffect, useState } from "react";
import Pagination from "./Pagination.jsx";

export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Fetch the records once, when the component first mounts
  useEffect(() => {
    const controller = new AbortController();

    async function loadStudents() {
      try {
        const res = await fetch("/students.json", { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        setStudents(await res.json());
        setLoading(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
        setLoading(false);
      }
    }

    loadStudents();
    return () => controller.abort();
  }, []);

  if (loading) return <p className="status">Loading students…</p>;
  if (error) return <p className="status">Could not load students: {error}. Reload to try again.</p>;
  if (students.length === 0) return <p className="status">No student records yet.</p>;

  // Pagination values are derived from state, so they need no state of their own
  const totalPages = Math.ceil(students.length / perPage);
  const start = (currentPage - 1) * perPage;
  const visible = students.slice(start, start + perPage);

  function changePerPage(e) {
    setPerPage(Number(e.target.value));
    setCurrentPage(1);
  }

  return (
    <main>
      <header>
        <h1>Student records</h1>
        <label>
          Rows per page{" "}
          <select value={perPage} onChange={changePerPage}>
            {[5, 10, 20].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
      </header>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Roll no.</th><th>Name</th><th>Branch</th><th>Year</th><th>CGPA</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => (
              <tr key={s.id}>
                <td>{s.roll}</td><td>{s.name}</td><td>{s.branch}</td>
                <td>{s.year}</td><td>{s.cgpa.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>
        Showing {start + 1} to {start + visible.length} of {students.length} students
      </p>
      <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
    </main>
  );
}
