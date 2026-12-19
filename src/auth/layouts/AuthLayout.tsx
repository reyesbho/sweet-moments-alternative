import { Link, Outlet } from "react-router"
import imageLogo from '../../assets/sweet-moments.webp';

// Pantallas de acceso: marca a la izquierda, formulario a la derecha
const AuthLayout = () => {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between bg-cacao p-10 text-white lg:flex">
        <div className="flex flex-1 flex-col items-start justify-center gap-8">
          <img src={imageLogo} alt="Dulces Momentos Pastelería" className="size-44 rounded-full bg-white object-contain p-2" />
          <p className="max-w-sm font-display text-[2.5rem] leading-[1.1] font-semibold">
            Pedidos, entregas y cobros de la pastelería en un solo lugar.
          </p>
        </div>
        <Link to="/privacy-policy" className="w-fit text-sm text-white/60 underline-offset-4 hover:text-white hover:underline">
          Política de privacidad
        </Link>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src={imageLogo} alt="" className="size-12 rounded-full bg-white object-contain p-0.5" />
            <span className="font-cursive text-2xl">Dulces Momentos</span>
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
