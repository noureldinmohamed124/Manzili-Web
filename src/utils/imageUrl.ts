export const getImageUrl = (filename: string | null | undefined): string => {
  if (!filename) return '/placeholder-service.jpg';
  if (filename.startsWith('http')) return filename;
  const cleanPath = filename.startsWith('/') ? filename.slice(1) : filename;
  return `https://manzili-app.runasp.net/${cleanPath}`;
};
