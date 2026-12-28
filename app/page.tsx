import { appConfig } from "@/app.config";
import { LunchList } from "./lunch-list";

export default function Home() {
  return (
    <main className="page">
      <header>
        <h1 className="name">{appConfig.name}</h1>
        <p className="tagline">{appConfig.tagline}</p>
      </header>
      <LunchList />
    </main>
  );
}
