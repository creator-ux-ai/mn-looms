export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-loom-stone border-t-loom-copper" />
      <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}
