import "@/app/globals.css";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center gap-8 px-5 py-3">
      <h1 className="text-2xl font-bold">Finance App</h1>
      {children}
    </div>
  );
}
