import { appConfig } from "@/app.config";
import { sampleLunches } from "@/data/sample-lunches";

export default function Home() {
  return (
    <main className="page">
      <header>
        <h1 className="name">{appConfig.name}</h1>
        <p className="tagline">{appConfig.tagline}</p>
      </header>

      <p className="notice">
        <strong>Sample data.</strong> These lunches and restaurants are made up.
      </p>

      <ul className="cards">
        {sampleLunches.map((lunch) => (
          <li className="card" key={lunch.dish}>
            <span className="badge">Sample</span>
            <h2 className="dish">{lunch.dish}</h2>
            <p className="restaurant">{lunch.restaurant}</p>
            <p className="walk">{lunch.walkMinutes} min walk</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
