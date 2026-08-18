import { useEffect, useState } from "react"

const API = "https://syncsphere-hiv6.onrender.com/assignment"

function formatPrice(course, country) {
  const amount = country === "IN" ? course.pricePaise / 100 : course.priceUsdCents / 100
  return new Intl.NumberFormat(country === "IN" ? "en-IN" : "en-US", {
    style: "currency",
    currency: country === "IN" ? "INR" : "USD",
  }).format(amount)
}

export default function SkillpathLanding({ accentColor = "#6366f1", headline = "Learn skills that actually matter" }) {
  const [status, setStatus] = useState("loading")
  const [courses, setCourses] = useState([])
  const [country, setCountry] = useState("US")

  useEffect(() => {
    let active = true;
    (async () => {
      setStatus("loading")
      const [countryRes, coursesRes] = await Promise.allSettled([
        fetch(`${API}/country-code`).then((e) => (e.ok?e.json() : Promise.reject())),
        fetch(`${API}/course-data`).then((e) => (e.ok?e.json() : Promise.reject())),
      ])
      if (!active) return

      if (countryRes.status === "fulfilled" && countryRes.value?.country_code === "IN") {
        setCountry("IN")
      }

      if (coursesRes.status === "fulfilled" && Array.isArray(coursesRes.value)) {
        if (!coursesRes.value.length) setStatus("empty")
        else {
          setCourses(coursesRes.value)
          setStatus("ok")
        }
      } else {
        setStatus("error")
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <div style={{ fontFamily: "Inter, system-ui, sans-serif", color: "#111", minHeight: "100vh" }}>
      <style>{`
        .sp-grid { display: grid; gap: 20px; grid-template-columns: 1fr; }
        @media (min-width: 640px) { .sp-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .sp-grid { grid-template-columns: repeat(3, 1fr); } }
        .sp-desc {
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      <section style={{ padding: "64px 24px", textAlign: "center", maxWidth: 720, margin: "0 auto" }}>
        <h1 style={{ fontSize: 40, margin: "0 0 12px" }}>{headline}</h1>
        <p style={{ margin: "0 0 24px", color: "#555" }}>
          Practical courses for creators, freelancers, and lifelong learners.
        </p>
        <button
          style={{
            background: accentColor,
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "12px 24px",
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Browse courses
        </button>
      </section>

      <section style={{ padding: "0 24px 64px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ fontSize: 28, marginBottom: 24 }}>Courses</h2>

        {status === "loading" && <p>Loading courses…</p>}
        {status === "error" && <p>Could not load courses. Please refresh the page.</p>}
        {status === "empty" && <p>No courses available right now.</p>}

        {status === "ok" && (
          <div className="sp-grid">
            {courses.map((course) => (
              <article
                key={course.courseName}
                style={{
                  border: "1px solid #e5e5e5",
                  borderRadius: 12,
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 18 }}>{course.courseName}</h3>
                <p className="sp-desc" style={{ margin: 0, color: "#555", lineHeight: 1.5 }}>
                  {course.description}
                </p>
                <p style={{ margin: "8px 0 0", fontWeight: 600 }}>{formatPrice(course, country)}</p>
                <span style={{ fontSize: 13, color: accentColor }}>{course.mainCategory}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer
        style={{
          borderTop: "1px solid #eee",
          padding: "32px 24px",
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          justifyContent: "space-between",
          alignItems: "center",
          maxWidth: 1100,
          margin: "0 auto",
          color: "#666",
          fontSize: 14,
        }}
      >
        <nav style={{ display: "flex", gap: 20 }}>
          <a href="#about" style={{ color: "inherit", textDecoration: "none" }}>
            About
          </a>
          <a href="#pricing" style={{ color: "inherit", textDecoration: "none" }}>
            Pricing
          </a>
          <a href="#contact" style={{ color: "inherit", textDecoration: "none" }}>
            Contact
          </a>
        </nav>
        <p style={{ margin: 0 }}>© 2026 Skillpath. All rights reserved.</p>
      </footer>
    </div>
  )
}
