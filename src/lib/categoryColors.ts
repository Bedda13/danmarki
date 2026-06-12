export const getCategoryClass = (categoryName: string) => {
  switch (categoryName?.toUpperCase()) {
    case 'PIZZA': return 'bg-[#0022ff] text-white';
    case 'MAKLOUB': return 'bg-[#facc15] text-black';
    case 'BAGUETTE': return 'bg-[#f472b6] text-white';
    case 'CORNET': return 'bg-[#a3e635] text-black';
    case 'CHAMI': return 'bg-[#fb923c] text-white';
    case 'TACOS': return 'bg-[#ef4444] text-white';
    case 'LIBANAIS': return 'bg-[#a855f7] text-white';
    case 'TABOUNA': return 'bg-[#2dd4bf] text-black';
    case 'MLAWI': return 'bg-[#22c55e] text-black';
    case 'D. MLAWI': return 'bg-[#2563eb] text-white';
    case 'BOISSONS': return 'bg-[#cbd5e1] text-black';
    default: return 'bg-gray-400 text-white';
  }
};