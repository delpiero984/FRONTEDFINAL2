export default function PantallaCentrada({ children }) {
  return (
    <div className="flex justify-center items-center text-center bg-gray-100 min-h-screen px-4">
      {children}
    </div>
  );
}
