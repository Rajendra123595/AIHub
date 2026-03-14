export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(seconds: number): string {
  return new Date(seconds * 1000).toLocaleDateString();
}
