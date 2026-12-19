import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Link, useNavigate } from "react-router"
import { useState, type FormEvent } from "react"
import { useAuthStore } from "@/auth/store/auth.store"
import { Loader2 } from "lucide-react"

export const RegisterPage = () => {
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { register } = useAuthStore();

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsPosting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const fullName = formData.get('fullname') as string;
    const isSucces = await register(email, password, fullName);
    if (isSucces) {
      navigate('/');
      return;
    }

    setError('No se pudo crear la cuenta. Revisa el correo y usa una contraseña de al menos 6 caracteres.');
    setIsPosting(false);
  }

  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-semibold">Crea una cuenta</h1>
      <p className="mt-1 text-muted-foreground">
        ¿Ya tienes cuenta? <Link to="/auth/login" className="font-medium text-caramelo underline-offset-4 hover:underline">Inicia sesión</Link>
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleRegister}>
        <div className="space-y-1.5">
          <Label htmlFor="fullname">Nombre</Label>
          <Input name="fullname" id="fullname" type="text" autoComplete="name" required className="h-10 bg-card" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input name="email" id="email" type="email" autoComplete="email" required className="h-10 bg-card" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input name="password" id="password" type="password" autoComplete="new-password" minLength={6} required className="h-10 bg-card" />
        </div>
        {error && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>}
        <Button disabled={isPosting} type="submit" size="lg" className="w-full">
          {isPosting && <Loader2 className="animate-spin" />}
          {isPosting ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>
    </>
  )
}
