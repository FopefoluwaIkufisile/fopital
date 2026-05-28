export const ErrorText = ({ error }: { error: string }) => {
  return (
    <div className="w-full">
      <p
        role="alert"
        aria-live="assertive"
        className="w-full rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 flex items-center justify-center"
      >
        {error}
      </p>
    </div>
  );
};
