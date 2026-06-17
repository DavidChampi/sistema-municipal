export const getGoogleMapsLink = (location?: string, googleMapsUrl?: string | null): string => {
  // 1. If explicit URL is provided, use it directly
  if (googleMapsUrl && googleMapsUrl.trim() !== '') {
    return googleMapsUrl;
  }

  // 2. If no location provided at all, fallback to a general search or empty string
  if (!location || location.trim() === '') {
    return '#';
  }

  // 3. Smart extraction: if there are quotes, use text inside quotes
  const match = location.match(/"([^"]+)"/);
  let searchQuery = location;
  if (match && match[1].trim() !== '') {
    searchQuery = match[1];
  }

  // Generate the search query link with the city and context
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery.trim() + ', San Jerónimo, Cusco')}`;
};
