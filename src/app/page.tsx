import Header from '../components/Header';
import Hero from '../components/Hero';
import FeaturedSections from '../components/FeaturedSections';
import NewsSection from '../components/NewsSection';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <main>
        <Hero />
        <FeaturedSections />
        <NewsSection />
      </main>
      <Footer />
    </div>
  );
}
