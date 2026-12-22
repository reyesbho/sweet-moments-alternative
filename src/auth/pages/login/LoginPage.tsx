import { useState, type FormEvent } from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { useNavigate } from "react-router"
import { useAuthStore, type LoginResultado } from "@/auth/store/auth.store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTitulo } from "@/hooks/use-titulo"

const mensajes: Record<Exclude<LoginResultado, 'ok'>, string> = {
  'credenciales': 'El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo.',
  'sin-acceso': 'Esta cuenta no tiene acceso al portal. Pide al administrador que la autorice.',
  'intentos': 'Hubo demasiados intentos. Espera unos minutos y vuelve a entrar.',
  'conexion': 'No se pudo conectar. Revisa tu internet e inténtalo de nuevo.',
}

export const LoginPage = () => {
  useTitulo('Entrar');
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<Exclude<LoginResultado, 'ok'> | null>(null);
  const [verContrasena, setVerContrasena] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsPosting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const resultado = await login(email, password);
    if (resultado === 'ok') {
      navigate('/');
      return;
    }

    setError(resultado);
    setIsPosting(false);
  }

  const invalido = error === 'credenciales';

  return (
    <>
      <h1 className="text-3xl leading-tight font-semibold">Entra al portal</h1>
      <p className="mt-1.5 text-muted-foreground">Usa la cuenta que te dio el administrador.</p>

      <form className="mt-8 space-y-5" onSubmit={handleLogin}>
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input name="email" id="email" type="email" autoComplete="email" required className="h-11" aria-invalid={invalido} aria-describedby={error ? 'login-error' : undefined} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
            <Input name="password" id="password" type={verContrasena ? 'text' : 'password'} autoComplete="current-password" required className="h-11 pr-12" aria-invalid={invalido} aria-describedby={error ? 'login-error' : undefined} />
            <button
              type="button"
              aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              onClick={() => setVerContrasena(v => !v)}
              className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-md text-muted-foreground -outline-offset-2 hover:text-foreground"
            >
              {verContrasena ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        {error && <p id="login-error" role="alert" className="rounded-lg bg-danger-bg px-3 py-2.5 text-sm text-danger">{mensajes[error]}</p>}
        <Button disabled={isPosting} type="submit" size="lg" className="h-11 w-full">
          {isPosting && <Loader2 className="animate-spin" />}
          {isPosting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </>
  )
}
