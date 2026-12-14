import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "~/components/ui/button";

import { HugeiconsIcon } from "@hugeicons/react";
import { 
  Mail01Icon, 
  LockIcon, 
  ViewIcon, 
  ViewOffSlashIcon, 
  Cancel01Icon 
} from "@hugeicons/core-free-icons";

import appIconSrc from "~/assets/icon.png";

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<"login" | "reset" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const finishLogin = async (credential: import("firebase/auth").UserCredential) => {
    const [{ signOut }, { getUserProfile, getUserProfileByEmail, createUserProfile, deleteUserProfile, UserRole }] =
      await Promise.all([
        import("firebase/auth"),
        import("~/lib/firestore/users"),
      ]);
    let existingProfile = await getUserProfile(credential.user.uid);
    if (!existingProfile && credential.user.email) {
      const emailMatch = await getUserProfileByEmail(credential.user.email);
      if (emailMatch) {
        existingProfile = await createUserProfile({ ...emailMatch, uid: credential.user.uid });
        if (emailMatch.uid !== credential.user.uid) await deleteUserProfile(emailMatch.uid);
      }
    }
    if (!existingProfile) {
      existingProfile = await createUserProfile({
        uid: credential.user.uid,
        email: credential.user.email || "",
        displayName: credential.user.displayName || credential.user.email?.split("@")[0] || "User",
        firstName: null,
        lastName: null,
        photoUrl: credential.user.photoURL || null,
        role: UserRole.STAFF,
        isIndividual: true,
        establishmentName: null,
        establishmentAddress: null,
      });
    }
    if (existingProfile.role !== UserRole.ADMIN && existingProfile.role !== UserRole.STAFF) {
      await signOut((await import("~/lib/firebase")).auth);
      throw new Error("Only administrators and staff can sign in.");
    }
  };

  const getAuthErrorMessage = (error: unknown) => {
    const errorCode =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof (error as { code?: unknown }).code === "string"
        ? (error as { code: string }).code
        : undefined;

    switch (errorCode) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/missing-password":
        return "Enter your password.";
      case "auth/weak-password":
        return "Your password must be at least 6 characters.";
      case "auth/email-already-in-use":
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Check your email address and password.";
      default:
        return "We couldn't sign you in. Try again.";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setErrorMessage("");
    setResetMessage("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setErrorMessage("Enter your email address and password.");
      return;
    }

    setPending("login");

    try {
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      const { auth } = await import("~/lib/firebase");
      await finishLogin(await signInWithEmailAndPassword(auth, normalizedEmail, password));
      navigate("/");
    } catch (error) {
      if (error instanceof Error && (
        error.message === "User profile not found. Please contact an administrator." ||
        error.message === "Only administrators and staff can sign in."
      )) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage(getAuthErrorMessage(error));
      }
    } finally {
      setPending(null);
    }
  };

  const resetPassword = async () => {
    if (pending) return;
    setErrorMessage("");
    setResetMessage("");
    const address = email.trim().toLowerCase();
    if (!address || !emailInput.current?.reportValidity()) {
      if (!address) {
        setErrorMessage("Enter your email address to reset your password.");
        emailInput.current?.focus();
      }
      return;
    }

    setPending("reset");
    const confirmation = "If an account uses this email address, you'll receive a password reset link.";
    try {
      const { sendPasswordResetEmail } = await import("firebase/auth");
      const { auth } = await import("~/lib/firebase");
      await sendPasswordResetEmail(auth, address);
      setResetMessage(confirmation);
    } catch (error) {
      if (typeof error === "object" && error && "code" in error && error.code === "auth/user-not-found") {
        setResetMessage(confirmation);
      } else {
        setErrorMessage("We couldn't send the reset email. Try again.");
      }
    } finally {
      setPending(null);
    }
  };

  return (
    <main className="min-h-svh bg-page flex items-center justify-center p-4 selection:bg-cemo-primary/30">
      <div className="w-full max-w-md rounded-2xl border bg-card p-5 sm:p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="mb-6 flex size-20 items-center justify-center rounded-2xl border bg-muted">
            <img
              src={appIconSrc}
              alt=""
              width={56}
              height={56}
              className="size-14 object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">CEMO</h1>
          <p className="mt-1 text-sm text-muted-foreground">Staff and administrator sign-in</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="login-email" className="ml-1 text-sm font-medium">
              Email address
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <HugeiconsIcon icon={Mail01Icon} className="size-4 text-muted-foreground" />
              </div>
              <input
                id="login-email"
                ref={emailInput}
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-12"
              />
              {email && (
                <button
                  type="button"
                  aria-label="Clear email address"
                  onClick={() => {
                    setEmail("");
                    emailInput.current?.focus();
                  }}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-muted-foreground hover:text-foreground"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="ml-1 flex flex-wrap items-center justify-between gap-x-3">
              <label htmlFor="login-password" className="text-sm font-medium">
                Password
              </label>
              <button type="button" onClick={resetPassword} disabled={pending !== null} className="min-h-8 rounded text-sm font-medium text-emerald-800 hover:underline disabled:opacity-60 dark:text-emerald-300">
                {pending === "reset" ? "Sending reset link…" : "Reset password"}
              </button>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <HugeiconsIcon icon={LockIcon} className="size-4 text-muted-foreground" />
              </div>
              <input
                id="login-password"
                ref={passwordInput}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-24"
              />
              <div className="absolute inset-y-0 right-0 flex items-stretch">
                {password && (
                  <button
                    type="button"
                    aria-label="Clear password"
                    onClick={() => {
                      setPassword("");
                      passwordInput.current?.focus();
                    }}
                    className="grid w-11 place-items-center rounded-xl text-muted-foreground hover:text-foreground"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="grid w-11 place-items-center rounded-xl text-muted-foreground hover:text-foreground"
                >
                  <HugeiconsIcon icon={showPassword ? ViewOffSlashIcon : ViewIcon} className="size-4" />
                </button>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={pending !== null}
            className="h-12 w-full rounded-xl border-none bg-cemo-primary font-bold text-black hover:bg-cemo-primary/80"
          >
            {pending === "login" ? "Signing in…" : "Sign in"}
          </Button>
          {errorMessage && (
            <p role="alert" className="text-center text-sm text-red-700 dark:text-red-300">{errorMessage}</p>
          )}
          {resetMessage && <p role="status" className="text-center text-sm text-foreground">{resetMessage}</p>}
        </form>
      </div>
    </main>
  );
}

export { Login };
export default Login;
