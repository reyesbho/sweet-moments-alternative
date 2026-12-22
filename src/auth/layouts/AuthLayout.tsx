import { Link, Outlet } from "react-router"
import imageLogo from '../../assets/sweet-moments.webp';

// Pantallas de acceso: el formulario manda; el logo da la bienvenida en pantallas grandes
const AuthLayout = () => {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
          <img src={imageLogo} alt="Dulces Momentos Pastelería" className="mb-8 size-20 rounded-full object-contain ring-1 ring-border lg:hidden" />
          <Outlet />
        </div>
        <Link to="/privacy-policy" className="mx-auto w-full max-w-sm text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          Política de privacidad
        </Link>
      </main>
      <aside className="hidden items-center justify-center bg-cacao lg:flex">
        <img src={imageLogo} alt="Dulces Momentos Pastelería" className="w-[min(60%,26rem)] rounded-full bg-white object-contain p-[2.5%]" />
      </aside>
    </div>
  )
}

export default AuthLayout
