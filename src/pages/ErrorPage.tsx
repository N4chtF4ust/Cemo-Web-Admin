import { isRouteErrorResponse, useRouteError, useNavigate } from "react-router-dom";
import { Button } from "~/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  AlertCircleIcon, 
  ArrowLeft01Icon, 
  Home01Icon 
} from "@hugeicons/core-free-icons";

interface ErrorPageProps {
  errorCode?: number | string;
  customMessage?: string;
}

function ErrorPage({ errorCode: forcedCode, customMessage }: ErrorPageProps) {
  const routeError = useRouteError();
  const navigate = useNavigate();

  const status = forcedCode !== undefined
    ? String(forcedCode)
    : isRouteErrorResponse(routeError) ? String(routeError.status) : routeError ? "500" : "404";

  const getErrorDetails = () => {
    if (status === "401") {
      return {
        title: "401 - Unauthorized",
        message: customMessage || "Sign in with your staff or administrator account to continue.",
        code: "401"
      };
    }
    if (status === "403") {
      return {
        title: "403 - Forbidden",
        message: customMessage || "Your account doesn't have permission to open this page.",
        code: "403"
      };
    }
    if (status === "404") {
      return {
        title: "404 - Page Not Found",
        message: customMessage || "Check the address or return to the CEMO home page.",
        code: "404"
      };
    }
    return {
      title: "Unexpected Error",
      message: customMessage || "We couldn't load this page. Try again or return to the home page.",
      code: status
    };
  };

  const { title, message, code } = getErrorDetails();

  return (
    <main className="min-h-svh bg-page flex items-center justify-center p-4 selection:bg-cemo-primary/30">
      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border bg-card p-5 text-center sm:p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="mb-6 flex size-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
              <HugeiconsIcon icon={AlertCircleIcon} className="text-red-600 dark:text-red-400 size-8" />
            </div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight mb-2">{title}</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              {message}
            </p>
          </div>

          <div className="space-y-4">
            {code === "401" ? (
              <Button
                onClick={() => navigate("/login")}
                className="h-12 w-full rounded-xl border-none bg-cemo-primary font-bold text-black hover:bg-cemo-primary/80"
              >
                Sign in
              </Button>
            ) : window.history.state?.idx > 0 ? (
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="w-full h-12 border-zinc-200 dark:border-white/8 dark:bg-white/3 dark:hover:bg-white/8 font-semibold rounded-xl transition-all"
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4 mr-2" />
                Go back
              </Button>
            ) : null}
            
            <Button
              onClick={() => navigate("/")}
              className="w-full h-12 bg-zinc-100 dark:bg-white/5 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-white/10 border-none font-bold rounded-xl transition-all duration-300"
            >
              <HugeiconsIcon icon={Home01Icon} className="size-4 mr-2" />
              Go to home page
            </Button>
          </div>

          {code !== "401" && code !== "403" && code !== "404" && (
            <p className="mt-8 text-sm text-muted-foreground">Error code {code}</p>
          )}
        </div>
      </div>
    </main>
  );
}

export { ErrorPage };
export default ErrorPage;
