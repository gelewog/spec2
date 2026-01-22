import { Suspense } from 'react';
import SearchResultsComponent from './SearchResults';

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading search results...</div>}>
      <SearchResultsComponent />
    </Suspense>
  );
}
