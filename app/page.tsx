import { BedDouble, House, MapPin, Sparkles } from "lucide-react";
import { ListingSearch } from "../components/listing-search";

export default function Home() {
  return (
    <div className="shell home">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-content">
          <p className="hero-location"><MapPin size={16} aria-hidden="true" /> Cabanatuan, Nueva Ecija</p>
          <h1 id="home-title">Find your<br className="hidden sm:block" /> next <em>tuluyan.</em></h1>
          <p className="hero-copy">Find a boarding house or bedspace near your school.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-arch">
            <House className="hero-house" strokeWidth={1.2} />
            <BedDouble className="hero-bed" strokeWidth={1.5} />
          </div>
          <Sparkles className="hero-sparkles" strokeWidth={1.25} />
          <div className="hero-orbit" />
        </div>
      </section>
      <ListingSearch />
    </div>
  );
}
