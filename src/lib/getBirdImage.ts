export const getBirdImage = async (commonName: string, scientificName: string): Promise<string | null> => {
  try {
    if (!commonName && !scientificName) return null;
    
    // Strip parenthetical descriptors like "(Domestic type)" or "(American)"
    const cleanCommon = commonName ? commonName.replace(/\s*\(.*?\)\s*/g, '').trim() : '';
    const cleanScientificRaw = scientificName ? scientificName.replace(/\s*\(.*?\)\s*/g, '').trim() : '';
    
    const parts = cleanScientificRaw.split(' ');
    const cleanScientific = parts.length >= 2 ? `${parts[0]} ${parts[1]}` : cleanScientificRaw;

    const fetchImage = async (title: string) => {
      if (!title) return null;
      const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&titles=${encodeURIComponent(title)}&piprop=thumbnail&pithumbsize=400&origin=*&redirects=1`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.query && data.query.pages) {
        const pageId = Object.keys(data.query.pages)[0];
        if (pageId !== '-1' && data.query.pages[pageId].thumbnail) {
          return data.query.pages[pageId].thumbnail.source;
        }
      }
      return null;
    };

    // Try Common Name first
    let img = await fetchImage(cleanCommon);
    if (img) return img;

    // Try Scientific Name if Common Name fails
    img = await fetchImage(cleanScientific);
    if (img) return img;

    return null;
  } catch (error) {
    console.error("Failed to fetch bird image:", error);
    return null;
  }
};
