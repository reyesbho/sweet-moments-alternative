import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useNavigate } from "react-router"
import { useState, type FormEvent } from "react"
import { useAuthStore } from "@/auth/store/auth.store"
import { Loader2 } from "lucide-react"

export const LoginPage = () => {
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

    setError(resultado === 'sin-acceso'
      ? 'Esta cuenta no tiene acceso al portal. Pide al administrador que la autorice.'
      : 'El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo.');
    setIsPosting(false);
  }

  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-semibold">Inicia sesión</h1>
      <p className="mt-1 text-muted-foreground">Entra con la cuenta del negocio.</p>

      <form className="mt-8 space-y-5" onSubmit={handleLogin}>
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input name="email" id="email" type="email" autoComplete="email" required className="h-10 bg-card" aria-invalid={!!error} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input name="password" id="password" type="password" autoComplete="current-password" required className="h-10 bg-card" aria-invalid={!!error} />
        </div>
        {error && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>}
        <Button disabled={isPosting} type="submit" size="lg" className="w-full">
          {isPosting && <Loader2 className="animate-spin" />}
          {isPosting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </>
  )
}
